const feedbackService = require('./service');
const { ApiResponse, AppError } = require('../../common/utils');

const createFeedbackController = async (req, res, next) => {
  try {
    const { type, category, rating, subject, message, isAnonymous, npsScore } = req.body;

    if (!subject || !message) {
      throw new AppError('Subject and message are required', 400);
    }

    const feedback = await feedbackService.createFeedback(
      req.user.userId,
      req.user.gymId,
      { type, category, rating, subject, message, isAnonymous, npsScore }
    );

    res.status(201).json(
      ApiResponse.success(feedback, 'Feedback submitted successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getGymFeedbackController = async (req, res, next) => {
  try {
    const { page, limit, type, status, category, rating } = req.query;

    const filters = {};
    if (type) filters.type = type;
    if (status) filters.status = status;
    if (category) filters.category = category;
    if (rating) filters.rating = parseInt(rating);

    const pagination = { page, limit };

    const result = await feedbackService.getFeedbackByGym(req.user.gymId, filters, pagination);

    res.status(200).json(
      ApiResponse.success(result, 'Feedback fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getFeedbackByIdController = async (req, res, next) => {
  try {
    const feedback = await feedbackService.getFeedbackById(req.params.id, req.user.gymId);

    res.status(200).json(
      ApiResponse.success(feedback, 'Feedback fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getMyFeedbackController = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const pagination = { page, limit };

    const result = await feedbackService.getUserFeedback(req.user.userId, pagination);

    res.status(200).json(
      ApiResponse.success(result, 'Your feedback fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const respondToFeedbackController = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message) {
      throw new AppError('Response message is required', 400);
    }

    const feedback = await feedbackService.respondToFeedback(
      req.params.id,
      req.user.gymId,
      req.user.userId,
      message
    );

    res.status(200).json(
      ApiResponse.success(feedback, 'Response submitted successfully')
    );
  } catch (error) {
    next(error);
  }
};

const updateFeedbackStatusController = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !['pending', 'in_progress', 'resolved', 'closed'].includes(status)) {
      throw new AppError('Valid status is required', 400);
    }

    const feedback = await feedbackService.updateFeedbackStatus(req.params.id, req.user.gymId, status);

    res.status(200).json(
      ApiResponse.success(feedback, 'Feedback status updated successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getNPSStatsController = async (req, res, next) => {
  try {
    const stats = await feedbackService.getNPSStats(req.user.gymId);

    res.status(200).json(
      ApiResponse.success(stats, 'NPS stats fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getRatingStatsController = async (req, res, next) => {
  try {
    const stats = await feedbackService.getRatingStats(req.user.gymId);

    res.status(200).json(
      ApiResponse.success(stats, 'Rating stats fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createFeedbackController,
  getGymFeedbackController,
  getFeedbackByIdController,
  getMyFeedbackController,
  respondToFeedbackController,
  updateFeedbackStatusController,
  getNPSStatsController,
  getRatingStatsController,
};
