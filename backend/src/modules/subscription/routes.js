const express = require('express');
const {
  createPlanController,
  getAllPlansController,
  getPlanByIdController,
  updatePlanController,
  deletePlanController,
  createSubscriptionController,
  getMySubscriptionController,
  getAllSubscriptionsController,
  cancelSubscriptionController,
} = require('./controller');
const { authGuard, roleGuard } = require('../../common/middleware');

const router = express.Router();

router.post('/plans', authGuard, roleGuard('admin'), createPlanController);
router.get('/plans', authGuard, getAllPlansController);
router.get('/plans/:id', authGuard, getPlanByIdController);
router.put('/plans/:id', authGuard, roleGuard('admin'), updatePlanController);
router.delete('/plans/:id', authGuard, roleGuard('admin'), deletePlanController);

router.post('/', authGuard, roleGuard('admin'), createSubscriptionController);
router.get('/my-subscription', authGuard, getMySubscriptionController);
router.get('/', authGuard, roleGuard('admin'), getAllSubscriptionsController);
router.post('/:id/cancel', authGuard, roleGuard('admin'), cancelSubscriptionController);

module.exports = router;
