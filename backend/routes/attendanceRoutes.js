const express = require('express');
const router = express.Router();
const {
  getAttendanceByBatchAndDate,
  markSingleAttendance,
  markBatchAttendance,
  sendBatchAbsentAlerts,
  triggerCutoffCheck,
  getDashboardSummary,
  getStudentMyAttendance
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getAttendanceByBatchAndDate);
router.post('/mark', protect, markSingleAttendance);
router.post('/mark-batch', protect, markBatchAttendance);
router.post('/send-alerts', protect, sendBatchAbsentAlerts);
router.post('/run-auto-check', protect, triggerCutoffCheck);
router.get('/dashboard-summary', protect, getDashboardSummary);
router.get('/my-attendance', protect, getStudentMyAttendance);

module.exports = router;
