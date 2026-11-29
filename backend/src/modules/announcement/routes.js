const express = require('express');
const {
  createAnnouncementController,
  getAnnouncementsController,
  getAnnouncementByIdController,
  updateAnnouncementController,
  deleteAnnouncementController,
  markAsReadController,
  getUnreadCountController,
} = require('./controller');
const { authGuard, roleGuard } = require('../../common/middleware');

const router = express.Router();

router.post('/', authGuard, roleGuard('admin', 'superAdmin'), createAnnouncementController);
router.get('/', authGuard, getAnnouncementsController);
router.get('/unread-count', authGuard, getUnreadCountController);
router.get('/:id', authGuard, getAnnouncementByIdController);
router.put('/:id', authGuard, roleGuard('admin', 'superAdmin'), updateAnnouncementController);
router.delete('/:id', authGuard, roleGuard('admin', 'superAdmin'), deleteAnnouncementController);
router.post('/:id/read', authGuard, markAsReadController);

module.exports = router;
