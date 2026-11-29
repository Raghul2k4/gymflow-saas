const argon2 = require('argon2');
const jwt = require('jsonwebtoken');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const User = require('../user/model');
const RefreshToken = require('./model');
const AppError = require('../../common/utils/AppError');
const config = require('../../config');
const auditService = require('../audit/service');

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MINUTES = 30;

const hashPassword = async (password) => {
  return await argon2.hash(password);
};

const verifyPassword = async (password, hashedPassword) => {
  return await argon2.verify(hashedPassword, password);
};

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      username: user.username,
      role: user.role,
      gymId: user.gymId,
    },
    config.jwtSecret,
    { expiresIn: config.accessTokenExpiry }
  );
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, config.jwtRefreshSecret, {
    expiresIn: config.refreshTokenExpiry,
  });
};

const saveRefreshToken = async (userId, token) => {
  const expiresAt = new Date();
  const expiryMatch = config.refreshTokenExpiry.match(/(\d+)([dhd])/);
  if (expiryMatch) {
    const value = parseInt(expiryMatch[1]);
    const unit = expiryMatch[2];
    if (unit === 'd') expiresAt.setDate(expiresAt.getDate() + value);
    else if (unit === 'h') expiresAt.setHours(expiresAt.getHours() + value);
  }

  await RefreshToken.deleteMany({ userId });

  await RefreshToken.create({
    userId,
    token,
    expiresAt,
  });
};

const checkAccountLock = (user) => {
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    const remainingMinutes = Math.ceil((user.lockedUntil - new Date()) / 60000);
    throw new AppError(
      `Account is locked. Try again in ${remainingMinutes} minutes.`,
      423
    );
  }
};

const handleFailedLogin = async (user, ipAddress, userAgent) => {
  user.failedLoginAttempts += 1;
  user.lastFailedLogin = new Date();

  if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
    user.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION_MINUTES * 60 * 1000);
    await auditService.createLog({
      userId: user._id,
      username: user.username,
      role: user.role,
      gymId: user.gymId,
      action: 'ACCOUNT_LOCKED',
      details: { reason: 'Too many failed login attempts', attempts: user.failedLoginAttempts },
      ipAddress,
      userAgent,
      status: 'FAILURE',
    });
  }

  await user.save();
};

const resetFailedAttempts = async (user) => {
  user.failedLoginAttempts = 0;
  user.lockedUntil = undefined;
  await user.save();
};

const login = async (username, password, ipAddress, userAgent) => {
  const user = await User.findOne({ username }).select('+password +mfaSecret +mfaEnabled +failedLoginAttempts +lockedUntil');

  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated', 403);
  }

  checkAccountLock(user);

  const isPasswordValid = await verifyPassword(password, user.password);

  if (!isPasswordValid) {
    await handleFailedLogin(user, ipAddress, userAgent);
    await auditService.createLog({
      userId: user._id,
      username: user.username,
      role: user.role,
      gymId: user.gymId,
      action: 'LOGIN_FAILED',
      details: { reason: 'Invalid password', attempts: user.failedLoginAttempts },
      ipAddress,
      userAgent,
      status: 'FAILURE',
    });
    throw new AppError('Invalid credentials', 401);
  }

  if (user.mfaEnabled && (user.role === 'admin' || user.role === 'superAdmin')) {
    await resetFailedAttempts(user);
    await auditService.createLog({
      userId: user._id,
      username: user.username,
      role: user.role,
      gymId: user.gymId,
      action: 'LOGIN',
      details: { mfaRequired: true },
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });
    return {
      mfaRequired: true,
      tempToken: jwt.sign(
        { userId: user._id, username: user.username, role: user.role, mfaPending: true },
        config.jwtSecret,
        { expiresIn: '5m' }
      ),
      user: null,
      accessToken: null,
      refreshToken: null,
    };
  }

  await resetFailedAttempts(user);

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user._id);

  await saveRefreshToken(user._id, refreshToken);

  await auditService.createLog({
    userId: user._id,
    username: user.username,
    role: user.role,
    gymId: user.gymId,
    action: 'LOGIN',
    details: { method: 'password' },
    ipAddress,
    userAgent,
    status: 'SUCCESS',
  });

  return {
    mfaRequired: false,
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      username: user.username,
      role: user.role,
      gymId: user.gymId,
      fullName: user.fullName,
      email: user.email,
      mfaEnabled: user.mfaEnabled,
    },
  };
};

const verifyMFA = async (tempToken, totpCode, ipAddress, userAgent) => {
  let decoded;
  try {
    decoded = jwt.verify(tempToken, config.jwtSecret);
  } catch (error) {
    throw new AppError('Invalid or expired session', 401);
  }

  if (!decoded.mfaPending) {
    throw new AppError('Invalid session', 400);
  }

  const user = await User.findById(decoded.userId).select('+mfaSecret +mfaBackupCodes');

  if (!user || !user.mfaEnabled) {
    throw new AppError('MFA not enabled for this user', 400);
  }

  const isValid = speakeasy.totp.verify({
    secret: user.mfaSecret,
    encoding: 'base32',
    token: totpCode,
    window: 1,
  });

  if (!isValid) {
    const backupCodeIndex = user.mfaBackupCodes.indexOf(argon2.hash(totpCode));
    if (backupCodeIndex === -1) {
      await auditService.createLog({
        userId: user._id,
        username: user.username,
        role: user.role,
        gymId: user.gymId,
        action: 'MFA_FAILED',
        ipAddress,
        userAgent,
        status: 'FAILURE',
      });
      throw new AppError('Invalid MFA code', 401);
    }
    user.mfaBackupCodes.splice(backupCodeIndex, 1);
    await user.save();
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user._id);

  await saveRefreshToken(user._id, refreshToken);

  await auditService.createLog({
    userId: user._id,
    username: user.username,
    role: user.role,
    gymId: user.gymId,
    action: 'MFA_VERIFY',
    ipAddress,
    userAgent,
    status: 'SUCCESS',
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      username: user.username,
      role: user.role,
      gymId: user.gymId,
      fullName: user.fullName,
      email: user.email,
      mfaEnabled: user.mfaEnabled,
    },
  };
};

const setupMFA = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  const secret = speakeasy.generateSecret({
    name: `GymSaaS:${user.username}`,
    issuer: 'GymSaaS',
  });

  user.mfaSecret = secret.base32;
  await user.save();

  const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

  return {
    secret: secret.base32,
    qrCode: qrCodeUrl,
  };
};

const enableMFA = async (userId, totpCode) => {
  const user = await User.findById(userId).select('+mfaSecret');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (!user.mfaSecret) {
    throw new AppError('MFA setup not initiated', 400);
  }

  const isValid = speakeasy.totp.verify({
    secret: user.mfaSecret,
    encoding: 'base32',
    token: totpCode,
    window: 1,
  });

  if (!isValid) {
    throw new AppError('Invalid MFA code', 400);
  }

  const backupCodes = Array.from({ length: 10 }, () =>
    Math.random().toString(36).substring(2, 8).toUpperCase()
  );

  user.mfaEnabled = true;
  user.mfaBackupCodes = backupCodes.map(code => argon2.hash(code));
  await user.save();

  await auditService.createLog({
    userId: user._id,
    username: user.username,
    role: user.role,
    gymId: user.gymId,
    action: 'MFA_SETUP',
    status: 'SUCCESS',
  });

  return {
    enabled: true,
    backupCodes,
  };
};

const disableMFA = async (userId, password) => {
  const user = await User.findById(userId).select('+password +mfaSecret');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  const isPasswordValid = await verifyPassword(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid password', 401);
  }

  user.mfaSecret = undefined;
  user.mfaEnabled = false;
  user.mfaBackupCodes = [];
  await user.save();

  await auditService.createLog({
    userId: user._id,
    username: user.username,
    role: user.role,
    gymId: user.gymId,
    action: 'MFA_SETUP',
    details: { action: 'disabled' },
    status: 'SUCCESS',
  });

  return { enabled: false };
};

const refreshToken = async (refreshTokenString) => {
  try {
    const decoded = jwt.verify(refreshTokenString, config.jwtRefreshSecret);

    const storedToken = await RefreshToken.findOne({
      userId: decoded.userId,
      token: refreshTokenString,
    });

    if (!storedToken) {
      throw new AppError('Invalid refresh token', 401);
    }

    if (storedToken.expiresAt < new Date()) {
      await RefreshToken.deleteOne({ _id: storedToken._id });
      throw new AppError('Refresh token expired', 401);
    }

    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      throw new AppError('User not found or inactive', 404);
    }

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user._id);

    await saveRefreshToken(user._id, newRefreshToken);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      throw new AppError('Invalid refresh token', 401);
    }
    throw error;
  }
};

const getMe = async (userId) => {
  const user = await User.findById(userId).populate('gymId', 'name status');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return {
    id: user._id,
    username: user.username,
    role: user.role,
    gymId: user.gymId,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    isActive: user.isActive,
    mfaEnabled: user.mfaEnabled,
  };
};

const logout = async (userId) => {
  await RefreshToken.deleteMany({ userId });
};

module.exports = {
  hashPassword,
  verifyPassword,
  generateAccessToken,
  generateRefreshToken,
  saveRefreshToken,
  login,
  verifyMFA,
  setupMFA,
  enableMFA,
  disableMFA,
  refreshToken,
  getMe,
  logout,
};
