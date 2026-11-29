const Gym = require('./model');
const User = require('../user/model');
const AppError = require('../../common/utils/AppError');
const { hashPassword } = require('../auth/service');

const createGym = async (gymData, adminData) => {
  const existingGym = await Gym.findOne({ name: gymData.name });
  if (existingGym) {
    throw new AppError('Gym with this name already exists', 400);
  }

  const gym = await Gym.create({
    ...gymData,
    status: 'PENDING',
  });

  if (adminData) {
    const existingAdmin = await User.findOne({ username: adminData.username });
    if (existingAdmin) {
      throw new AppError('Username already exists', 400);
    }

    const hashedPassword = await hashPassword(adminData.password);

    const admin = await User.create({
      username: adminData.username,
      password: hashedPassword,
      role: 'admin',
      gymId: gym._id,
      fullName: adminData.fullName,
      email: adminData.email,
      phone: adminData.phone,
    });

    gym.adminId = admin._id;
    await gym.save();

    return { gym, admin };
  }

  return gym;
};

const getAllGyms = async (filters = {}, pagination = {}) => {
  const { page = 1, limit = 10 } = pagination;
  const skip = (page - 1) * limit;

  const query = {};
  if (filters.status) query.status = filters.status;
  if (filters.name) query.name = { $regex: filters.name, $options: 'i' };

  const [gyms, total] = await Promise.all([
    Gym.find(query)
      .populate('adminId', 'username fullName email')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip),
    Gym.countDocuments(query),
  ]);

  return {
    data: gyms,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const getGymById = async (gymId) => {
  const gym = await Gym.findById(gymId).populate('adminId', 'username fullName email phone');

  if (!gym) {
    throw new AppError('Gym not found', 404);
  }

  return gym;
};

const approveGym = async (gymId) => {
  const gym = await Gym.findById(gymId);

  if (!gym) {
    throw new AppError('Gym not found', 404);
  }

  if (gym.status === 'ACTIVE') {
    throw new AppError('Gym is already active', 400);
  }

  gym.status = 'ACTIVE';
  await gym.save();

  return gym;
};

const rejectGym = async (gymId) => {
  const gym = await Gym.findById(gymId);

  if (!gym) {
    throw new AppError('Gym not found', 404);
  }

  gym.status = 'REJECTED';
  await gym.save();

  return gym;
};

const activateGym = async (gymId) => {
  const gym = await Gym.findById(gymId);

  if (!gym) {
    throw new AppError('Gym not found', 404);
  }

  gym.status = 'ACTIVE';
  await gym.save();

  return gym;
};

const deactivateGym = async (gymId) => {
  const gym = await Gym.findById(gymId);

  if (!gym) {
    throw new AppError('Gym not found', 404);
  }

  gym.status = 'INACTIVE';
  await gym.save();

  return gym;
};

const assignAdmin = async (gymId, adminData) => {
  const gym = await Gym.findById(gymId);

  if (!gym) {
    throw new AppError('Gym not found', 404);
  }

  const existingUser = await User.findOne({ username: adminData.username });
  if (existingUser) {
    throw new AppError('Username already exists', 400);
  }

  const hashedPassword = await hashPassword(adminData.password);

  const admin = await User.create({
    username: adminData.username,
    password: hashedPassword,
    role: 'admin',
    gymId: gym._id,
    fullName: adminData.fullName,
    email: adminData.email,
    phone: adminData.phone,
  });

  gym.adminId = admin._id;
  await gym.save();

  return admin;
};

const updateGym = async (gymId, updateData) => {
  const gym = await Gym.findById(gymId);

  if (!gym) {
    throw new AppError('Gym not found', 404);
  }

  Object.assign(gym, updateData);
  await gym.save();

  return gym;
};

const deleteGym = async (gymId) => {
  const gym = await Gym.findById(gymId);

  if (!gym) {
    throw new AppError('Gym not found', 404);
  }

  await Gym.findByIdAndDelete(gymId);

  return gym;
};

const regenerateQR = async (gymId) => {
  const gym = await Gym.findById(gymId);

  if (!gym) {
    throw new AppError('Gym not found', 404);
  }

  gym.qrVersion += 1;
  await gym.save();

  // Note: qrToken is now set in the controller for better consistency
  return { qrVersion: gym.qrVersion };
};

module.exports = {
  createGym,
  getAllGyms,
  getGymById,
  approveGym,
  rejectGym,
  activateGym,
  deactivateGym,
  assignAdmin,
  updateGym,
  deleteGym,
  regenerateQR,
};
