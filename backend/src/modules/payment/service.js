const Payment = require('./model');
const { Subscription } = require('../subscription/model');
const AppError = require('../../common/utils/AppError');
const config = require('../../config');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const auditService = require('../audit/service');

const razorpay = new Razorpay({
  key_id: config.razorpayKeyId,
  key_secret: config.razorpayKeySecret,
});

const createOrder = async (userId, gymId, amount) => {
  const options = {
    amount: amount * 100,
    currency: 'INR',
    receipt: `order_${userId}_${Date.now()}`,
  };

  const order = await razorpay.orders.create(options);

  const payment = await Payment.create({
    userId,
    gymId,
    amount,
    paymentMethod: 'RAZORPAY',
    status: 'PENDING',
    razorpayOrderId: order.id,
  });

  return {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    paymentId: payment._id,
  };
};

const verifyPayment = async (userId, gymId, razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  const sign = razorpayOrderId + '|' + razorpayPaymentId;
  const expectedSign = crypto
    .createHmac('sha256', config.razorpayKeySecret)
    .update(sign.toString())
    .digest('hex');

  if (razorpaySignature !== expectedSign) {
    throw new AppError('Invalid payment signature', 400);
  }

  const payment = await Payment.findOne({
    razorpayOrderId,
    userId,
    gymId,
  });

  if (!payment) {
    throw new AppError('Payment record not found', 404);
  }

  if (payment.status === 'COMPLETED') {
    throw new AppError('Payment already processed', 400);
  }

  payment.status = 'COMPLETED';
  payment.razorpayPaymentId = razorpayPaymentId;
  payment.razorpaySignature = razorpaySignature;
  await payment.save();

  return payment;
};

const createCashPayment = async (userId, gymId, amount, subscriptionId, notes, adminId, ipAddress, userAgent) => {
  const payment = await Payment.create({
    userId,
    gymId,
    amount,
    paymentMethod: 'CASH',
    status: 'COMPLETED',
    subscriptionId,
    notes,
  });

  await auditService.createLog({
    userId: adminId,
    action: 'PAYMENT',
    resource: 'Payment',
    resourceId: payment._id,
    details: { method: 'CASH', amount, forUser: userId },
    ipAddress,
    userAgent,
    status: 'SUCCESS',
  });

  return payment;
};

const getPaymentsByUser = async (userId, pagination = {}) => {
  const { page = 1, limit = 10 } = pagination;
  const skip = (page - 1) * limit;

  const [payments, total] = await Promise.all([
    Payment.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip),
    Payment.countDocuments({ userId }),
  ]);

  return {
    data: payments,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const getPaymentsByGym = async (gymId, filters = {}, pagination = {}) => {
  const { page = 1, limit = 20 } = pagination;
  const skip = (page - 1) * limit;

  const query = { gymId };
  if (filters.status) query.status = filters.status;
  if (filters.paymentMethod) query.paymentMethod = filters.paymentMethod;

  const [payments, total] = await Promise.all([
    Payment.find(query)
      .populate('userId', 'username fullName')
      .populate('subscriptionId')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip),
    Payment.countDocuments(query),
  ]);

  return {
    data: payments,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const getPaymentById = async (paymentId, gymId) => {
  const payment = await Payment.findOne({ _id: paymentId, gymId })
    .populate('userId', 'username fullName email');

  if (!payment) {
    throw new AppError('Payment not found', 404);
  }

  return payment;
};

const handleWebhook = async (event, signature, rawBody) => {
  const expectedSignature = crypto
    .createHmac('sha256', config.razorpayKeySecret)
    .update(rawBody)
    .digest('hex');

  if (expectedSignature !== signature) {
    throw new AppError('Invalid webhook signature', 400);
  }

  const eventId = event.event + '_' + (event.payload?.payment?.entity?.id || Date.now());

  if (event.event === 'payment.captured') {
    const payment = event.payload.payment.entity;
    const orderId = payment.order_id;

    const dbPayment = await Payment.findOne({ razorpayOrderId: orderId });

    if (dbPayment && dbPayment.status === 'PENDING') {
      dbPayment.status = 'COMPLETED';
      dbPayment.razorpayPaymentId = payment.id;
      await dbPayment.save();

      if (dbPayment.subscriptionId) {
        await Subscription.findByIdAndUpdate(dbPayment.subscriptionId, {
          status: 'ACTIVE',
        });
      }

      await auditService.createLog({
        userId: dbPayment.userId,
        gymId: dbPayment.gymId,
        action: 'PAYMENT',
        resource: 'Payment',
        resourceId: dbPayment._id,
        details: { method: 'RAZORPAY', amount: dbPayment.amount, webhookEventId: eventId },
        status: 'SUCCESS',
      });
    }
  }

  if (event.event === 'payment.failed') {
    const payment = event.payload.payment.entity;
    const orderId = payment.order_id;

    const dbPayment = await Payment.findOne({ razorpayOrderId: orderId });

    if (dbPayment && dbPayment.status === 'PENDING') {
      dbPayment.status = 'FAILED';
      await dbPayment.save();

      await auditService.createLog({
        userId: dbPayment.userId,
        gymId: dbPayment.gymId,
        action: 'PAYMENT_FAILED',
        resource: 'Payment',
        resourceId: dbPayment._id,
        details: {
          method: 'RAZORPAY',
          amount: dbPayment.amount,
          error: payment.error_description,
          webhookEventId: eventId,
        },
        status: 'FAILURE',
      });
    }
  }

  return { success: true, eventId };
};

module.exports = {
  createOrder,
  verifyPayment,
  createCashPayment,
  getPaymentsByUser,
  getPaymentsByGym,
  getPaymentById,
  handleWebhook,
};
