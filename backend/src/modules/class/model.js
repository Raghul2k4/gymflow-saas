const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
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
  description: {
    type: String,
    trim: true,
  },
  instructorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  instructorName: {
    type: String,
    trim: true,
  },
  type: {
    type: String,
    enum: ['yoga', 'hiit', 'pilates', 'zumba', 'crossfit', 'spinning', 'boxing', 'strength', 'cardio', 'other'],
    default: 'other',
  },
  capacity: {
    type: Number,
    required: true,
    min: 1,
    default: 20,
  },
  duration: {
    type: Number,
    required: true,
    default: 60,
  },
  startTime: {
    type: String,
    required: true,
  },
  endTime: {
    type: String,
    required: true,
  },
  daysOfWeek: [{
    type: String,
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
  }],
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

classSchema.index({ gymId: 1, isActive: 1 });
classSchema.index({ gymId: 1, type: 1 });
classSchema.index({ instructorId: 1 });

module.exports = mongoose.model('GymClass', classSchema);
