const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Batch = require('./models/Batch');
const Student = require('./models/Student');
const Attendance = require('./models/Attendance');
const ParentResponse = require('./models/ParentResponse');
const Notification = require('./models/Notification');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/coaching_attendance_db';

const cleanDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for cleaning...');

    // Delete all coaching data (students, batches, attendance, parent responses, notifications)
    await Student.deleteMany({});
    await Batch.deleteMany({});
    await Attendance.deleteMany({});
    await ParentResponse.deleteMany({});
    await Notification.deleteMany({});
    await User.deleteMany({});

    console.log('✅ Cleared all students, batches, attendance, notifications, and responses.');

    // Create only 1 clean default Admin account so the system is immediately usable
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);

    await User.create({
      name: 'System Admin',
      email: 'admin@coaching.com',
      password: adminPassword,
      role: 'admin',
      phone: ''
    });

    console.log('✅ Created clean Admin account (admin@coaching.com / admin123)');
    console.log('Database is now completely fresh and normal with ZERO pre-saved dummy records!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Cleaning failed:', error);
    process.exit(1);
  }
};

cleanDatabase();
