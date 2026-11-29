const { Plan, Subscription } = require('./model');
const AppError = require('../../common/utils/AppError');

const createPlan = async (planData, gymId) => {
  const existingPlan = await Plan.findOne({ gymId, name: planData.name });
  if (existingPlan) {
    throw new AppError('Plan with this name already exists for your gym', 400);
  }

  const plan = await Plan.create({
    ...planData,
    gymId,
  });

  return plan;
};

const getAllPlans = async (gymId) => {
  return await Plan.find({ gymId, isActive: true }).sort({ createdAt: -1 });
};

const getPlanById = async (planId, gymId) => {
  const plan = await Plan.findOne({ _id: planId, gymId });

  if (!plan) {
    throw new AppError('Plan not found', 404);
  }

  return plan;
};

const updatePlan = async (planId, gymId, updateData) => {
  const plan = await Plan.findOne({ _id: planId, gymId });

  if (!plan) {
    throw new AppError('Plan not found', 404);
  }

  Object.assign(plan, updateData);
  await plan.save();

  return plan;
};

const deletePlan = async (planId, gymId) => {
  const plan = await Plan.findOne({ _id: planId, gymId });

  if (!plan) {
    throw new AppError('Plan not found', 404);
  }

  plan.isActive = false;
  await plan.save();

  return plan;
};

const createSubscription = async (subscriptionData) => {
  const existingSubscription = await Subscription.findOne({
    userId: subscriptionData.userId,
    status: 'ACTIVE',
  });

  if (existingSubscription) {
    throw new AppError('User already has an active subscription', 400);
  }

  const plan = await Plan.findById(subscriptionData.planId);
  if (!plan) {
    throw new AppError('Plan not found', 404);
  }

  const startDate = new Date(subscriptionData.startDate || Date.now());
  const endDate = new Date(startDate);

  if (plan.durationUnit === 'days') {
    endDate.setDate(endDate.getDate() + plan.duration);
  } else if (plan.durationUnit === 'weeks') {
    endDate.setDate(endDate.getDate() + plan.duration * 7);
  } else if (plan.durationUnit === 'months') {
    endDate.setMonth(endDate.getMonth() + plan.duration);
  }

  const subscription = await Subscription.create({
    userId: subscriptionData.userId,
    gymId: subscriptionData.gymId,
    planId: subscriptionData.planId,
    startDate,
    endDate,
    status: 'ACTIVE',
  });

  return subscription.populate('planId');
};

const getSubscriptionByUserId = async (userId) => {
  return await Subscription.findOne({ userId, status: 'ACTIVE' })
    .populate('planId')
    .populate('userId', 'username fullName');
};

const getAllSubscriptions = async (gymId, filters = {}, pagination = {}) => {
  const { page = 1, limit = 10 } = pagination;
  const skip = (page - 1) * limit;

  const query = { gymId };
  if (filters.status) query.status = filters.status;

  const [subscriptions, total] = await Promise.all([
    Subscription.find(query)
      .populate('userId', 'username fullName')
      .populate('planId')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip),
    Subscription.countDocuments(query),
  ]);

  return {
    data: subscriptions,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const cancelSubscription = async (subscriptionId, gymId) => {
  const subscription = await Subscription.findOne({ _id: subscriptionId, gymId });

  if (!subscription) {
    throw new AppError('Subscription not found', 404);
  }

  subscription.status = 'CANCELLED';
  await subscription.save();

  return subscription;
};

const checkActiveSubscription = async (userId) => {
  const subscription = await Subscription.findOne({
    userId,
    status: 'ACTIVE',
    endDate: { $gte: new Date() },
  }).populate('planId');

  if (!subscription) {
    return null;
  }

  if (subscription.endDate < new Date()) {
    subscription.status = 'EXPIRED';
    await subscription.save();
    return null;
  }

  return subscription;
};

module.exports = {
  createPlan,
  getAllPlans,
  getPlanById,
  updatePlan,
  deletePlan,
  createSubscription,
  getSubscriptionByUserId,
  getAllSubscriptions,
  cancelSubscription,
  checkActiveSubscription,
};
