const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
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
  date: {
    type: Date,
    required: true,
  },
  ipAddress: {
    type: String,
  },
  deviceInfo: {
    type: String,
  },
}, {
  timestamps: true,
});

attendanceSchema.index({ userId: 1, date: 1 }, { unique: true });
attendanceSchema.index({ gymId: 1, date: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
