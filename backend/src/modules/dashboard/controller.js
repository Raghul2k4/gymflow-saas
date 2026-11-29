const { ApiResponse, AppError } = require('../../common/utils');
const User = require('../user/model');
const { Subscription } = require('../subscription/model');
const Attendance = require('../attendance/model');
const Payment = require('../payment/model');

const getAdminDashboardController = async (req, res, next) => {
  try {
    const gymId = req.user.gymId;

    if (!gymId) {
      throw new AppError('Gym ID not found in token', 400);
    }

    // Total members (customers) for this gym
    const totalMembers = await User.countDocuments({ gymId, role: 'customer' });

    // Active subscriptions for this gym
    const activeSubscriptions = await Subscription.countDocuments({
      gymId,
      status: 'ACTIVE',
    });

    // Today's attendance
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAttendance = await Attendance.countDocuments({
      gymId,
      date: { $gte: today, $lt: tomorrow },
    });

    // Total revenue - sum of all completed payments for this gym
    const payments = await Payment.find({ gymId, status: 'COMPLETED' });
    const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

    // Monthly revenue (current month)
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthlyPayments = await Payment.find({
      gymId,
      status: 'COMPLETED',
      createdAt: { $gte: startOfMonth },
    });
    const monthlyRevenue = monthlyPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

    console.log(`[Dashboard] Gym ${gymId} - members:${totalMembers}, active:${activeSubscriptions}, today:${todayAttendance}, revenue:${totalRevenue}`);

    res.status(200).json(
      ApiResponse.success({
        totalMembers,
        activeSubscriptions,
        todayAttendance,
        totalRevenue,
        monthlyRevenue,
      }, 'Dashboard data fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = { getAdminDashboardController };