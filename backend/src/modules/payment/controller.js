const paymentService = require('./service');
const { ApiResponse, AppError } = require('../../common/utils');
const auditService = require('../audit/service');

const getClientInfo = (req) => ({
  ipAddress: req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'],
  userAgent: req.headers['user-agent'] || 'Unknown',
});

const createOrderController = async (req, res, next) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      throw new AppError('Invalid amount', 400);
    }

    const order = await paymentService.createOrder(
      req.user.userId,
      req.user.gymId,
      amount
    );

    const { ipAddress, userAgent } = getClientInfo(req);
    await auditService.createLog({
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
      gymId: req.user.gymId,
      action: 'PAYMENT',
      details: { method: 'RAZORPAY', amount, orderId: order.orderId, stage: 'order_created' },
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.status(200).json(
      ApiResponse.success(order, 'Order created successfully')
    );
  } catch (error) {
    next(error);
  }
};

const verifyPaymentController = async (req, res, next) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      throw new AppError('Payment details are required', 400);
    }

    const payment = await paymentService.verifyPayment(
      req.user.userId,
      req.user.gymId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );

    const { ipAddress, userAgent } = getClientInfo(req);
    await auditService.createLog({
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
      gymId: req.user.gymId,
      action: 'PAYMENT',
      resource: 'Payment',
      resourceId: payment._id,
      details: { method: 'RAZORPAY', amount: payment.amount, stage: 'verified' },
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.status(200).json(
      ApiResponse.success(payment, 'Payment verified successfully')
    );
  } catch (error) {
    const { ipAddress, userAgent } = getClientInfo(req);
    await auditService.createLog({
      userId: req.user.userId,
      username: req.user.username,
      role: req.user.role,
      gymId: req.user.gymId,
      action: 'PAYMENT_FAILED',
      details: { method: 'RAZORPAY', error: error.message },
      ipAddress,
      userAgent,
      status: 'FAILURE',
    });
    next(error);
  }
};

const createCashPaymentController = async (req, res, next) => {
  try {
    const { amount, subscriptionId, notes } = req.body;

    if (!amount || amount <= 0) {
      throw new AppError('Invalid amount', 400);
    }

    const { ipAddress, userAgent } = getClientInfo(req);
    const payment = await paymentService.createCashPayment(
      req.body.userId,
      req.user.gymId,
      amount,
      subscriptionId,
      notes,
      req.user.userId,
      ipAddress,
      userAgent
    );

    res.status(201).json(
      ApiResponse.success(payment, 'Cash payment recorded successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getMyPaymentsController = async (req, res, next) => {
  try {
    const { page, limit } = req.query;

    const pagination = { page, limit };

    const result = await paymentService.getPaymentsByUser(
      req.user.userId,
      pagination
    );

    res.status(200).json(
      ApiResponse.success(result, 'Payments fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getAllPaymentsController = async (req, res, next) => {
  try {
    const { page, limit, status, paymentMethod } = req.query;

    const filters = {};
    if (status) filters.status = status;
    if (paymentMethod) filters.paymentMethod = paymentMethod;

    const pagination = { page, limit };

    const result = await paymentService.getPaymentsByGym(
      req.user.gymId,
      filters,
      pagination
    );

    res.status(200).json(
      ApiResponse.success(result, 'Payments fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getPaymentByIdController = async (req, res, next) => {
  try {
    const payment = await paymentService.getPaymentById(
      req.params.id,
      req.user.gymId
    );

    res.status(200).json(
      ApiResponse.success(payment, 'Payment fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const webhookController = async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.body;

    if (!signature) {
      throw new AppError('Webhook signature is required', 400);
    }

    const result = await paymentService.handleWebhook(req.body, signature, rawBody);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrderController,
  verifyPaymentController,
  createCashPaymentController,
  getMyPaymentsController,
  getAllPaymentsController,
  getPaymentByIdController,
  webhookController,
};
