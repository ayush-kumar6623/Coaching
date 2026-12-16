const Student = require('../models/Student');
const Attendance = require('../models/Attendance');

const getStudents = async (req, res) => {
  try {
    const { search, batch, status } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } },
        { fatherName: { $regex: search, $options: 'i' } }
      ];
    }

    if (batch) {
      query.batch = batch;
    }

    if (status) {
      query.status = status;
    }

    const students = await Student.find(query)
      .populate('batch', 'batchName className startTime cutoffTime')
      .sort({ rollNumber: 1 });

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('batch');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const attendanceRecords = await Attendance.find({ student: student._id })
      .sort({ date: -1 });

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

const createStudent = async (req, res) => {
  try {
    const {
      name,
      email,
      photo,
      fatherName,
      motherName,
      className,
      rollNumber,
      batch,
      studentMobile,
      fatherMobile,
      motherMobile,
      address,
      admissionDate,
      status
    } = req.body;

    const existingStudent = await Student.findOne({ rollNumber: rollNumber.trim() });
    if (existingStudent) {
      return res.status(400).json({ message: 'A student with this roll number already exists' });
    }

    const student = await Student.create({
      name,
      email: email || '',
      photo: photo || '',
      fatherName,
      motherName: motherName || '',
      className,
      rollNumber: rollNumber.trim(),
      batch: batch || null,
      studentMobile: studentMobile || '',
      fatherMobile,
      motherMobile: motherMobile || '',
      address: address || '',
      admissionDate: admissionDate || Date.now(),
      status: status || 'Active'
    });

    const populatedStudent = await Student.findById(student._id).populate('batch');

    res.status(201).json(populatedStudent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (req.body.rollNumber && req.body.rollNumber !== student.rollNumber) {
      const rollExists = await Student.findOne({ rollNumber: req.body.rollNumber.trim() });
      if (rollExists) {
        return res.status(400).json({ message: 'Roll number already in use by another student' });
      }
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('batch');

    res.json(updatedStudent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    await Attendance.deleteMany({ student: student._id });
    await Student.findByIdAndDelete(req.params.id);

    res.json({ message: 'Student removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent
};
