const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  username: {
    type: String,
  },
  role: {
    type: String,
    enum: ['superAdmin', 'admin', 'customer'],
  },
  gymId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Gym',
  },
  action: {
    type: String,
    required: true,
    enum: [
      'LOGIN',
      'LOGIN_FAILED',
      'LOGOUT',
      'MFA_SETUP',
      'MFA_VERIFY',
      'MFA_FAILED',
      'ACCOUNT_LOCKED',
      'ACCOUNT_UNLOCKED',
      'PAYMENT',
      'PAYMENT_FAILED',
      'QR_GENERATE',
      'QR_REGENERATE',
      'CHECK_IN',
      'USER_CREATE',
      'USER_UPDATE',
      'USER_DELETE',
      'USER_DEACTIVATE',
      'GYM_CREATE',
      'GYM_APPROVE',
      'GYM_REJECT',
      'GYM_ACTIVATE',
      'GYM_DEACTIVATE',
      'SUBSCRIPTION_CREATE',
      'SUBSCRIPTION_CANCEL',
      'SUBSCRIPTION_PAUSE',
      'SUBSCRIPTION_RESUME',
      'PASSWORD_CHANGE',
      'BULK_IMPORT',
      'DATA_EXPORT',
    ],
  },
  resource: {
    type: String,
  },
  resourceId: {
    type: mongoose.Schema.Types.ObjectId,
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
  },
  ipAddress: {
    type: String,
  },
  userAgent: {
    type: String,
  },
  status: {
    type: String,
    enum: ['SUCCESS', 'FAILURE'],
    required: true,
  },
}, {
  timestamps: true,
});

auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ gymId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
