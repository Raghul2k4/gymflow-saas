const gamificationService = require('./service');
const { ApiResponse, AppError } = require('../../common/utils');

const getStreakController = async (req, res, next) => {
  try {
    const streak = await gamificationService.getStreak(req.user.userId, req.user.gymId);

    res.status(200).json(
      ApiResponse.success(streak, 'Streak fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const createBadgeController = async (req, res, next) => {
  try {
    const { name, description, icon, type, criteria } = req.body;

    if (!name || !description || !type || !criteria) {
      throw new AppError('Name, description, type, and criteria are required', 400);
    }

    const badge = await gamificationService.createBadge({
      name,
      description,
      icon,
      type,
      criteria,
    });

    res.status(201).json(
      ApiResponse.success(badge, 'Badge created successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getBadgesController = async (req, res, next) => {
  try {
    const { type } = req.query;
    const filters = {};
    if (type) filters.type = type;

    const badges = await gamificationService.getBadges(filters);

    res.status(200).json(
      ApiResponse.success(badges, 'Badges fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getUserBadgesController = async (req, res, next) => {
  try {
    const badges = await gamificationService.getUserBadges(req.user.userId);

    res.status(200).json(
      ApiResponse.success(badges, 'User badges fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getLeaderboardController = async (req, res, next) => {
  try {
    const { type, limit } = req.query;

    const leaderboard = await gamificationService.getLeaderboard(
      req.user.gymId,
      type || 'streak',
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
  getStreakController,
  createBadgeController,
  getBadgesController,
  getUserBadgesController,
  getLeaderboardController,
};
