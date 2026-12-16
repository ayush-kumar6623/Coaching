const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Batch = require('../models/Batch');

const getDailyReport = async (req, res) => {
  try {
    const { date, batchId } = req.query;

    if (!date) {
      return res.status(400).json({ message: 'Date parameter is required' });
    }

    let studentQuery = { status: 'Active' };
    if (batchId) {
      studentQuery.batch = batchId;
    }

    const students = await Student.find(studentQuery).populate('batch', 'batchName');

    const attendanceRecords = await Attendance.find({
      date,
      ...(batchId ? { batch: batchId } : {})
    });

    const report = students.map((student) => {
      const record = attendanceRecords.find(
        (a) => a.student.toString() === student._id.toString()
      );
      return {
        studentId: student._id,
        rollNumber: student.rollNumber,
        studentName: student.name,
        batchName: student.batch ? student.batch.batchName : 'N/A',
        status: record ? record.status : 'Unmarked',
        remarks: record ? record.remarks : ''
      };
    });

    const summary = {
      total: report.length,
      present: report.filter((r) => r.status === 'Present').length,
      absent: report.filter((r) => r.status === 'Absent').length,
      late: report.filter((r) => r.status === 'Late').length,
      leave: report.filter((r) => r.status === 'Leave').length,
      unmarked: report.filter((r) => r.status === 'Unmarked').length
    };

    res.json({ date, summary, data: report });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMonthlyReport = async (req, res) => {
  try {
    const { month, batchId } = req.query;

    if (!month) {
      return res.status(400).json({ message: 'Month parameter (YYYY-MM) is required' });
    }

    let studentQuery = { status: 'Active' };
    if (batchId) {
      studentQuery.batch = batchId;
    }

    const students = await Student.find(studentQuery).populate('batch', 'batchName');

    const regex = new RegExp(`^${month}`);
    const attendanceRecords = await Attendance.find({
      date: { $regex: regex },
      ...(batchId ? { batch: batchId } : {})
    });

    const report = students.map((student) => {
      const records = attendanceRecords.filter(
        (a) => a.student.toString() === student._id.toString()
      );

      const total = records.length;
      const present = records.filter((r) => r.status === 'Present').length;
      const absent = records.filter((r) => r.status === 'Absent').length;
      const late = records.filter((r) => r.status === 'Late').length;
      const leave = records.filter((r) => r.status === 'Leave').length;
      const percentage = total > 0 ? Number(((present / total) * 100).toFixed(1)) : 0;

      return {
        studentId: student._id,
        rollNumber: student.rollNumber,
        studentName: student.name,
        batchName: student.batch ? student.batch.batchName : 'N/A',
        totalClasses: total,
        present,
        absent,
        late,
        leave,
        percentage
      };
    });

    res.json({ month, data: report });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getStudentReport = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await Student.findById(id).populate('batch');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const attendanceRecords = await Attendance.find({ student: student._id }).sort({ date: -1 });

    const totalClasses = attendanceRecords.length;
    const present = attendanceRecords.filter((a) => a.status === 'Present').length;
    const absent = attendanceRecords.filter((a) => a.status === 'Absent').length;
    const late = attendanceRecords.filter((a) => a.status === 'Late').length;
    const leave = attendanceRecords.filter((a) => a.status === 'Leave').length;
    const percentage = totalClasses > 0 ? Number(((present / totalClasses) * 100).toFixed(1)) : 0;

    res.json({
      student,
      summary: {
        totalClasses,
        present,
        absent,
        late,
        leave,
        percentage
      },
      records: attendanceRecords
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBatchReport = async (req, res) => {
  try {
    const { id } = req.params;
    const batch = await Batch.findById(id);

    if (!batch) {
      return res.status(404).json({ message: 'Batch not found' });
    }

    const students = await Student.find({ batch: batch._id, status: 'Active' });
    const attendanceRecords = await Attendance.find({ batch: batch._id });

    const totalRecords = attendanceRecords.length;
    const present = attendanceRecords.filter((a) => a.status === 'Present').length;
    const absent = attendanceRecords.filter((a) => a.status === 'Absent').length;
    const late = attendanceRecords.filter((a) => a.status === 'Late').length;
    const leave = attendanceRecords.filter((a) => a.status === 'Leave').length;
    const averagePercentage = totalRecords > 0 ? Number(((present / totalRecords) * 100).toFixed(1)) : 0;

    res.json({
      batch,
      totalStudents: students.length,
      summary: {
        totalRecords,
        present,
        absent,
        late,
        leave,
        averagePercentage
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAbsentStudentsList = async (req, res) => {
  try {
    const { date, batchId } = req.query;

    if (!date) {
      return res.status(400).json({ message: 'Date parameter is required' });
    }

    const query = {
      date,
      status: 'Absent',
      ...(batchId ? { batch: batchId } : {})
    };

    const absentRecords = await Attendance.find(query)
      .populate({
        path: 'student',
        populate: { path: 'batch' }
      })
      .sort({ createdAt: -1 });

    const list = absentRecords.map((item) => ({
      attendanceId: item._id,
      studentName: item.student ? item.student.name : 'Unknown',
      rollNumber: item.student ? item.student.rollNumber : 'N/A',
      fatherMobile: item.student ? item.student.fatherMobile : 'N/A',
      motherMobile: item.student ? item.student.motherMobile : 'N/A',
      batchName: item.student && item.student.batch ? item.student.batch.batchName : 'N/A',
      remarks: item.remarks,
      date: item.date
    }));

    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDailyReport,
  getMonthlyReport,
  getStudentReport,
  getBatchReport,
  getAbsentStudentsList
};
