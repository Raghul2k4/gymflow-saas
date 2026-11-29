const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  icon: {
    type: String,
  },
  type: {
    type: String,
    enum: ['streak', 'milestone', 'special', 'class'],
    required: true,
  },
  criteria: {
    field: {
      type: String,
      enum: ['streak', 'totalCheckIns', 'totalClasses', 'referralCount'],
    },
    value: {
      type: Number,
      required: true,
    },
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

badgeSchema.index({ type: 1, isActive: 1 });

module.exports = mongoose.model('Badge', badgeSchema);
