const announcementService = require('./service');
const { ApiResponse, AppError } = require('../../common/utils');

const createAnnouncementController = async (req, res, next) => {
  try {
    const { title, message, type, targetAudience, expiresAt } = req.body;

    if (!title || !message) {
      throw new AppError('Title and message are required', 400);
    }

    const announcement = await announcementService.createAnnouncement(
      req.user.gymId,
      req.user.userId,
      { title, message, type, targetAudience, expiresAt }
    );

    res.status(201).json(
      ApiResponse.success(announcement, 'Announcement created successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getAnnouncementsController = async (req, res, next) => {
  try {
    const { page, limit, type, targetAudience } = req.query;

    const filters = {};
    if (type) filters.type = type;
    if (targetAudience) filters.targetAudience = targetAudience;

    const pagination = { page, limit };

    const result = await announcementService.getAnnouncements(req.user.gymId, filters, pagination);

    res.status(200).json(
      ApiResponse.success(result, 'Announcements fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getAnnouncementByIdController = async (req, res, next) => {
  try {
    const announcement = await announcementService.getAnnouncementById(req.params.id, req.user.gymId);

    res.status(200).json(
      ApiResponse.success(announcement, 'Announcement fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const updateAnnouncementController = async (req, res, next) => {
  try {
    const announcement = await announcementService.updateAnnouncement(
      req.params.id,
      req.user.gymId,
      req.body
    );

    res.status(200).json(
      ApiResponse.success(announcement, 'Announcement updated successfully')
    );
  } catch (error) {
    next(error);
  }
};

const deleteAnnouncementController = async (req, res, next) => {
  try {
    await announcementService.deleteAnnouncement(req.params.id, req.user.gymId);

    res.status(200).json(
      ApiResponse.success(null, 'Announcement deleted successfully')
    );
  } catch (error) {
    next(error);
  }
};

const markAsReadController = async (req, res, next) => {
  try {
    await announcementService.markAsRead(req.params.id, req.user.userId, req.user.gymId);

    res.status(200).json(
      ApiResponse.success(null, 'Marked as read')
    );
  } catch (error) {
    next(error);
  }
};

const getUnreadCountController = async (req, res, next) => {
  try {
    const count = await announcementService.getUnreadCount(req.user.gymId, req.user.userId);

    res.status(200).json(
      ApiResponse.success({ count }, 'Unread count fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAnnouncementController,
  getAnnouncementsController,
  getAnnouncementByIdController,
  updateAnnouncementController,
  deleteAnnouncementController,
  markAsReadController,
  getUnreadCountController,
};
