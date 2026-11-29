const mongoose = require('mongoose');

const streakSchema = new mongoose.Schema({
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
  currentStreak: {
    type: Number,
    default: 0,
  },
  longestStreak: {
    type: Number,
    default: 0,
  },
  lastCheckIn: {
    type: Date,
  },
  totalCheckIns: {
    type: Number,
    default: 0,
  },
  weekCheckIns: [{
    type: Date,
  }],
  monthCheckIns: [{
    type: Date,
  }],
}, {
  timestamps: true,
});

streakSchema.index({ userId: 1, gymId: 1 }, { unique: true });

module.exports = mongoose.model('Streak', streakSchema);
