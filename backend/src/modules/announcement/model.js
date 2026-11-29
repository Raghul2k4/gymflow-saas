const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  gymId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Gym',
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  message: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['general', 'maintenance', 'event', 'promotion', 'urgent'],
    default: 'general',
  },
  targetAudience: {
    type: String,
    enum: ['all', 'active_members', 'expired_members', 'staff'],
    default: 'all',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  expiresAt: {
    type: Date,
  },
  readBy: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    readAt: { type: Date, default: Date.now },
  }],
}, {
  timestamps: true,
});

announcementSchema.index({ gymId: 1, isActive: 1, createdAt: -1 });
announcementSchema.index({ gymId: 1, type: 1 });

module.exports = mongoose.model('Announcement', announcementSchema);
