const express = require('express');
const {
  createFeedbackController,
  getGymFeedbackController,
  getFeedbackByIdController,
  getMyFeedbackController,
  respondToFeedbackController,
  updateFeedbackStatusController,
  getNPSStatsController,
  getRatingStatsController,
} = require('./controller');
const { authGuard, roleGuard } = require('../../common/middleware');

const router = express.Router();

router.post('/', authGuard, createFeedbackController);
router.get('/my', authGuard, getMyFeedbackController);
router.get('/stats/nps', authGuard, roleGuard('admin', 'superAdmin'), getNPSStatsController);
router.get('/stats/ratings', authGuard, roleGuard('admin', 'superAdmin'), getRatingStatsController);
router.get('/', authGuard, roleGuard('admin', 'superAdmin'), getGymFeedbackController);
router.get('/:id', authGuard, getFeedbackByIdController);
router.post('/:id/respond', authGuard, roleGuard('admin', 'superAdmin'), respondToFeedbackController);
router.patch('/:id/status', authGuard, roleGuard('admin', 'superAdmin'), updateFeedbackStatusController);

module.exports = router;
