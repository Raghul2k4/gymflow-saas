const mongoose = require('mongoose');

const referralSchema = new mongoose.Schema({
  referrerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  referredEmail: {
    type: String,
    required: true,
    lowercase: true,
  },
  referredUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  gymId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Gym',
    required: true,
  },
  referralCode: {
    type: String,
    required: true,
    unique: true,
  },
  status: {
    type: String,
    enum: ['pending', 'signed_up', 'converted', 'rewarded', 'expired'],
    default: 'pending',
  },
  rewardType: {
    type: String,
    enum: ['free_month', 'discount', 'credit'],
    default: 'free_month',
  },
  rewardValue: {
    type: Number,
    default: 1,
  },
  rewardedAt: {
    type: Date,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
}, {
  timestamps: true,
});

referralSchema.index({ referrerId: 1, status: 1 });
referralSchema.index({ referralCode: 1 });
referralSchema.index({ referredEmail: 1 });
referralSchema.index({ gymId: 1, status: 1 });

module.exports = mongoose.model('Referral', referralSchema);
