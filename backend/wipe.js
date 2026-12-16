const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Batch = require('./models/Batch');
const Student = require('./models/Student');
const Attendance = require('./models/Attendance');
const ParentResponse = require('./models/ParentResponse');
const Notification = require('./models/Notification');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/coaching_attendance_db';

const wipeDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    await User.deleteMany({});
    await Batch.deleteMany({});
    await Student.deleteMany({});
    await Attendance.deleteMany({});
    await ParentResponse.deleteMany({});
    await Notification.deleteMany({});
    console.log('Database wiped completely clean. Zero pre-saved data.');
    process.exit(0);
  } catch (error) {
    console.error('Wipe error:', error);
    process.exit(1);
  }
};

wipeDatabase();
