const referralService = require('./service');
const { ApiResponse, AppError } = require('../../common/utils');

const createReferralController = async (req, res, next) => {
  try {
    const { referredEmail } = req.body;

    if (!referredEmail) {
      throw new AppError('Referred email is required', 400);
    }

    const referral = await referralService.createReferral(
      req.user.userId,
      req.user.gymId,
      referredEmail
    );

    res.status(201).json(
      ApiResponse.success(referral, 'Referral sent successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getMyReferralsController = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filters = {};
    if (status) filters.status = status;

    const referrals = await referralService.getReferralsByUser(req.user.userId, filters);

    res.status(200).json(
      ApiResponse.success(referrals, 'Referrals fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getReferralStatsController = async (req, res, next) => {
  try {
    const stats = await referralService.getReferralStats(req.user.userId);

    res.status(200).json(
      ApiResponse.success(stats, 'Referral stats fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const processReferralController = async (req, res, next) => {
  try {
    const { referralCode } = req.body;

    if (!referralCode) {
      throw new AppError('Referral code is required', 400);
    }

    const referral = await referralService.processReferral(referralCode, req.user.userId);

    res.status(200).json(
      ApiResponse.success(referral, 'Referral processed successfully')
    );
  } catch (error) {
    next(error);
  }
};

const rewardReferralController = async (req, res, next) => {
  try {
    const referral = await referralService.rewardReferral(req.params.id);

    res.status(200).json(
      ApiResponse.success(referral, 'Referral rewarded successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getLeaderboardController = async (req, res, next) => {
  try {
    const { limit } = req.query;
    const leaderboard = await referralService.getLeaderboard(
      req.user.gymId,
      parseInt(limit) || 10
    );

    res.status(200).json(
      ApiResponse.success(leaderboard, 'Leaderboard fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReferralController,
  getMyReferralsController,
  getReferralStatsController,
  processReferralController,
  rewardReferralController,
  getLeaderboardController,
};
