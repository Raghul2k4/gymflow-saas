const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
  gymId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Gym',
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
  },
  duration: {
    type: Number,
    required: true,
  },
  durationUnit: {
    type: String,
    enum: ['days', 'weeks', 'months'],
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

planSchema.index({ gymId: 1, isActive: 1 });

const subscriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  gymId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Gym',
    required: true,
  },
  planId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Plan',
    required: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'EXPIRED', 'PAUSED', 'CANCELLED'],
    default: 'ACTIVE',
  },
}, {
  timestamps: true,
});

subscriptionSchema.index({ userId: 1, status: 1 });
subscriptionSchema.index({ gymId: 1, status: 1 });

const Plan = mongoose.model('Plan', planSchema);
const Subscription = mongoose.model('Subscription', subscriptionSchema);

module.exports = {
  Plan,
  Subscription,
};
