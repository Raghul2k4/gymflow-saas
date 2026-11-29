const express = require('express');
const {
  createOrderController,
  verifyPaymentController,
  createCashPaymentController,
  getMyPaymentsController,
  getAllPaymentsController,
  getPaymentByIdController,
  webhookController,
} = require('./controller');
const { authGuard, roleGuard } = require('../../common/middleware');

const router = express.Router();

router.post('/order', authGuard, createOrderController);
router.post('/verify', authGuard, verifyPaymentController);
router.post('/cash', authGuard, createCashPaymentController);
router.get('/my-payments', authGuard, getMyPaymentsController);
router.get('/', authGuard, roleGuard('admin'), getAllPaymentsController);
router.get('/:id', authGuard, roleGuard('admin'), getPaymentByIdController);

router.post('/webhook', express.raw({ type: 'application/json' }), webhookController);

module.exports = router;
