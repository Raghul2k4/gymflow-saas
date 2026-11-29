const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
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
  type: {
    type: String,
    enum: ['general', 'complaint', 'suggestion', 'compliment', 'bug'],
    default: 'general',
  },
  category: {
    type: String,
    enum: ['facility', 'staff', 'classes', 'equipment', 'cleanliness', 'other'],
    default: 'other',
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
  },
  subject: {
    type: String,
    required: true,
    trim: true,
  },
  message: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'resolved', 'closed'],
    default: 'pending',
  },
  adminResponse: {
    message: String,
    respondedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    respondedAt: Date,
  },
  isAnonymous: {
    type: Boolean,
    default: false,
  },
  npsScore: {
    type: Number,
    min: 0,
    max: 10,
  },
}, {
  timestamps: true,
});

feedbackSchema.index({ gymId: 1, status: 1, createdAt: -1 });
feedbackSchema.index({ userId: 1, createdAt: -1 });
feedbackSchema.index({ gymId: 1, type: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
