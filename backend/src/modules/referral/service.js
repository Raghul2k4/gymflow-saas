const Referral = require('./model');
const User = require('../user/model');
const AppError = require('../../common/utils/AppError');
const mongoose = require('mongoose');

const generateReferralCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase() +
         Math.random().toString(36).substring(2, 8).toUpperCase();
};

const createReferral = async (referrerId, gymId, referredEmail) => {
  const existingReferral = await Referral.findOne({
    referrerId,
    referredEmail,
    status: { $in: ['pending', 'signed_up', 'converted'] },
  });

  if (existingReferral) {
    throw new AppError('Referral already sent to this email', 400);
  }

  const referredUser = await User.findOne({ email: referredEmail, role: 'customer' });
  if (referredUser) {
    throw new AppError('This user is already a member', 400);
  }

  const referralCode = generateReferralCode();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);

  const referral = await Referral.create({
    referrerId,
    referredEmail,
    gymId,
    referralCode,
    expiresAt,
  });

  return referral;
};

const getReferralsByUser = async (userId, filters = {}) => {
  const query = { referrerId: userId };
  if (filters.status) query.status = filters.status;

  const referrals = await Referral.find(query).sort({ createdAt: -1 });
  return referrals;
};

const getReferralStats = async (userId) => {
  const stats = await Referral.aggregate([
    { $match: { referrerId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const result = {
    total: 0,
    pending: 0,
    signed_up: 0,
    converted: 0,
    rewarded: 0,
    expired: 0,
  };

  stats.forEach((item) => {
    result[item._id] = item.count;
    result.total += item.count;
  });

  return result;
};

const processReferral = async (referralCode, newUserId) => {
  const referral = await Referral.findOne({ referralCode });

  if (!referral) {
    throw new AppError('Invalid referral code', 404);
  }

  if (referral.status !== 'pending') {
    throw new AppError('Referral already processed', 400);
  }

  if (referral.expiresAt < new Date()) {
    referral.status = 'expired';
    await referral.save();
    throw new AppError('Referral has expired', 400);
  }

  referral.referredUserId = newUserId;
  referral.status = 'signed_up';
  await referral.save();

  return referral;
};

const rewardReferral = async (referralId) => {
  const referral = await Referral.findById(referralId);

  if (!referral) {
    throw new AppError('Referral not found', 404);
  }

  if (referral.status !== 'signed_up') {
    throw new AppError('Referral not eligible for reward', 400);
  }

  referral.status = 'rewarded';
  referral.rewardedAt = new Date();
  await referral.save();

  return referral;
};

const getLeaderboard = async (gymId, limit = 10) => {
  const leaderboard = await Referral.aggregate([
    { $match: { gymId: new mongoose.Types.ObjectId(gymId), status: { $in: ['converted', 'rewarded'] } } },
    {
      $group: {
        _id: '$referrerId',
        successfulReferrals: { $sum: 1 },
      },
    },
    { $sort: { successfulReferrals: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    {
      $project: {
        userId: '$_id',
        fullName: '$user.fullName',
        username: '$user.username',
        successfulReferrals: 1,
      },
    },
  ]);

  return leaderboard;
};

module.exports = {
  createReferral,
  getReferralsByUser,
  getReferralStats,
  processReferral,
  rewardReferral,
  getLeaderboard,
};
