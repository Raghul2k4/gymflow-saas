const User = require('./model');
const AppError = require('../../common/utils/AppError');
const { hashPassword } = require('../auth/service');
const { Subscription } = require('../subscription/model');
const auditService = require('../audit/service');

const createUser = async (userData, gymId) => {
  const existingUser = await User.findOne({ username: userData.username });
  if (existingUser) {
    throw new AppError('Username already exists', 400);
  }

  const hashedPassword = await hashPassword(userData.password);

  const user = await User.create({
    ...userData,
    password: hashedPassword,
    role: 'customer',
    gymId,
  });

  return {
    id: user._id,
    username: user.username,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    gymId: user.gymId,
  };
};

const bulkImportUsers = async (usersData, gymId, adminId, ipAddress, userAgent) => {
  const results = {
    success: [],
    failed: [],
    total: usersData.length,
  };

  for (const userData of usersData) {
    try {
      if (!userData.username || !userData.password || !userData.fullName) {
        results.failed.push({
          username: userData.username || 'unknown',
          reason: 'Missing required fields (username, password, fullName)',
        });
        continue;
      }

      const existingUser = await User.findOne({ username: userData.username });
      if (existingUser) {
        results.failed.push({
          username: userData.username,
          reason: 'Username already exists',
        });
        continue;
      }

      const hashedPassword = await hashPassword(userData.password);

      const user = await User.create({
        username: userData.username,
        password: hashedPassword,
        fullName: userData.fullName,
        email: userData.email || undefined,
        phone: userData.phone || undefined,
        role: 'customer',
        gymId,
        isActive: true,
      });

      results.success.push({
        id: user._id,
        username: user.username,
        fullName: user.fullName,
      });
    } catch (error) {
      results.failed.push({
        username: userData.username || 'unknown',
        reason: error.message,
      });
    }
  }

  await auditService.createLog({
    userId: adminId,
    action: 'BULK_IMPORT',
    resource: 'User',
    details: {
      totalImported: results.success.length,
      totalFailed: results.failed.length,
      failedUsernames: results.failed.map(f => f.username),
    },
    ipAddress,
    userAgent,
    status: results.failed.length === 0 ? 'SUCCESS' : 'FAILURE',
  });

  return results;
};

const getAllUsers = async (gymId, filters = {}, pagination = {}) => {
  const { page = 1, limit = 10, role = 'customer' } = pagination;
  const skip = (page - 1) * limit;

  const query = { gymId, role };
  if (filters.search) {
    query.$or = [
      { username: { $regex: filters.search, $options: 'i' } },
      { fullName: { $regex: filters.search, $options: 'i' } },
      { email: { $regex: filters.search, $options: 'i' } },
    ];
  }
  if (filters.isActive !== undefined) {
    query.isActive = filters.isActive;
  }

  const [users, total] = await Promise.all([
    User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip),
    User.countDocuments(query),
  ]);

  return {
    data: users,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const getUserById = async (userId, gymId) => {
  const user = await User.findOne({ _id: userId, gymId }).select('-password');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user;
};

const updateUser = async (userId, gymId, updateData) => {
  const user = await User.findOne({ _id: userId, gymId });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (updateData.password) {
    updateData.password = await hashPassword(updateData.password);
  }

  Object.assign(user, updateData);
  await user.save();

  return {
    id: user._id,
    username: user.username,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
  };
};

const deleteUser = async (userId, gymId) => {
  const user = await User.findOneAndDelete({ _id: userId, gymId });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user;
};

const getUserByGymAndUsername = async (gymId, username) => {
  return await User.findOne({ gymId, username, role: 'customer' });
};

const getInactiveUsers = async (gymId, daysInactive = 30, pagination = {}) => {
  const { page = 1, limit = 20 } = pagination;
  const skip = (page - 1) * limit;

  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysInactive);

  const query = {
    gymId,
    role: 'customer',
    isActive: true,
    $or: [
      { lastCheckIn: { $lt: cutoffDate } },
      { lastCheckIn: { $exists: false }, createdAt: { $lt: cutoffDate } },
    ],
  };

  const [users, total] = await Promise.all([
    User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip),
    User.countDocuments(query),
  ]);

  return {
    data: users,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

module.exports = {
  createUser,
  bulkImportUsers,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserByGymAndUsername,
  getInactiveUsers,
};
