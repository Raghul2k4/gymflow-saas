const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema({
  gymId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Gym',
  },
  question: {
    type: String,
    required: true,
    trim: true,
  },
  answer: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    enum: ['general', 'membership', 'billing', 'classes', 'facilities', 'other'],
    default: 'general',
  },
  isGlobal: {
    type: Boolean,
    default: false,
  },
  order: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

faqSchema.index({ gymId: 1, isActive: 1, category: 1 });
faqSchema.index({ isGlobal: 1, isActive: 1 });

module.exports = mongoose.model('FAQ', faqSchema);
