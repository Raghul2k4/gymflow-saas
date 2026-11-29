const attendanceService = require('./service');
const { ApiResponse, AppError } = require('../../common/utils');
const jwt = require('jsonwebtoken');
const config = require('../../config');
const Gym = require('../gym/model');
const auditService = require('../audit/service');

const getClientInfo = (req) => ({
  ipAddress: req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'],
  userAgent: req.headers['user-agent'] || 'Unknown',
});

const checkInController = async (req, res, next) => {
  try {
    const { qrToken } = req.body;

    if (!qrToken) {
      throw new AppError('QR token is required', 400);
    }

    let decoded;
    try {
      decoded = jwt.verify(qrToken, config.jwtSecret);
    } catch (error) {
      const { ipAddress, userAgent } = getClientInfo(req);
      await auditService.createLog({
        userId: req.user.userId,
        username: req.user.username,
        role: req.user.role,
        action: 'CHECK_IN',
        details: { reason: 'Invalid QR code', error: error.message },
        ipAddress,
        userAgent,
        status: 'FAILURE',
      });
      throw new AppError('Invalid or expired QR code', 400);
    }

    const gym = await Gym.findById(decoded.gymId);

    if (!gym) {
      throw new AppError('Gym not found', 404);
    }

    if (gym.status !== 'ACTIVE') {
      throw new AppError('This gym is not active', 403);
    }

    if (decoded.version !== gym.qrVersion) {
      throw new AppError('QR code has been invalidated. Please get a new QR code from the gym.', 400);
    }

    if (decoded.sequence && gym.qrTokenSequence && decoded.sequence !== gym.qrTokenSequence) {
      throw new AppError('QR code has been refreshed. Please use the latest QR code.', 400);
    }

    const { ipAddress, userAgent } = getClientInfo(req);

    const { attendance, streak } = await attendanceService.checkIn(
      req.user.userId,
      decoded.gymId,
      ipAddress,
      userAgent
    );

    await auditService.createLog({
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
      gymId: decoded.gymId,
      action: 'CHECK_IN',
      resource: 'Attendance',
      resourceId: attendance._id,
      details: { qrVersion: decoded.version, streak: streak.currentStreak },
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.status(200).json(
      ApiResponse.success({ attendance, streak }, 'Check-in successful')
    );
  } catch (error) {
    next(error);
  }
};

const getMyAttendanceController = async (req, res, next) => {
  try {
    const { page, limit, startDate, endDate } = req.query;

    const filters = {};
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;

    const pagination = { page, limit };

    const result = await attendanceService.getAttendanceHistory(
      req.user.userId,
      req.user.gymId,
      filters,
      pagination
    );

    res.status(200).json(
      ApiResponse.success(result, 'Attendance history fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getGymAttendanceController = async (req, res, next) => {
  try {
    const { date, page, limit } = req.query;

    const pagination = { page, limit };

    const result = await attendanceService.getGymAttendance(
      req.user.gymId,
      date,
      pagination
    );

    res.status(200).json(
      ApiResponse.success(result, 'Gym attendance fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getTodayAttendanceCountController = async (req, res, next) => {
  try {
    const count = await attendanceService.getTodayAttendanceCount(req.user.gymId);

    res.status(200).json(
      ApiResponse.success({ count }, 'Today attendance count fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  checkInController,
  getMyAttendanceController,
  getGymAttendanceController,
  getTodayAttendanceCountController,
};
