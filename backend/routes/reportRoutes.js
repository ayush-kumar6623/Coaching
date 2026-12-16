const express = require('express');
const router = express.Router();
const {
  getDailyReport,
  getMonthlyReport,
  getStudentReport,
  getBatchReport,
  getAbsentStudentsList
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.get('/daily', protect, getDailyReport);
router.get('/monthly', protect, getMonthlyReport);
router.get('/student/:id', protect, getStudentReport);
router.get('/batch/:id', protect, getBatchReport);
router.get('/absent', protect, getAbsentStudentsList);

module.exports = router;
