const auditService = require('./service');
const { ApiResponse, AppError } = require('../../common/utils');

const createLogController = async (req, res, next) => {
  try {
    const {
      userId,
      username,
      role,
      gymId,
      action,
      resource,
      resourceId,
      details,
      status,
    } = req.body;

    if (!action || !status) {
      throw new AppError('Action and status are required', 400);
    }

    const ipAddress = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'];
    const userAgent = req.headers['user-agent'] || 'Unknown';

    await auditService.createLog({
      userId,
      username,
      role,
      gymId,
      action,
      resource,
      resourceId,
      details,
      ipAddress,
      userAgent,
      status,
    });

    res.status(201).json(
      ApiResponse.success(null, 'Audit log created', 201)
    );
  } catch (error) {
    next(error);
  }
};

const getLogsController = async (req, res, next) => {
  try {
    const {
      page,
      limit,
      userId,
      gymId,
      action,
      status,
      role,
      startDate,
      endDate,
    } = req.query;

    const filters = {};
    if (userId) filters.userId = userId;
    if (gymId) filters.gymId = gymId;
    if (action) filters.action = action;
    if (status) filters.status = status;
    if (role) filters.role = role;
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;

    const pagination = { page, limit };

    const result = await auditService.getLogs(filters, pagination);

    res.status(200).json(
      ApiResponse.success(result, 'Audit logs fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getGymLogsController = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const pagination = { page, limit };

    const result = await auditService.getLogsByGym(req.user.gymId, pagination);

    res.status(200).json(
      ApiResponse.success(result, 'Gym audit logs fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getUserLogsController = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const pagination = { page, limit };

    const result = await auditService.getLogsByUser(req.user.userId, pagination);

    res.status(200).json(
      ApiResponse.success(result, 'User audit logs fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createLogController,
  getLogsController,
  getGymLogsController,
  getUserLogsController,
};
