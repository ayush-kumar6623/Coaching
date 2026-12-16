const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Batch = require('../models/Batch');
const User = require('../models/User');
const ParentResponse = require('../models/ParentResponse');
const Notification = require('../models/Notification');
const { sendAbsentNotification } = require('../utils/whatsapp');
const { runCutoffCheck, getTodayDate } = require('../utils/scheduler');

const getAttendanceByBatchAndDate = async (req, res) => {
  try {
    const { batchId, date } = req.query;

    if (!batchId || !date) {
      return res.status(400).json({ message: 'Please provide batchId and date' });
    }

    const students = await Student.find({ batch: batchId, status: 'Active' }).sort({ rollNumber: 1 });
    const attendanceRecords = await Attendance.find({ batch: batchId, date });
    const parentResponses = await ParentResponse.find({ batch: batchId, date });
    const notifications = await Notification.find({ date });

    const studentAttendanceList = students.map((student) => {
      const record = attendanceRecords.find(
        (a) => a.student.toString() === student._id.toString()
      );

      const parentResp = parentResponses.find(
        (p) => p.student.toString() === student._id.toString()
      );

      const notif = notifications.find(
        (n) => n.student.toString() === student._id.toString()
      );

      return {
        student,
        status: record ? record.status : 'Unmarked',
        remarks: record ? record.remarks : '',
        attendanceId: record ? record._id : null,
        parentResponse: parentResp || null,
        notificationSent: Boolean(notif)
      };
    });

    res.json(studentAttendanceList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const markSingleAttendance = async (req, res) => {
  try {
    const { studentId, batchId, date, status, remarks } = req.body;

    if (!studentId || !batchId || !date || !status) {
      return res.status(400).json({ message: 'Missing required attendance fields' });
    }

    const attendance = await Attendance.findOneAndUpdate(
      { student: studentId, date },
      {
        student: studentId,
        batch: batchId,
        date,
        status,
        remarks: remarks || '',
        markedBy: req.user._id
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const markBatchAttendance = async (req, res) => {
  try {
    const { batchId, date, attendanceData } = req.body;

    if (!batchId || !date || !Array.isArray(attendanceData)) {
      return res.status(400).json({ message: 'Invalid attendance batch data' });
    }

    const results = [];

    for (const item of attendanceData) {
      if (!item.studentId || !item.status) continue;

      const record = await Attendance.findOneAndUpdate(
        { student: item.studentId, date },
        {
          student: item.studentId,
          batch: batchId,
          date,
          status: item.status,
          remarks: item.remarks || '',
          markedBy: req.user._id
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      results.push(record);
    }

    res.json({ message: 'Batch attendance saved successfully', records: results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const sendBatchAbsentAlerts = async (req, res) => {
  try {
    const { batchId, date } = req.body;
    const targetDate = date || getTodayDate();

    const absentRecords = await Attendance.find({
      batch: batchId,
      date: targetDate,
      status: 'Absent'
    }).populate('student');

    let sentCount = 0;
    const sentList = [];

    for (const record of absentRecords) {
      if (record.student) {
        const alreadySent = await Notification.findOne({
          student: record.student._id,
          date: targetDate
        });

        if (!alreadySent) {
          const result = await sendAbsentNotification({
            student: record.student,
            date: targetDate
          });
          if (result.success) {
            sentCount++;
            sentList.push({
              studentName: record.student.name,
              link: result.link,
              status: result.notification.status
            });
          }
        }
      }
    }

    res.json({
      message: `Processed. Sent ${sentCount} notifications.`,
      sentCount,
      sentList
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const triggerCutoffCheck = async (req, res) => {
  try {
    const { batchId, force } = req.body;
    const result = await runCutoffCheck({
      batchId: batchId || null,
      force: force !== undefined ? force : true
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDashboardSummary = async (req, res) => {
  try {
    const today = getTodayDate();

    const totalStudents = await Student.countDocuments({ status: 'Active' });
    const totalBatches = await Batch.countDocuments();
    const totalTeachers = await User.countDocuments({ role: 'teacher' });

    let todayQuery = { date: today };
    if (req.user.role === 'teacher') {
      const teacherBatches = await Batch.find({ teacher: req.user._id }).select('_id');
      const batchIds = teacherBatches.map(b => b._id);
      if (batchIds.length > 0) {
        todayQuery.batch = { $in: batchIds };
      }
    }

    const todayRecords = await Attendance.find(todayQuery).populate('student', 'name rollNumber');

    const presentToday = todayRecords.filter((a) => a.status === 'Present').length;
    const absentToday = todayRecords.filter((a) => a.status === 'Absent').length;
    const lateToday = todayRecords.filter((a) => a.status === 'Late').length;
    const leaveToday = todayRecords.filter((a) => a.status === 'Leave').length;

    const allRecordsCount = await Attendance.countDocuments();
    const allPresentCount = await Attendance.countDocuments({
      status: { $in: ['Present', 'Late'] }
    });
    const overallPercentage = allRecordsCount > 0
      ? Number(((allPresentCount / allRecordsCount) * 100).toFixed(1))
      : 0;

    const recentParentResponses = await ParentResponse.find()
      .populate('student', 'name rollNumber')
      .populate('batch', 'batchName')
      .sort({ createdAt: -1 })
      .limit(8);

    const recentNotifications = await Notification.find()
      .populate('student', 'name rollNumber')
      .sort({ createdAt: -1 })
      .limit(8);

    res.json({
      today,
      totalStudents,
      totalBatches,
      totalTeachers,
      presentToday,
      absentToday,
      lateToday,
      leaveToday,
      overallPercentage,
      todayRecords,
      recentParentResponses,
      recentNotifications
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getStudentMyAttendance = async (req, res) => {
  try {
    let student = null;
    if (req.user.studentRef) {
      student = await Student.findById(req.user.studentRef).populate('batch');
    }
    if (!student) {
      student = await Student.findOne({ email: req.user.email }).populate('batch');
    }

    if (!student) {
      return res.status(404).json({ message: 'No student record linked to your account yet.' });
    }

    const attendanceRecords = await Attendance.find({ student: student._id }).sort({ date: -1 });

    const totalClasses = attendanceRecords.length;
    const presentDays = attendanceRecords.filter((a) => a.status === 'Present').length;
    const absentDays = attendanceRecords.filter((a) => a.status === 'Absent').length;
    const lateDays = attendanceRecords.filter((a) => a.status === 'Late').length;
    const leaveDays = attendanceRecords.filter((a) => a.status === 'Leave').length;
    const attendancePercentage = totalClasses > 0
      ? Number(((presentDays / totalClasses) * 100).toFixed(1))
      : 0;

    res.json({
      student,
      stats: {
        totalClasses,
        presentDays,
        absentDays,
        lateDays,
        leaveDays,
        attendancePercentage
      },
      attendanceHistory: attendanceRecords
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAttendanceByBatchAndDate,
  markSingleAttendance,
  markBatchAttendance,
  sendBatchAbsentAlerts,
  triggerCutoffCheck,
  getDashboardSummary,
  getStudentMyAttendance
};
