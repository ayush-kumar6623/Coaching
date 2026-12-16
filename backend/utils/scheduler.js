const cron = require('node-cron');
const Batch = require('../models/Batch');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const ParentResponse = require('../models/ParentResponse');
const Notification = require('../models/Notification');
const { sendAbsentNotification } = require('./whatsapp');

const getTodayDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getCurrentTime = () => {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

const getDayName = () => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[new Date().getDay()];
};

const runCutoffCheck = async (options = {}) => {
  try {
    const todayStr = options.date || getTodayDate();
    const currentTime = options.forceTime || getCurrentTime();
    const currentDay = getDayName();

    let query = {};
    if (options.batchId) {
      query._id = options.batchId;
    }

    const batches = await Batch.find(query);

    let notificationsSent = 0;
    let studentsMarkedAbsent = 0;

    for (const batch of batches) {
      if (!options.force && batch.days && batch.days.length > 0 && !batch.days.includes(currentDay)) {
        continue;
      }

      const isPastCutoff = options.force || currentTime >= batch.cutoffTime;
      if (!isPastCutoff) {
        continue;
      }

      const students = await Student.find({ batch: batch._id, status: 'Active' });

      for (const student of students) {
        const existingAttendance = await Attendance.findOne({
          student: student._id,
          date: todayStr
        });

        const parentResponse = await ParentResponse.findOne({
          student: student._id,
          date: todayStr
        });

        const existingNotification = await Notification.findOne({
          student: student._id,
          date: todayStr
        });

        if (!existingAttendance || existingAttendance.status === 'Absent') {
          if (!existingNotification) {
            await sendAbsentNotification({ student, date: todayStr });
            notificationsSent++;
          }
        }

        if (!existingAttendance) {
          let shouldMarkAbsent = false;
          let absenceReason = 'Auto-marked Absent: Past cutoff time';

          if (parentResponse) {
            if (parentResponse.responseType === 'will_not_come') {
              await Attendance.create({
                student: student._id,
                batch: batch._id,
                date: todayStr,
                status: 'Leave',
                remarks: 'Parent reported: Child will not come'
              });
              studentsMarkedAbsent++;
              continue;
            } else if (
              (parentResponse.responseType === 'will_be_late' || parentResponse.responseType === 'will_come') &&
              parentResponse.expectedArrivalTime
            ) {
              if (currentTime >= parentResponse.expectedArrivalTime) {
                shouldMarkAbsent = true;
                absenceReason = `Auto-marked Absent: Expected arrival time (${parentResponse.expectedArrivalTime}) passed`;
              } else {
                shouldMarkAbsent = false;
              }
            } else {
              shouldMarkAbsent = true;
            }
          } else {
            shouldMarkAbsent = true;
          }

          if (shouldMarkAbsent) {
            await Attendance.create({
              student: student._id,
              batch: batch._id,
              date: todayStr,
              status: 'Absent',
              remarks: absenceReason
            });
            studentsMarkedAbsent++;
          }
        }
      }
    }

    return {
      success: true,
      notificationsSent,
      studentsMarkedAbsent,
      date: todayStr,
      time: currentTime
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const startAttendanceScheduler = () => {
  cron.schedule('* * * * *', async () => {
    await runCutoffCheck();
  });
};

module.exports = {
  startAttendanceScheduler,
  runCutoffCheck,
  getTodayDate,
  getCurrentTime
};
