const GymClass = require('./model');
const ClassBooking = require('./bookingModel');
const { Subscription } = require('../subscription/model');
const AppError = require('../../common/utils/AppError');
const auditService = require('../audit/service');

const createClass = async (classData) => {
  const gymClass = await GymClass.create(classData);
  return gymClass;
};

const getClassesByGym = async (gymId, filters = {}, pagination = {}) => {
  const { page = 1, limit = 20 } = pagination;
  const skip = (page - 1) * limit;

  const query = { gymId };

  if (filters.type) query.type = filters.type;
  if (filters.isActive !== undefined) query.isActive = filters.isActive;
  if (filters.instructorId) query.instructorId = filters.instructorId;
  if (filters.day) query.daysOfWeek = filters.day;

  const [classes, total] = await Promise.all([
    GymClass.find(query)
      .populate('instructorId', 'fullName email')
      .sort({ startTime: 1 })
      .limit(limit)
      .skip(skip),
    GymClass.countDocuments(query),
  ]);

  return {
    data: classes,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const getClassById = async (classId, gymId) => {
  const gymClass = await GymClass.findOne({ _id: classId, gymId })
    .populate('instructorId', 'fullName email phone');

  if (!gymClass) {
    throw new AppError('Class not found', 404);
  }

  return gymClass;
};

const updateClass = async (classId, gymId, updateData) => {
  const gymClass = await GymClass.findOneAndUpdate(
    { _id: classId, gymId },
    updateData,
    { new: true, runValidators: true }
  );

  if (!gymClass) {
    throw new AppError('Class not found', 404);
  }

  return gymClass;
};

const deleteClass = async (classId, gymId) => {
  const gymClass = await GymClass.findOneAndDelete({ _id: classId, gymId });

  if (!gymClass) {
    throw new AppError('Class not found', 404);
  }

  await ClassBooking.deleteMany({ classId });

  return gymClass;
};

const bookClass = async (classId, userId, gymId, bookingDate) => {
  const gymClass = await GymClass.findOne({ _id: classId, gymId, isActive: true });

  if (!gymClass) {
    throw new AppError('Class not found or inactive', 404);
  }

  const subscription = await Subscription.findOne({
    userId,
    status: 'ACTIVE',
    endDate: { $gte: new Date() },
  });

  if (!subscription) {
    throw new AppError('Active subscription required to book classes', 403);
  }

  const date = new Date(bookingDate);
  date.setHours(0, 0, 0, 0);

  const existingBooking = await ClassBooking.findOne({
    classId,
    userId,
    bookingDate: date,
  });

  if (existingBooking) {
    throw new AppError('Already booked for this class on this date', 400);
  }

  const bookedCount = await ClassBooking.countDocuments({
    classId,
    bookingDate: date,
    status: 'booked',
    isWaitlist: false,
  });

  const isWaitlist = bookedCount >= gymClass.capacity;

  const booking = await ClassBooking.create({
    classId,
    userId,
    gymId,
    bookingDate: date,
    isWaitlist,
    waitlistPosition: isWaitlist ? bookedCount - gymClass.capacity + 1 : 0,
  });

  return {
    booking,
    message: isWaitlist
      ? `Added to waitlist at position ${booking.waitlistPosition}`
      : 'Class booked successfully',
  };
};

const cancelBooking = async (bookingId, userId) => {
  const booking = await ClassBooking.findOne({ _id: bookingId, userId });

  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  if (booking.status === 'cancelled') {
    throw new AppError('Booking already cancelled', 400);
  }

  booking.status = 'cancelled';
  booking.isWaitlist = false;
  await booking.save();

  if (!booking.isWaitlist) {
    const nextWaitlisted = await ClassBooking.findOne({
      classId: booking.classId,
      bookingDate: booking.bookingDate,
      isWaitlist: true,
      status: 'booked',
    }).sort({ waitlistPosition: 1 });

    if (nextWaitlisted) {
      nextWaitlisted.isWaitlist = false;
      nextWaitlisted.waitlistPosition = 0;
      await nextWaitlisted.save();
    }
  }

  return booking;
};

const getClassBookings = async (classId, bookingDate, pagination = {}) => {
  const { page = 1, limit = 50 } = pagination;
  const skip = (page - 1) * limit;

  const query = { classId };

  if (bookingDate) {
    const date = new Date(bookingDate);
    date.setHours(0, 0, 0, 0);
    query.bookingDate = date;
  }

  const [bookings, total] = await Promise.all([
    ClassBooking.find(query)
      .populate('userId', 'username fullName email phone')
      .sort({ isWaitlist: 1, waitlistPosition: 1, createdAt: 1 })
      .limit(limit)
      .skip(skip),
    ClassBooking.countDocuments(query),
  ]);

  return {
    data: bookings,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const getUserBookings = async (userId, filters = {}, pagination = {}) => {
  const { page = 1, limit = 20 } = pagination;
  const skip = (page - 1) * limit;

  const query = { userId };

  if (filters.status) query.status = filters.status;
  if (filters.fromDate) {
    query.bookingDate = { $gte: new Date(filters.fromDate) };
  }
  if (filters.toDate) {
    query.bookingDate = { ...query.bookingDate, $lte: new Date(filters.toDate) };
  }

  const [bookings, total] = await Promise.all([
    ClassBooking.find(query)
      .populate('classId', 'name type instructorName startTime endTime duration')
      .sort({ bookingDate: -1 })
      .limit(limit)
      .skip(skip),
    ClassBooking.countDocuments(query),
  ]);

  return {
    data: bookings,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const markAttendance = async (bookingId, gymId, status) => {
  const booking = await ClassBooking.findOne({ _id: bookingId, gymId });

  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  booking.status = status;
  await booking.save();

  return booking;
};

module.exports = {
  createClass,
  getClassesByGym,
  getClassById,
  updateClass,
  deleteClass,
  bookClass,
  cancelBooking,
  getClassBookings,
  getUserBookings,
  markAttendance,
};
