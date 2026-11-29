const mongoose = require('mongoose');

const classBookingSchema = new mongoose.Schema({
  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'GymClass',
    required: true,
  },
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
  bookingDate: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['booked', 'cancelled', 'attended', 'no_show'],
    default: 'booked',
  },
  isWaitlist: {
    type: Boolean,
    default: false,
  },
  waitlistPosition: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

classBookingSchema.index({ classId: 1, bookingDate: 1, userId: 1 }, { unique: true });
classBookingSchema.index({ userId: 1, bookingDate: -1 });
classBookingSchema.index({ gymId: 1, bookingDate: -1 });

module.exports = mongoose.model('ClassBooking', classBookingSchema);
