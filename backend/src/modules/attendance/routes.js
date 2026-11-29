const express = require('express');
const {
  checkInController,
  getMyAttendanceController,
  getGymAttendanceController,
  getTodayAttendanceCountController,
} = require('./controller');
const { authGuard, roleGuard } = require('../../common/middleware');

const router = express.Router();

router.post('/checkin', authGuard, checkInController);
router.get('/my-attendance', authGuard, getMyAttendanceController);
router.get('/gym', authGuard, roleGuard('admin'), getGymAttendanceController);
router.get('/gym/today-count', authGuard, roleGuard('admin'), getTodayAttendanceCountController);

module.exports = router;
