const AuditLog = require('./model');

const createLog = async ({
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
}) => {
  try {
    await AuditLog.create({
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
  } catch (error) {
    console.error('Failed to create audit log:', error.message);
  }
};

const getLogs = async (filters = {}, pagination = {}) => {
  const { page = 1, limit = 50 } = pagination;
  const skip = (page - 1) * limit;

  const query = {};

  if (filters.userId) query.userId = filters.userId;
  if (filters.gymId) query.gymId = filters.gymId;
  if (filters.action) query.action = filters.action;
  if (filters.status) query.status = filters.status;
  if (filters.role) query.role = filters.role;

  if (filters.startDate || filters.endDate) {
    query.createdAt = {};
    if (filters.startDate) query.createdAt.$gte = new Date(filters.startDate);
    if (filters.endDate) query.createdAt.$lte = new Date(filters.endDate);
  }

  const [logs, total] = await Promise.all([
    AuditLog.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip),
    AuditLog.countDocuments(query),
  ]);

  return {
    data: logs,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const getLogsByGym = async (gymId, pagination = {}) => {
  return getLogs({ gymId }, pagination);
};

const getLogsByUser = async (userId, pagination = {}) => {
  return getLogs({ userId }, pagination);
};

module.exports = {
  createLog,
  getLogs,
  getLogsByGym,
  getLogsByUser,
};
