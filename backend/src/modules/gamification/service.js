const Streak = require('./streakModel');
const Badge = require('./badgeModel');
const UserBadge = require('./userBadgeModel');
const Attendance = require('../attendance/model');
const AppError = require('../../common/utils/AppError');

const updateStreak = async (userId, gymId) => {
  let streak = await Streak.findOne({ userId, gymId });

  if (!streak) {
    streak = await Streak.create({
      userId,
      gymId,
      currentStreak: 1,
      longestStreak: 1,
      lastCheckIn: new Date(),
      totalCheckIns: 1,
      weekCheckIns: [new Date()],
      monthCheckIns: [new Date()],
    });
    return streak;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastCheckIn = streak.lastCheckIn ? new Date(streak.lastCheckIn) : null;
  if (lastCheckIn) {
    lastCheckIn.setHours(0, 0, 0, 0);
  }

  if (lastCheckIn && lastCheckIn.getTime() === today.getTime()) {
    return streak;
  }

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (lastCheckIn && lastCheckIn.getTime() === yesterday.getTime()) {
    streak.currentStreak += 1;
  } else if (!lastCheckIn || lastCheckIn.getTime() < yesterday.getTime()) {
    streak.currentStreak = 1;
  }

  streak.lastCheckIn = new Date();
  streak.totalCheckIns += 1;

  if (streak.currentStreak > streak.longestStreak) {
    streak.longestStreak = streak.currentStreak;
  }

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  streak.weekCheckIns = streak.weekCheckIns.filter(date => new Date(date) >= weekAgo);
  streak.weekCheckIns.push(new Date());

  const monthAgo = new Date();
  monthAgo.setDate(monthAgo.getDate() - 30);
  streak.monthCheckIns = streak.monthCheckIns.filter(date => new Date(date) >= monthAgo);
  streak.monthCheckIns.push(new Date());

  await streak.save();

  await checkAndAwardBadges(userId, streak);

  return streak;
};

const getStreak = async (userId, gymId) => {
  const streak = await Streak.findOne({ userId, gymId });

  if (!streak) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalCheckIns: 0,
      weekCheckIns: 0,
      monthCheckIns: 0,
    };
  }

  return {
    currentStreak: streak.currentStreak,
    longestStreak: streak.longestStreak,
    totalCheckIns: streak.totalCheckIns,
    weekCheckIns: streak.weekCheckIns.length,
    monthCheckIns: streak.monthCheckIns.length,
    lastCheckIn: streak.lastCheckIn,
  };
};

const createBadge = async (data) => {
  const badge = await Badge.create(data);
  return badge;
};

const getBadges = async (filters = {}) => {
  const query = { isActive: true };
  if (filters.type) query.type = filters.type;

  const badges = await Badge.find(query).sort({ 'criteria.value': 1 });
  return badges;
};

const getUserBadges = async (userId) => {
  const userBadges = await UserBadge.find({ userId })
    .populate('badgeId')
    .sort({ earnedAt: -1 });

  return userBadges;
};

const checkAndAwardBadges = async (userId, streak) => {
  const badges = await Badge.find({ isActive: true });
  const earnedBadgeIds = await UserBadge.find({ userId }).distinct('badgeId');

  const newBadges = [];

  for (const badge of badges) {
    if (earnedBadgeIds.includes(badge._id)) continue;

    let earned = false;

    if (badge.criteria.field === 'streak' && streak.currentStreak >= badge.criteria.value) {
      earned = true;
    } else if (badge.criteria.field === 'totalCheckIns' && streak.totalCheckIns >= badge.criteria.value) {
      earned = true;
    }

    if (earned) {
      await UserBadge.create({ userId, badgeId: badge._id });
      newBadges.push(badge);
    }
  }

  return newBadges;
};

const getLeaderboard = async (gymId, type = 'streak', limit = 10) => {
  const sortField = type === 'streak' ? 'currentStreak' : 'totalCheckIns';

  const leaderboard = await Streak.find({ gymId })
    .sort({ [sortField]: -1 })
    .limit(limit)
    .populate('userId', 'fullName username');

  return leaderboard.map((entry, index) => ({
    rank: index + 1,
    userId: entry.userId._id,
    fullName: entry.userId.fullName,
    username: entry.userId.username,
    currentStreak: entry.currentStreak,
    longestStreak: entry.longestStreak,
    totalCheckIns: entry.totalCheckIns,
  }));
};

module.exports = {
  updateStreak,
  getStreak,
  createBadge,
  getBadges,
  getUserBadges,
  getLeaderboard,
};
