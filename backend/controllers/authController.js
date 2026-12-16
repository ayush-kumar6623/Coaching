const User = require('../models/User');
const Student = require('../models/Student');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'coaching_secret_key_12345', {
    expiresIn: '30d'
  });
};

const loginUser = async (req, res) => {
  try {
    const { email, password, force } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.isLoggedIn && !force) {
      return res.status(403).json({
        message: 'This account is already logged in on another session. Please logout first or use Force Login.',
        alreadyLoggedIn: true
      });
    }

    user.isLoggedIn = true;
    await user.save();

    let studentData = null;
    if (user.role === 'student') {
      studentData = await Student.findOne({ email: user.email }).populate('batch');
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      studentId: studentData?._id || user.studentRef || null,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, phone, rollNumber, className } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let studentRef = null;

    if (role === 'student') {
      const generatedRoll = rollNumber || String(Date.now()).slice(-4);
      const student = await Student.create({
        name,
        email: email.toLowerCase(),
        fatherName: 'Parent of ' + name,
        className: className || 'General',
        rollNumber: generatedRoll,
        studentMobile: phone || '',
        fatherMobile: phone || '0000000000'
      });
      studentRef = student._id;
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || 'teacher',
      phone: phone || '',
      isLoggedIn: true,
      studentRef
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      studentId: studentRef,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const logoutUser = async (req, res) => {
  try {
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, { isLoggedIn: false });
    }
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const forceLogout = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid password' });
    }
    user.isLoggedIn = false;
    await user.save();
    res.json({ message: 'Session cleared. You may now login.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTeachers = async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('-password');
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  loginUser,
  registerUser,
  logoutUser,
  forceLogout,
  getUserProfile,
  getTeachers
};
