const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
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
  role: {
    type: String,
    enum: ['trainer', 'receptionist', 'manager', 'cleaner', 'other'],
    required: true,
  },
  specialization: {
    type: String,
    trim: true,
  },
  certifications: [{
    name: String,
    issuedBy: String,
    validUntil: Date,
  }],
  hireDate: {
    type: Date,
    default: Date.now,
  },
  salary: {
    type: Number,
  },
  workSchedule: {
    monday: { start: String, end: String, isWorking: { type: Boolean, default: true } },
    tuesday: { start: String, end: String, isWorking: { type: Boolean, default: true } },
    wednesday: { start: String, end: String, isWorking: { type: Boolean, default: true } },
    thursday: { start: String, end: String, isWorking: { type: Boolean, default: true } },
    friday: { start: String, end: String, isWorking: { type: Boolean, default: true } },
    saturday: { start: String, end: String, isWorking: { type: Boolean, default: false } },
    sunday: { start: String, end: String, isWorking: { type: Boolean, default: false } },
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

staffSchema.index({ gymId: 1, role: 1 });
staffSchema.index({ gymId: 1, isActive: 1 });
staffSchema.index({ userId: 1 });

module.exports = mongoose.model('Staff', staffSchema);
