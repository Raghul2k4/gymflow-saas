const Announcement = require('./model');
const AppError = require('../../common/utils/AppError');

const createAnnouncement = async (gymId, userId, data) => {
  const announcement = await Announcement.create({
    gymId,
    title: data.title,
    message: data.message,
    type: data.type || 'general',
    targetAudience: data.targetAudience || 'all',
    createdBy: userId,
    expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
  });

  return announcement;
};

const getAnnouncements = async (gymId, filters = {}, pagination = {}) => {
  const { page = 1, limit = 20 } = pagination;
  const skip = (page - 1) * limit;

  const query = { gymId, isActive: true };

  if (filters.type) query.type = filters.type;
  if (filters.targetAudience) query.targetAudience = filters.targetAudience;

  query.$or = [
    { expiresAt: { $exists: false } },
    { expiresAt: null },
    { expiresAt: { $gte: new Date() } },
  ];

  const [announcements, total] = await Promise.all([
    Announcement.find(query)
      .populate('createdBy', 'fullName')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip),
    Announcement.countDocuments(query),
  ]);

  return {
    data: announcements,
    total,
    page: parseInt(page),
    totalPages: Math.ceil(total / limit),
  };
};

const getAnnouncementById = async (announcementId, gymId) => {
  const announcement = await Announcement.findOne({ _id: announcementId, gymId })
    .populate('createdBy', 'fullName');

  if (!announcement) {
    throw new AppError('Announcement not found', 404);
  }

  return announcement;
};

const updateAnnouncement = async (announcementId, gymId, updateData) => {
  const announcement = await Announcement.findOneAndUpdate(
    { _id: announcementId, gymId },
    updateData,
    { new: true, runValidators: true }
  );

  if (!announcement) {
    throw new AppError('Announcement not found', 404);
  }

  return announcement;
};

const deleteAnnouncement = async (announcementId, gymId) => {
  const announcement = await Announcement.findOneAndDelete({ _id: announcementId, gymId });

  if (!announcement) {
    throw new AppError('Announcement not found', 404);
  }

  return announcement;
};

const markAsRead = async (announcementId, userId, gymId) => {
  const announcement = await Announcement.findOne({ _id: announcementId, gymId });

  if (!announcement) {
    throw new AppError('Announcement not found', 404);
  }

  const alreadyRead = announcement.readBy.some(
    (read) => read.userId.toString() === userId.toString()
  );

  if (!alreadyRead) {
    announcement.readBy.push({ userId, readAt: new Date() });
    await announcement.save();
  }

  return announcement;
};

const getUnreadCount = async (gymId, userId) => {
  const query = {
    gymId,
    isActive: true,
    'readBy.userId': { $ne: userId },
    $or: [
      { expiresAt: { $exists: false } },
      { expiresAt: null },
      { expiresAt: { $gte: new Date() } },
    ],
  };

  const count = await Announcement.countDocuments(query);

  return count;
};

module.exports = {
  createAnnouncement,
  getAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
  markAsRead,
  getUnreadCount,
};
