const mongoose = require('mongoose');

const gymSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  address: {
    type: String,
    required: true,
  },
  contactEmail: {
    type: String,
    required: true,
    lowercase: true,
  },
  contactPhone: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['PENDING', 'ACTIVE', 'INACTIVE', 'REJECTED'],
    default: 'PENDING',
  },
  perMemberPricing: {
    type: Number,
    required: true,
    default: 0,
  },
  graceExpiry: {
    type: Date,
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  qrVersion: {
    type: Number,
    default: 0,
  },
  qrToken: {
    type: String,
  },
  qrTokenExpiry: {
    type: Date,
  },
  qrTokenSequence: {
    type: Number,
    default: 0,
  },
  unpaidSince: {
    type: Date,
  },
}, {
  timestamps: true,
});

gymSchema.index({ name: 1 });
gymSchema.index({ status: 1 });

gymSchema.virtual('isQRExpired').get(function () {
  if (!this.qrTokenExpiry) return true;
  return new Date() > this.qrTokenExpiry;
});

gymSchema.set('toJSON', { virtuals: true });
gymSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Gym', gymSchema);
