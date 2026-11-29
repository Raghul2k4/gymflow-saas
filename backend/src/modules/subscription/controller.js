const subscriptionService = require('./service');
const { ApiResponse, AppError } = require('../../common/utils');

const createPlanController = async (req, res, next) => {
  try {
    const { name, price, duration, durationUnit } = req.body;

    if (!name || !price || !duration || !durationUnit) {
      throw new AppError('Name, price, duration and durationUnit are required', 400);
    }

    if (!['days', 'weeks', 'months'].includes(durationUnit)) {
      throw new AppError('Duration unit must be days, weeks, or months', 400);
    }

    const plan = await subscriptionService.createPlan(
      { name, price, duration, durationUnit },
      req.user.gymId
    );

    res.status(201).json(
      ApiResponse.success(plan, 'Plan created successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getAllPlansController = async (req, res, next) => {
  try {
    const plans = await subscriptionService.getAllPlans(req.user.gymId);

    res.status(200).json(
      ApiResponse.success(plans, 'Plans fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getPlanByIdController = async (req, res, next) => {
  try {
    const plan = await subscriptionService.getPlanById(req.params.id, req.user.gymId);

    res.status(200).json(
      ApiResponse.success(plan, 'Plan fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const updatePlanController = async (req, res, next) => {
  try {
    const { name, price, duration, durationUnit, isActive } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (price) updateData.price = price;
    if (duration) updateData.duration = duration;
    if (durationUnit) updateData.durationUnit = durationUnit;
    if (isActive !== undefined) updateData.isActive = isActive;

    const plan = await subscriptionService.updatePlan(req.params.id, req.user.gymId, updateData);

    res.status(200).json(
      ApiResponse.success(plan, 'Plan updated successfully')
    );
  } catch (error) {
    next(error);
  }
};

const deletePlanController = async (req, res, next) => {
  try {
    await subscriptionService.deletePlan(req.params.id, req.user.gymId);

    res.status(200).json(
      ApiResponse.success(null, 'Plan deleted successfully')
    );
  } catch (error) {
    next(error);
  }
};

const createSubscriptionController = async (req, res, next) => {
  try {
    const { userId, planId, startDate } = req.body;

    if (!userId || !planId) {
      throw new AppError('userId and planId are required', 400);
    }

    const subscription = await subscriptionService.createSubscription({
      userId,
      planId,
      gymId: req.user.gymId,
      startDate,
    });

    res.status(201).json(
      ApiResponse.success(subscription, 'Subscription created successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getMySubscriptionController = async (req, res, next) => {
  try {
    const subscription = await subscriptionService.getSubscriptionByUserId(req.user.userId);

    if (!subscription) {
      return res.status(200).json(
        ApiResponse.success(null, 'No active subscription found')
      );
    }

    res.status(200).json(
      ApiResponse.success(subscription, 'Subscription fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getAllSubscriptionsController = async (req, res, next) => {
  try {
    const { page, limit, status } = req.query;

    const filters = {};
    if (status) filters.status = status;

    const pagination = { page, limit };

    const result = await subscriptionService.getAllSubscriptions(
      req.user.gymId,
      filters,
      pagination
    );

    res.status(200).json(
      ApiResponse.success(result, 'Subscriptions fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const cancelSubscriptionController = async (req, res, next) => {
  try {
    const subscription = await subscriptionService.cancelSubscription(
      req.params.id,
      req.user.gymId
    );

    res.status(200).json(
      ApiResponse.success(subscription, 'Subscription cancelled successfully')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPlanController,
  getAllPlansController,
  getPlanByIdController,
  updatePlanController,
  deletePlanController,
  createSubscriptionController,
  getMySubscriptionController,
  getAllSubscriptionsController,
  cancelSubscriptionController,
};
