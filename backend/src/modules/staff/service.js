const Staff = require('./model');
const StaffAttendance = require('./attendanceModel');
const User = require('../user/model');
const AppError = require('../../common/utils/AppError');
const { hashPassword } = require('../auth/service');
const auditService = require('../audit/service');

const addStaff = async (gymId, staffData) => {
  const existingUser = await User.findOne({ username: staffData.username });
  if (existingUser) {
    throw new AppError('Username already exists', 400);
  }

  const hashedPassword = await hashPassword(staffData.password);

  const user = await User.create({
    username: staffData.username,
    password: hashedPassword,
    role: 'customer',
    gymId,
    fullName: staffData.fullName,
    email: staffData.email,
    phone: staffData.phone,
  });

  const staff = await Staff.create({
    userId: user._id,
    gymId,
    role: staffData.role,
    specialization: staffData.specialization,
    certifications: staffData.certifications,
    hireDate: staffData.hireDate || new Date(),
    salary: staffData.salary,
    workSchedule: staffData.workSchedule,
  });

  return { user, staff };
};

const getStaffByGym = async (gymId, filters = {}, pagination = {}) => {
  const { page = 1, limit = 20 } = pagination;
  const skip = (page - 1) * limit;

  const query = { gymId };

  if (filters.role) query.role = filters.role;
  if (filters.isActive !== undefined) query.isActive = filters.isActive;

  const [staff, total] = await Promise.all([
    Staff.find(query)
      .populate('userId', 'username fullName email phone isActive')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip),
    Staff.countDocuments(query),
  ]);

  return {
    data: staff,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const getStaffById = async (staffId, gymId) => {
  const staff = await Staff.findOne({ _id: staffId, gymId })
    .populate('userId', 'username fullName email phone isActive');

  if (!staff) {
    throw new AppError('Staff member not found', 404);
  }

  return staff;
};

const updateStaff = async (staffId, gymId, updateData) => {
  const staff = await Staff.findOne({ _id: staffId, gymId });

  if (!staff) {
    throw new AppError('Staff member not found', 404);
  }

  const { userData, ...staffOnlyData } = updateData;

  if (Object.keys(staffOnlyData).length > 0) {
    Object.assign(staff, staffOnlyData);
    await staff.save();
  }

  if (userData) {
    await User.findByIdAndUpdate(staff.userId, userData);
  }

  return getStaffById(staffId, gymId);
};

const removeStaff = async (staffId, gymId) => {
  const staff = await Staff.findOne({ _id: staffId, gymId });

  if (!staff) {
    throw new AppError('Staff member not found', 404);
  }

  staff.isActive = false;
  await staff.save();

  await User.findByIdAndUpdate(staff.userId, { isActive: false });

  return staff;
};

const staffCheckIn = async (staffId, userId, gymId) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const existing = await StaffAttendance.findOne({
    staffId,
    date: today,
  });

  if (existing && existing.checkInTime) {
    throw new AppError('Already checked in today', 400);
  }

  if (existing) {
    existing.checkInTime = new Date();
    await existing.save();
    return existing;
  }

  const attendance = await StaffAttendance.create({
    staffId,
    userId,
    gymId,
    date: today,
    checkInTime: new Date(),
  });

  return attendance;
};

const staffCheckOut = async (staffId, userId) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const attendance = await StaffAttendance.findOne({
    staffId,
    userId,
    date: today,
  });

  if (!attendance) {
    throw new AppError('No check-in record found for today', 404);
  }

  if (attendance.checkOutTime) {
    throw new AppError('Already checked out today', 400);
  }

  attendance.checkOutTime = new Date();
  const hoursWorked = (attendance.checkOutTime - attendance.checkInTime) / (1000 * 60 * 60);
  attendance.hoursWorked = Math.round(hoursWorked * 100) / 100;
  await attendance.save();

  return attendance;
};

const getStaffAttendance = async (staffId, filters = {}, pagination = {}) => {
  const { page = 1, limit = 30 } = pagination;
  const skip = (page - 1) * limit;

  const query = { staffId };

  if (filters.startDate) {
    query.date = { $gte: new Date(filters.startDate) };
  }
  if (filters.endDate) {
    query.date = { ...query.date, $lte: new Date(filters.endDate) };
  }
  if (filters.status) query.status = filters.status;

  const [attendance, total] = await Promise.all([
    StaffAttendance.find(query)
      .sort({ date: -1 })
      .limit(limit)
      .skip(skip),
    StaffAttendance.countDocuments(query),
  ]);

  return {
    data: attendance,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const getGymStaffAttendance = async (gymId, date, pagination = {}) => {
  const { page = 1, limit = 50 } = pagination;
  const skip = (page - 1) * limit;

  const targetDate = date ? new Date(date) : new Date();
  targetDate.setHours(0, 0, 0, 0);

  const query = {
    gymId,
    date: targetDate,
  };

  const [attendance, total] = await Promise.all([
    StaffAttendance.find(query)
      .populate({
        path: 'staffId',
        populate: { path: 'userId', select: 'fullName' },
      })
      .sort({ checkInTime: -1 })
      .limit(limit)
      .skip(skip),
    StaffAttendance.countDocuments(query),
  ]);

  return {
    data: attendance,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

module.exports = {
  addStaff,
  getStaffByGym,
  getStaffById,
  updateStaff,
  removeStaff,
  staffCheckIn,
  staffCheckOut,
  getStaffAttendance,
  getGymStaffAttendance,
};
