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
const { getTodayDate } = require('./utils/scheduler');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/coaching_attendance_db';

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear old data
    await User.deleteMany({});
    await Batch.deleteMany({});
    await Student.deleteMany({});
    await Attendance.deleteMany({});
    await ParentResponse.deleteMany({});
    await Notification.deleteMany({});

    console.log('Cleared existing data.');

    // 1. Create Users
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const teacherPassword = await bcrypt.hash('teacher123', salt);

    const admin = await User.create({
      name: 'Admin Sir',
      email: 'admin@coaching.com',
      password: adminPassword,
      role: 'admin',
      phone: '9876543210'
    });

    const teacher = await User.create({
      name: 'Prof. Sharma',
      email: 'teacher@coaching.com',
      password: teacherPassword,
      role: 'teacher',
      phone: '9876543211'
    });

    console.log(' Created Admin and Teacher accounts:');
    console.log('   Admin:   admin@coaching.com / admin123');
    console.log('   Teacher: teacher@coaching.com / teacher123');

    // 2. Create Batches
    const batch1 = await Batch.create({
      batchName: 'Morning Batch A - Class 10',
      className: 'Class 10',
      startTime: '09:00',
      cutoffTime: '09:30',
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      teacher: teacher._id
    });

    const batch2 = await Batch.create({
      batchName: 'Evening Batch B - Class 12',
      className: 'Class 12',
      startTime: '16:00',
      cutoffTime: '16:30',
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      teacher: teacher._id
    });

    console.log('✅ Created 2 Batches');

    // 3. Create Students
    const studentsData = [
      {
        name: 'Rahul Sharma',
        fatherName: 'Rajesh Sharma',
        motherName: 'Sunita Sharma',
        className: 'Class 10',
        rollNumber: '101',
        batch: batch1._id,
        studentMobile: '9123456780',
        fatherMobile: '9820000001',
        motherMobile: '9820000002',
        address: 'B-12, Green Park, Delhi',
        status: 'Active'
      },
      {
        name: 'Priya Verma',
        fatherName: 'Manoj Verma',
        motherName: 'Kavita Verma',
        className: 'Class 10',
        rollNumber: '102',
        batch: batch1._id,
        studentMobile: '9123456781',
        fatherMobile: '9820000003',
        motherMobile: '9820000004',
        address: 'Sector 15, Rohini, Delhi',
        status: 'Active'
      },
      {
        name: 'Amit Patel',
        fatherName: 'Dinesh Patel',
        motherName: 'Geeta Patel',
        className: 'Class 10',
        rollNumber: '103',
        batch: batch1._id,
        studentMobile: '9123456782',
        fatherMobile: '9820000005',
        motherMobile: '9820000006',
        address: 'Flat 402, Mayur Vihar, Delhi',
        status: 'Active'
      },
      {
        name: 'Sneha Gupta',
        fatherName: 'Ramesh Gupta',
        motherName: 'Pooja Gupta',
        className: 'Class 10',
        rollNumber: '104',
        batch: batch1._id,
        studentMobile: '9123456783',
        fatherMobile: '9820000007',
        motherMobile: '9820000008',
        address: 'C-45, Lajpat Nagar, Delhi',
        status: 'Active'
      },
      {
        name: 'Rohan Singh',
        fatherName: 'Vikram Singh',
        motherName: 'Anjali Singh',
        className: 'Class 12',
        rollNumber: '201',
        batch: batch2._id,
        studentMobile: '9123456784',
        fatherMobile: '9820000009',
        motherMobile: '9820000010',
        address: 'House 89, South Extension, Delhi',
        status: 'Active'
      },
      {
        name: 'Ananya Roy',
        fatherName: 'Subhash Roy',
        motherName: 'Mousumi Roy',
        className: 'Class 12',
        rollNumber: '202',
        batch: batch2._id,
        studentMobile: '9123456785',
        fatherMobile: '9820000011',
        motherMobile: '9820000012',
        address: 'D-3, Saket, Delhi',
        status: 'Active'
      },
      {
        name: 'Vikram Joshi',
        fatherName: 'Harish Joshi',
        motherName: 'Kamla Joshi',
        className: 'Class 12',
        rollNumber: '203',
        batch: batch2._id,
        studentMobile: '9123456786',
        fatherMobile: '9820000013',
        motherMobile: '9820000014',
        address: 'Plot 12, Dwarka Sector 6, Delhi',
        status: 'Active'
      },
      {
        name: 'Pooja Mehta',
        fatherName: 'Kishore Mehta',
        motherName: 'Suman Mehta',
        className: 'Class 12',
        rollNumber: '204',
        batch: batch2._id,
        studentMobile: '9123456787',
        fatherMobile: '9820000015',
        motherMobile: '9820000016',
        address: 'A-22, Janakpuri, Delhi',
        status: 'Active'
      }
    ];

    const createdStudents = await Student.insertMany(studentsData);
    console.log(`✅ Created ${createdStudents.length} Students`);

    // 4. Seed past attendance records (past 5 days)
    const today = new Date();
    const statuses = ['Present', 'Present', 'Present', 'Absent', 'Late'];

    for (let dayOffset = 5; dayOffset >= 1; dayOffset--) {
      const d = new Date(today);
      d.setDate(today.getDate() - dayOffset);
      const dateStr = d.toISOString().split('T')[0];

      for (let i = 0; i < createdStudents.length; i++) {
        const student = createdStudents[i];
        // Give mostly Present, with some Absent or Late
        const status = statuses[(i + dayOffset) % statuses.length];
        await Attendance.create({
          student: student._id,
          batch: student.batch,
          date: dateStr,
          status,
          markedBy: teacher._id,
          remarks: status === 'Late' ? 'Arrived 15 minutes late' : ''
        });
      }
    }
    console.log('✅ Created past 5 days attendance records');

    // 5. Today's attendance seed
    const todayStr = getTodayDate();
    // Mark first 2 students in Batch 1 as Present
    await Attendance.create({
      student: createdStudents[0]._id,
      batch: batch1._id,
      date: todayStr,
      status: 'Present',
      markedBy: teacher._id
    });

    await Attendance.create({
      student: createdStudents[1]._id,
      batch: batch1._id,
      date: todayStr,
      status: 'Present',
      markedBy: teacher._id
    });

    // Mark 3rd student as Absent and create test Notification and Parent Response link
    await Attendance.create({
      student: createdStudents[2]._id,
      batch: batch1._id,
      date: todayStr,
      status: 'Absent',
      markedBy: teacher._id,
      remarks: 'Not arrived before cutoff'
    });

    const demoToken = 'demo_parent_token_123';
    await Notification.create({
      student: createdStudents[2]._id,
      parentMobile: createdStudents[2].fatherMobile,
      message: `Dear Parent, your child ${createdStudents[2].name} has not arrived at coaching today (${todayStr}). Please confirm whether they will come or not: http://localhost:5173/parent-response/${demoToken}`,
      channel: 'WhatsApp',
      status: 'Test Mode',
      token: demoToken,
      date: todayStr
    });

    // Sample response from parent for testing
    await ParentResponse.create({
      student: createdStudents[2]._id,
      batch: batch1._id,
      date: todayStr,
      responseType: 'will_be_late',
      expectedArrivalTime: '10:30',
      parentNote: 'Traffic jam near metro station, he will arrive by 10:30 AM',
      token: demoToken
    });

    console.log('✅ Seeded today attendance, demo notification, and parent response');
    console.log('🎉 Seeding successfully completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();
