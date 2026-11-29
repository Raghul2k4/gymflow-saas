const staffService = require('./service');
const { ApiResponse, AppError } = require('../../common/utils');
const auditService = require('../audit/service');

const getClientInfo = (req) => ({
  ipAddress: req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'],
  userAgent: req.headers['user-agent'] || 'Unknown',
});

const addStaffController = async (req, res, next) => {
  try {
    const {
      username,
      password,
      fullName,
      email,
      phone,
      role,
      specialization,
      certifications,
      hireDate,
      salary,
      workSchedule,
    } = req.body;

    if (!username || !password || !fullName || !role) {
      throw new AppError('Username, password, fullName, and role are required', 400);
    }

    const result = await staffService.addStaff(req.user.gymId, {
      username,
      password,
      fullName,
      email,
      phone,
      role,
      specialization,
      certifications,
      hireDate,
      salary,
      workSchedule,
    });

    const { ipAddress, userAgent } = getClientInfo(req);
    await auditService.createLog({
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
      gymId: req.user.gymId,
      action: 'USER_CREATE',
      resource: 'Staff',
      resourceId: result.staff._id,
      details: { staffUsername: username, role },
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.status(201).json(
      ApiResponse.success(result, 'Staff member added successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getStaffController = async (req, res, next) => {
  try {
    const { page, limit, role, isActive } = req.query;

    const filters = {};
    if (role) filters.role = role;
    if (isActive !== undefined) filters.isActive = isActive === 'true';

    const pagination = { page, limit };

    const result = await staffService.getStaffByGym(req.user.gymId, filters, pagination);

    res.status(200).json(
      ApiResponse.success(result, 'Staff fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getStaffByIdController = async (req, res, next) => {
  try {
    const staff = await staffService.getStaffById(req.params.id, req.user.gymId);

    res.status(200).json(
      ApiResponse.success(staff, 'Staff member fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const updateStaffController = async (req, res, next) => {
  try {
    const staff = await staffService.updateStaff(req.params.id, req.user.gymId, req.body);

    res.status(200).json(
      ApiResponse.success(staff, 'Staff member updated successfully')
    );
  } catch (error) {
    next(error);
  }
};

const removeStaffController = async (req, res, next) => {
  try {
    await staffService.removeStaff(req.params.id, req.user.gymId);

    const { ipAddress, userAgent } = getClientInfo(req);
    await auditService.createLog({
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
      gymId: req.user.gymId,
      action: 'USER_DEACTIVATE',
      resource: 'Staff',
      resourceId: req.params.id,
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.status(200).json(
      ApiResponse.success(null, 'Staff member removed successfully')
    );
  } catch (error) {
    next(error);
  }
};

const staffCheckInController = async (req, res, next) => {
  try {
    const { staffId } = req.body;

    if (!staffId) {
      throw new AppError('Staff ID is required', 400);
    }

    const attendance = await staffService.staffCheckIn(staffId, req.user.userId, req.user.gymId);

    res.status(200).json(
      ApiResponse.success(attendance, 'Check-in successful')
    );
  } catch (error) {
    next(error);
  }
};

const staffCheckOutController = async (req, res, next) => {
  try {
    const { staffId } = req.body;

    if (!staffId) {
      throw new AppError('Staff ID is required', 400);
    }

    const attendance = await staffService.staffCheckOut(staffId, req.user.userId);

    res.status(200).json(
      ApiResponse.success(attendance, 'Check-out successful')
    );
  } catch (error) {
    next(error);
  }
};

const getStaffAttendanceController = async (req, res, next) => {
  try {
    const { page, limit, startDate, endDate, status } = req.query;

    const filters = {};
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;
    if (status) filters.status = status;

    const pagination = { page, limit };

    const result = await staffService.getStaffAttendance(req.params.staffId, filters, pagination);

    res.status(200).json(
      ApiResponse.success(result, 'Staff attendance fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getGymStaffAttendanceController = async (req, res, next) => {
  try {
    const { date, page, limit } = req.query;
    const pagination = { page, limit };

    const result = await staffService.getGymStaffAttendance(req.user.gymId, date, pagination);

    res.status(200).json(
      ApiResponse.success(result, 'Gym staff attendance fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addStaffController,
  getStaffController,
  getStaffByIdController,
  updateStaffController,
  removeStaffController,
  staffCheckInController,
  staffCheckOutController,
  getStaffAttendanceController,
  getGymStaffAttendanceController,
};
