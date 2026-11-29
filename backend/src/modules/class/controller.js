const classService = require('./service');
const { ApiResponse, AppError } = require('../../common/utils');
const auditService = require('../audit/service');

const getClientInfo = (req) => ({
  ipAddress: req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'],
  userAgent: req.headers['user-agent'] || 'Unknown',
});

const createClassController = async (req, res, next) => {
  try {
    const {
      name,
      description,
      instructorId,
      instructorName,
      type,
      capacity,
      duration,
      startTime,
      endTime,
      daysOfWeek,
      startDate,
      endDate,
    } = req.body;

    if (!name || !capacity || !startTime || !endTime || !daysOfWeek || !startDate) {
      throw new AppError('Name, capacity, startTime, endTime, daysOfWeek, and startDate are required', 400);
    }

    const classData = {
      gymId: req.user.gymId,
      name,
      description,
      instructorId,
      instructorName,
      type,
      capacity,
      duration,
      startTime,
      endTime,
      daysOfWeek,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : undefined,
    };

    const gymClass = await classService.createClass(classData);

    const { ipAddress, userAgent } = getClientInfo(req);
    await auditService.createLog({
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
      gymId: req.user.gymId,
      action: 'USER_CREATE',
      resource: 'GymClass',
      resourceId: gymClass._id,
      details: { name, type, capacity },
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.status(201).json(
      ApiResponse.success(gymClass, 'Class created successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getClassesController = async (req, res, next) => {
  try {
    const { page, limit, type, isActive, instructorId, day } = req.query;

    const filters = {};
    if (type) filters.type = type;
    if (isActive !== undefined) filters.isActive = isActive === 'true';
    if (instructorId) filters.instructorId = instructorId;
    if (day) filters.day = day;

    const pagination = { page, limit };

    const result = await classService.getClassesByGym(req.user.gymId, filters, pagination);

    res.status(200).json(
      ApiResponse.success(result, 'Classes fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getClassByIdController = async (req, res, next) => {
  try {
    const gymClass = await classService.getClassById(req.params.id, req.user.gymId);

    res.status(200).json(
      ApiResponse.success(gymClass, 'Class fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const updateClassController = async (req, res, next) => {
  try {
    const gymClass = await classService.updateClass(req.params.id, req.user.gymId, req.body);

    res.status(200).json(
      ApiResponse.success(gymClass, 'Class updated successfully')
    );
  } catch (error) {
    next(error);
  }
};

const deleteClassController = async (req, res, next) => {
  try {
    await classService.deleteClass(req.params.id, req.user.gymId);

    res.status(200).json(
      ApiResponse.success(null, 'Class deleted successfully')
    );
  } catch (error) {
    next(error);
  }
};

const bookClassController = async (req, res, next) => {
  try {
    const { classId, bookingDate } = req.body;

    if (!classId || !bookingDate) {
      throw new AppError('Class ID and booking date are required', 400);
    }

    const result = await classService.bookClass(classId, req.user.userId, req.user.gymId, bookingDate);

    res.status(201).json(
      ApiResponse.success(result.booking, result.message)
    );
  } catch (error) {
    next(error);
  }
};

const cancelBookingController = async (req, res, next) => {
  try {
    const booking = await classService.cancelBooking(req.params.bookingId, req.user.userId);

    res.status(200).json(
      ApiResponse.success(booking, 'Booking cancelled successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getClassBookingsController = async (req, res, next) => {
  try {
    const { page, limit, date } = req.query;
    const pagination = { page, limit };

    const result = await classService.getClassBookings(req.params.classId, date, pagination);

    res.status(200).json(
      ApiResponse.success(result, 'Class bookings fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getMyBookingsController = async (req, res, next) => {
  try {
    const { page, limit, status, fromDate, toDate } = req.query;

    const filters = {};
    if (status) filters.status = status;
    if (fromDate) filters.fromDate = fromDate;
    if (toDate) filters.toDate = toDate;

    const pagination = { page, limit };

    const result = await classService.getUserBookings(req.user.userId, filters, pagination);

    res.status(200).json(
      ApiResponse.success(result, 'Your bookings fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const markAttendanceController = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !['attended', 'no_show'].includes(status)) {
      throw new AppError('Valid status (attended/no_show) is required', 400);
    }

    const booking = await classService.markAttendance(req.params.bookingId, req.user.gymId, status);

    res.status(200).json(
      ApiResponse.success(booking, 'Attendance marked successfully')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
