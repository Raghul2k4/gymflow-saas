const authService = require('./service');
const { ApiResponse, AppError } = require('../../common/utils');

const getClientInfo = (req) => ({
  ipAddress: req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'],
  userAgent: req.headers['user-agent'] || 'Unknown',
});

const loginController = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      throw new AppError('Username and password are required', 400);
    }

    const { ipAddress, userAgent } = getClientInfo(req);
    const result = await authService.login(username, password, ipAddress, userAgent);

    if (result.mfaRequired) {
      return res.status(200).json(
        ApiResponse.success(
          { mfaRequired: true, tempToken: result.tempToken },
          'MFA verification required',
          200
        )
      );
    }

    res.status(200).json(
      ApiResponse.success(result, 'Login successful', 200)
    );
  } catch (error) {
    next(error);
  }
};

const verifyMFAController = async (req, res, next) => {
  try {
    const { tempToken, totpCode } = req.body;

    if (!tempToken || !totpCode) {
      throw new AppError('Temp token and TOTP code are required', 400);
    }

    const { ipAddress, userAgent } = getClientInfo(req);
    const result = await authService.verifyMFA(tempToken, totpCode, ipAddress, userAgent);

    res.status(200).json(
      ApiResponse.success(result, 'MFA verification successful', 200)
    );
  } catch (error) {
    next(error);
  }
};

const setupMFAController = async (req, res, next) => {
  try {
    const result = await authService.setupMFA(req.user.userId);

    res.status(200).json(
      ApiResponse.success(result, 'MFA setup initiated. Scan the QR code with your authenticator app.')
    );
  } catch (error) {
    next(error);
  }
};

const enableMFAController = async (req, res, next) => {
  try {
    const { totpCode } = req.body;

    if (!totpCode) {
      throw new AppError('TOTP code is required', 400);
    }

    const result = await authService.enableMFA(req.user.userId, totpCode);

    res.status(200).json(
      ApiResponse.success(result, 'MFA enabled successfully. Save your backup codes securely.')
    );
  } catch (error) {
    next(error);
  }
};

const disableMFAController = async (req, res, next) => {
  try {
    const { password } = req.body;

    if (!password) {
      throw new AppError('Password is required', 400);
    }

    const result = await authService.disableMFA(req.user.userId, password);

    res.status(200).json(
      ApiResponse.success(result, 'MFA disabled successfully')
    );
  } catch (error) {
    next(error);
  }
};

const refreshController = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new AppError('Refresh token is required', 400);
    }

    const tokens = await authService.refreshToken(refreshToken);

    res.status(200).json(
      ApiResponse.success(tokens, 'Token refreshed successfully', 200)
    );
  } catch (error) {
    next(error);
  }
};

const meController = async (req, res, next) => {
  try {
    const user = await authService.getMe(req.user.userId);

    res.status(200).json(
      ApiResponse.success(user, 'User fetched successfully', 200)
    );
  } catch (error) {
    next(error);
  }
};

const logoutController = async (req, res, next) => {
  try {
    await authService.logout(req.user.userId);

    res.status(200).json(
      ApiResponse.success(null, 'Logout successful', 200)
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  loginController,
  verifyMFAController,
  setupMFAController,
  enableMFAController,
  disableMFAController,
  refreshController,
  meController,
  logoutController,
};
