const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['superAdmin', 'admin', 'customer'],
    required: true,
  },
  gymId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Gym',
  },
  fullName: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    lowercase: true,
  },
  phone: {
    type: String,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  mfaSecret: {
    type: String,
    select: false,
  },
  mfaEnabled: {
    type: Boolean,
    default: false,
  },
  mfaBackupCodes: [{
    type: String,
    select: false,
  }],
  failedLoginAttempts: {
    type: Number,
    default: 0,
  },
  lockedUntil: {
    type: Date,
  },
  lastFailedLogin: {
    type: Date,
  },
}, {
  timestamps: true,
});

userSchema.index({ username: 1 }, { unique: true });
userSchema.index({ gymId: 1, role: 1 });

userSchema.virtual('isLocked').get(function () {
  return this.lockedUntil && this.lockedUntil > new Date();
});

userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('User', userSchema);
