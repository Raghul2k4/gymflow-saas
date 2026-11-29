const express = require('express');
const {
  createReferralController,
  getMyReferralsController,
  getReferralStatsController,
  processReferralController,
  rewardReferralController,
  getLeaderboardController,
} = require('./controller');
const { authGuard, roleGuard } = require('../../common/middleware');

const router = express.Router();

router.post('/', authGuard, createReferralController);
router.get('/my', authGuard, getMyReferralsController);
router.get('/stats', authGuard, getReferralStatsController);
router.post('/process', authGuard, processReferralController);
router.post('/:id/reward', authGuard, roleGuard('admin', 'superAdmin'), rewardReferralController);
router.get('/leaderboard', authGuard, getLeaderboardController);

module.exports = router;
