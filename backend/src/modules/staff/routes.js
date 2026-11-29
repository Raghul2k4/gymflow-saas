const express = require('express');
const {
  addStaffController,
  getStaffController,
  getStaffByIdController,
  updateStaffController,
  removeStaffController,
  staffCheckInController,
  staffCheckOutController,
  getStaffAttendanceController,
  getGymStaffAttendanceController,
} = require('./controller');
const { authGuard, roleGuard } = require('../../common/middleware');

const router = express.Router();

router.post('/', authGuard, roleGuard('admin', 'superAdmin'), addStaffController);
router.get('/', authGuard, roleGuard('admin', 'superAdmin'), getStaffController);
router.get('/:id', authGuard, roleGuard('admin', 'superAdmin'), getStaffByIdController);
router.put('/:id', authGuard, roleGuard('admin', 'superAdmin'), updateStaffController);
router.post('/:id/remove', authGuard, roleGuard('admin', 'superAdmin'), removeStaffController);

router.post('/attendance/check-in', authGuard, roleGuard('admin', 'superAdmin'), staffCheckInController);
router.post('/attendance/check-out', authGuard, roleGuard('admin', 'superAdmin'), staffCheckOutController);
router.get('/:staffId/attendance', authGuard, roleGuard('admin', 'superAdmin'), getStaffAttendanceController);
router.get('/attendance/today', authGuard, roleGuard('admin', 'superAdmin'), getGymStaffAttendanceController);

module.exports = router;
