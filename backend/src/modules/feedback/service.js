const Feedback = require('./model');
const mongoose = require('mongoose');
const AppError = require('../../common/utils/AppError');

const createFeedback = async (userId, gymId, data) => {
  const feedback = await Feedback.create({
    userId,
    gymId,
    type: data.type || 'general',
    category: data.category || 'other',
    rating: data.rating,
    subject: data.subject,
    message: data.message,
    isAnonymous: data.isAnonymous || false,
    npsScore: data.npsScore,
  });

  return feedback;
};

const getFeedbackByGym = async (gymId, filters = {}, pagination = {}) => {
  const { page = 1, limit = 20 } = pagination;
  const skip = (page - 1) * limit;

  const query = { gymId };

  if (filters.type) query.type = filters.type;
  if (filters.status) query.status = filters.status;
  if (filters.category) query.category = filters.category;
  if (filters.rating) query.rating = filters.rating;

  const [feedback, total] = await Promise.all([
    Feedback.find(query)
      .populate('userId', 'username fullName')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip),
    Feedback.countDocuments(query),
  ]);

  return {
    data: feedback,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const getFeedbackById = async (feedbackId, gymId) => {
  const feedback = await Feedback.findOne({ _id: feedbackId, gymId })
    .populate('userId', 'username fullName')
    .populate('adminResponse.respondedBy', 'fullName');

  if (!feedback) {
    throw new AppError('Feedback not found', 404);
  }

  return feedback;
};

const getUserFeedback = async (userId, pagination = {}) => {
  const { page = 1, limit = 20 } = pagination;
  const skip = (page - 1) * limit;

  const [feedback, total] = await Promise.all([
    Feedback.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip),
    Feedback.countDocuments({ userId }),
  ]);

  return {
    data: feedback,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const respondToFeedback = async (feedbackId, gymId, adminId, responseMessage) => {
  const feedback = await Feedback.findOne({ _id: feedbackId, gymId });

  if (!feedback) {
    throw new AppError('Feedback not found', 404);
  }

  feedback.status = 'resolved';
  feedback.adminResponse = {
    message: responseMessage,
    respondedBy: adminId,
    respondedAt: new Date(),
  };

  await feedback.save();

  return feedback;
};

const updateFeedbackStatus = async (feedbackId, gymId, status) => {
  const feedback = await Feedback.findOne({ _id: feedbackId, gymId });

  if (!feedback) {
    throw new AppError('Feedback not found', 404);
  }

  feedback.status = status;
  await feedback.save();

  return feedback;
};

const getNPSStats = async (gymId) => {
  const stats = await Feedback.aggregate([
    { $match: { gymId: new mongoose.Types.ObjectId(gymId), npsScore: { $exists: true } } },
    {
      $group: {
        _id: null,
        avgScore: { $avg: '$npsScore' },
        totalResponses: { $sum: 1 },
        promoters: {
          $sum: { $cond: [{ $gte: ['$npsScore', 9] }, 1, 0] },
        },
        passives: {
          $sum: { $cond: [{ $and: [{ $gte: ['$npsScore', 7] }, { $lt: ['$npsScore', 9] }] }, 1, 0] },
        },
        detractors: {
          $sum: { $cond: [{ $lt: ['$npsScore', 7] }, 1, 0] },
        },
      },
    },
  ]);

  if (stats.length === 0) {
    return {
      avgScore: 0,
      totalResponses: 0,
      npsScore: 0,
      promoters: 0,
      passives: 0,
      detractors: 0,
    };
  }

  const { avgScore, totalResponses, promoters, passives, detractors } = stats[0];
  const npsScore = Math.round(((promoters - detractors) / totalResponses) * 100);

  return {
    avgScore: Math.round(avgScore * 10) / 10,
    totalResponses,
    npsScore,
    promoters,
    passives,
    detractors,
  };
};

const getRatingStats = async (gymId) => {
  const stats = await Feedback.aggregate([
    { $match: { gymId: new mongoose.Types.ObjectId(gymId), rating: { $exists: true } } },
    {
      $group: {
        _id: '$rating',
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let totalRatings = 0;
  let sumRatings = 0;

  stats.forEach((item) => {
    ratingDistribution[item._id] = item.count;
    totalRatings += item.count;
    sumRatings += item._id * item.count;
  });

  return {
    distribution: ratingDistribution,
    totalRatings,
    avgRating: totalRatings > 0 ? Math.round((sumRatings / totalRatings) * 10) / 10 : 0,
  };
};

module.exports = {
  createFeedback,
  getFeedbackByGym,
  getFeedbackById,
  getUserFeedback,
  respondToFeedback,
  updateFeedbackStatus,
  getNPSStats,
  getRatingStats,
};
