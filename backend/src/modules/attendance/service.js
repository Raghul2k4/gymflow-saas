const Attendance = require('./model');
const { Subscription } = require('../subscription/model');
const User = require('../user/model');
const AppError = require('../../common/utils/AppError');
const gamificationService = require('../gamification/service');

const checkIn = async (userId, gymId, ipAddress, deviceInfo) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.gymId.toString() !== gymId) {
    throw new AppError('User does not belong to this gym', 403);
  }

  const subscription = await Subscription.findOne({
    userId,
    status: 'ACTIVE',
    endDate: { $gte: new Date() },
  });

  if (!subscription) {
    throw new AppError('No active subscription found', 403);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const existingCheckIn = await Attendance.findOne({
    userId,
    date: { $gte: today },
  });

  if (existingCheckIn) {
    throw new AppError('Already checked in today', 400);
  }

  const attendance = await Attendance.create({
    userId,
    gymId,
    date: new Date(),
    ipAddress,
    deviceInfo,
  });

  const streak = await gamificationService.updateStreak(userId, gymId);

  return { attendance, streak };
};

const getAttendanceHistory = async (userId, gymId, filters = {}, pagination = {}) => {
  const { page = 1, limit = 30 } = pagination;
  const skip = (page - 1) * limit;

  const query = { userId };
  if (gymId) query.gymId = gymId;

  if (filters.startDate) {
    query.date = { $gte: new Date(filters.startDate) };
  }
  if (filters.endDate) {
    query.date = { ...query.date, $lte: new Date(filters.endDate) };
  }

  const [attendances, total] = await Promise.all([
    Attendance.find(query)
      .sort({ date: -1 })
      .limit(limit)
      .skip(skip),
    Attendance.countDocuments(query),
  ]);

  return {
    data: attendances,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const getGymAttendance = async (gymId, date, pagination = {}) => {
  const { page = 1, limit = 50 } = pagination;
  const skip = (page - 1) * limit;

  const targetDate = date ? new Date(date) : new Date();
  const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
  const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

  const query = {
    gymId,
    date: { $gte: startOfDay, $lte: endOfDay },
  };

  const [attendances, total] = await Promise.all([
    Attendance.find(query)
      .populate('userId', 'username fullName')
      .sort({ checkInTime: -1 })
      .limit(limit)
      .skip(skip),
    Attendance.countDocuments(query),
  ]);

  return {
    data: attendances,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const getTodayAttendanceCount = async (gymId) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const count = await Attendance.countDocuments({
    gymId,
    date: { $gte: today },
  });

  return count;
};

module.exports = {
  checkIn,
  getAttendanceHistory,
  getGymAttendance,
  getTodayAttendanceCount,
};
