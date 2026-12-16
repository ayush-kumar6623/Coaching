const express = require('express');
const router = express.Router();
const {
  loginUser,
  registerUser,
  logoutUser,
  forceLogout,
  getUserProfile,
  getTeachers
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/login', loginUser);
router.post('/register', registerUser);
router.post('/logout', protect, logoutUser);
router.post('/force-logout', forceLogout);
router.get('/profile', protect, getUserProfile);
router.get('/teachers', protect, getTeachers);

module.exports = router;
