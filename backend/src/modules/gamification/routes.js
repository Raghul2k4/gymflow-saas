const express = require('express');
const {
  getStreakController,
  createBadgeController,
  getBadgesController,
  getUserBadgesController,
  getLeaderboardController,
} = require('./controller');
const { authGuard, roleGuard } = require('../../common/middleware');

const router = express.Router();

router.get('/streak', authGuard, getStreakController);
router.get('/badges', authGuard, getBadgesController);
router.get('/my-badges', authGuard, getUserBadgesController);
router.post('/badges', authGuard, roleGuard('admin', 'superAdmin'), createBadgeController);
router.get('/leaderboard', authGuard, getLeaderboardController);

module.exports = router;
