const express = require('express');
const {
  createClassController,
  getClassesController,
  getClassByIdController,
  updateClassController,
  deleteClassController,
  bookClassController,
  cancelBookingController,
  getClassBookingsController,
  getMyBookingsController,
  markAttendanceController,
} = require('./controller');
const { authGuard, roleGuard } = require('../../common/middleware');

const router = express.Router();

router.post('/', authGuard, roleGuard('admin', 'superAdmin'), createClassController);
router.get('/', authGuard, getClassesController);
router.get('/:id', authGuard, getClassByIdController);
router.put('/:id', authGuard, roleGuard('admin', 'superAdmin'), updateClassController);
router.delete('/:id', authGuard, roleGuard('admin', 'superAdmin'), deleteClassController);

router.post('/book', authGuard, bookClassController);
router.post('/bookings/:bookingId/cancel', authGuard, cancelBookingController);
router.get('/bookings/my', authGuard, getMyBookingsController);
router.get('/:classId/bookings', authGuard, roleGuard('admin', 'superAdmin'), getClassBookingsController);
router.post('/bookings/:bookingId/attendance', authGuard, roleGuard('admin', 'superAdmin'), markAttendanceController);

module.exports = router;
