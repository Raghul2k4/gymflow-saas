const gymService = require('./service');
const { ApiResponse, AppError } = require('../../common/utils');
const jwt = require('jsonwebtoken');
const config = require('../../config');
const auditService = require('../audit/service');

const QR_TOKEN_EXPIRY_MINUTES = 30;

const getClientInfo = (req) => ({
  ipAddress: req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'],
  userAgent: req.headers['user-agent'] || 'Unknown',
});

const generateQRToken = (gym, version) => {
  const qrPayload = {
    gymId: gym._id.toString(),
    version,
    issuedAt: new Date().toISOString(),
    sequence: gym.qrTokenSequence + 1,
  };

  const expiresInSeconds = QR_TOKEN_EXPIRY_MINUTES * 60;
  const qrToken = jwt.sign(qrPayload, config.jwtSecret, { expiresIn: `${QR_TOKEN_EXPIRY_MINUTES}m` });

  return {
    qrToken,
    expiresAt: new Date(Date.now() + expiresInSeconds * 1000),
    sequence: qrPayload.sequence,
  };
};

const createGymController = async (req, res, next) => {
  try {
    const { name, address, contactEmail, contactPhone, perMemberPricing, admin } = req.body;

    if (!name || !address || !contactEmail || !contactPhone) {
      throw new AppError('Name, address, contact email and phone are required', 400);
    }

    const gymData = { name, address, contactEmail, contactPhone, perMemberPricing };
    const result = await gymService.createGym(gymData, admin);

    const { ipAddress, userAgent } = getClientInfo(req);
    await auditService.createLog({
      userId: req.user?.userId,
      username: req.user?.username,
      role: req.user?.role,
      action: 'GYM_CREATE',
      resource: 'Gym',
      resourceId: result.gym?._id || result._id,
      details: { name },
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.status(201).json(
      ApiResponse.success(result, 'Gym created successfully. Status: PENDING approval.')
    );
  } catch (error) {
    next(error);
  }
};

const getAllGymsController = async (req, res, next) => {
  try {
    const { page, limit, status, name } = req.query;

    const filters = {};
    if (status) filters.status = status;
    if (name) filters.name = name;

    const pagination = { page, limit };

    const result = await gymService.getAllGyms(filters, pagination);

    res.status(200).json(
      ApiResponse.success(result, 'Gyms fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getGymByIdController = async (req, res, next) => {
  try {
    const gym = await gymService.getGymById(req.params.id);

    res.status(200).json(
      ApiResponse.success(gym, 'Gym fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const approveGymController = async (req, res, next) => {
  try {
    const gym = await gymService.approveGym(req.params.id);

    const { ipAddress, userAgent } = getClientInfo(req);
    await auditService.createLog({
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
      action: 'GYM_APPROVE',
      resource: 'Gym',
      resourceId: gym._id,
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.status(200).json(
      ApiResponse.success(gym, 'Gym approved successfully')
    );
  } catch (error) {
    next(error);
  }
};

const rejectGymController = async (req, res, next) => {
  try {
    const gym = await gymService.rejectGym(req.params.id);

    const { ipAddress, userAgent } = getClientInfo(req);
    await auditService.createLog({
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
      action: 'GYM_REJECT',
      resource: 'Gym',
      resourceId: gym._id,
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.status(200).json(
      ApiResponse.success(gym, 'Gym rejected')
    );
  } catch (error) {
    next(error);
  }
};

const activateGymController = async (req, res, next) => {
  try {
    const gym = await gymService.activateGym(req.params.id);

    const { ipAddress, userAgent } = getClientInfo(req);
    await auditService.createLog({
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
      action: 'GYM_ACTIVATE',
      resource: 'Gym',
      resourceId: gym._id,
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.status(200).json(
      ApiResponse.success(gym, 'Gym activated successfully')
    );
  } catch (error) {
    next(error);
  }
};

const deactivateGymController = async (req, res, next) => {
  try {
    const gym = await gymService.deactivateGym(req.params.id);

    const { ipAddress, userAgent } = getClientInfo(req);
    await auditService.createLog({
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
      action: 'GYM_DEACTIVATE',
      resource: 'Gym',
      resourceId: gym._id,
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.status(200).json(
      ApiResponse.success(gym, 'Gym deactivated successfully')
    );
  } catch (error) {
    next(error);
  }
};

const assignAdminController = async (req, res, next) => {
  try {
    const { username, password, fullName, email, phone } = req.body;

    if (!username || !password) {
      throw new AppError('Username and password are required', 400);
    }

    const admin = await gymService.assignAdmin(req.params.id, {
      username, password, fullName, email, phone
    });

    const { ipAddress, userAgent } = getClientInfo(req);
    await auditService.createLog({
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
      action: 'USER_CREATE',
      resource: 'User',
      resourceId: admin._id,
      details: { assignedToGym: req.params.id, role: 'admin' },
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.status(200).json(
      ApiResponse.success(admin, 'Admin assigned successfully')
    );
  } catch (error) {
    next(error);
  }
};

const updateGymController = async (req, res, next) => {
  try {
    const { name, address, contactEmail, contactPhone, perMemberPricing } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (address) updateData.address = address;
    if (contactEmail) updateData.contactEmail = contactEmail;
    if (contactPhone) updateData.contactPhone = contactPhone;
    if (perMemberPricing !== undefined) updateData.perMemberPricing = perMemberPricing;

    const gym = await gymService.updateGym(req.params.id, updateData);

    res.status(200).json(
      ApiResponse.success(gym, 'Gym updated successfully')
    );
  } catch (error) {
    next(error);
  }
};

const deleteGymController = async (req, res, next) => {
  try {
    await gymService.deleteGym(req.params.id);

    const { ipAddress, userAgent } = getClientInfo(req);
    await auditService.createLog({
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
      action: 'GYM_DEACTIVATE',
      resource: 'Gym',
      resourceId: req.params.id,
      details: { action: 'deleted' },
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.status(200).json(
      ApiResponse.success(null, 'Gym deleted successfully')
    );
  } catch (error) {
    next(error);
  }
};

const generateQRController = async (req, res, next) => {
  try {
    const gymId = req.params.id;
    const gym = await gymService.getGymById(gymId);

    if (gym.status !== 'ACTIVE') {
      throw new AppError('Only active gyms can generate QR codes', 400);
    }

    const { ipAddress, userAgent } = getClientInfo(req);
    const newVersion = gym.qrVersion + 1;
    const { qrToken, expiresAt, sequence } = generateQRToken(gym, newVersion);

    gym.qrVersion = newVersion;
    gym.qrToken = qrToken;
    gym.qrTokenExpiry = expiresAt;
    gym.qrTokenSequence = sequence;
    await gym.save();

    await auditService.createLog({
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
      gymId: gym._id,
      action: 'QR_GENERATE',
      resource: 'Gym',
      resourceId: gym._id,
      details: { version: newVersion, expiresIn: `${QR_TOKEN_EXPIRY_MINUTES}m` },
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.status(200).json(
      ApiResponse.success({
        qrToken,
        qrVersion: newVersion,
        expiresAt,
        expiresIn: `${QR_TOKEN_EXPIRY_MINUTES} minutes`,
        gymId: gym._id,
        gymName: gym.name,
      }, 'QR code generated successfully. Expires in 30 minutes.')
    );
  } catch (error) {
    next(error);
  }
};

const regenerateQRController = async (req, res, next) => {
  try {
    const gym = await gymService.getGymById(req.params.id);

    if (gym.status !== 'ACTIVE') {
      throw new AppError('Only active gyms can regenerate QR codes', 400);
    }

    const { ipAddress, userAgent } = getClientInfo(req);
    const newVersion = gym.qrVersion + 1;
    const { qrToken, expiresAt, sequence } = generateQRToken(gym, newVersion);

    gym.qrVersion = newVersion;
    gym.qrToken = qrToken;
    gym.qrTokenExpiry = expiresAt;
    gym.qrTokenSequence = sequence;
    await gym.save();

    await auditService.createLog({
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
      gymId: gym._id,
      action: 'QR_REGENERATE',
      resource: 'Gym',
      resourceId: gym._id,
      details: { version: newVersion, previousVersion: gym.qrVersion - 1, expiresIn: `${QR_TOKEN_EXPIRY_MINUTES}m` },
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.status(200).json(
      ApiResponse.success({
        qrToken,
        qrVersion: newVersion,
        expiresAt,
        expiresIn: `${QR_TOKEN_EXPIRY_MINUTES} minutes`,
        gymId: gym._id,
        gymName: gym.name,
      }, 'QR code regenerated successfully. Old QR codes are now invalid.')
    );
  } catch (error) {
    next(error);
  }
};

const getQRStatusController = async (req, res, next) => {
  try {
    const gym = await gymService.getGymById(req.params.id);

    const isExpired = !gym.qrTokenExpiry || new Date() > gym.qrTokenExpiry;
    const expiresIn = gym.qrTokenExpiry
      ? Math.max(0, Math.floor((gym.qrTokenExpiry - new Date()) / 1000))
      : 0;

    res.status(200).json(
      ApiResponse.success({
        qrVersion: gym.qrVersion,
        isExpired,
        expiresIn,
        expiresAt: gym.qrTokenExpiry,
        hasActiveToken: !isExpired && gym.qrVersion > 0,
      }, 'QR status fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createGymController,
  getAllGymsController,
  getGymByIdController,
  approveGymController,
  rejectGymController,
  activateGymController,
  deactivateGymController,
  assignAdminController,
  updateGymController,
  deleteGymController,
  generateQRController,
  regenerateQRController,
  getQRStatusController,
};
