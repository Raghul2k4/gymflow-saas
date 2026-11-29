const express = require('express');
const {
  createLogController,
  getLogsController,
  getGymLogsController,
  getUserLogsController,
} = require('./controller');
const { authGuard, roleGuard } = require('../../common/middleware');

const router = express.Router();

router.post('/', authGuard, createLogController);
router.get('/', authGuard, roleGuard('superAdmin'), getLogsController);
router.get('/gym', authGuard, roleGuard('admin', 'superAdmin'), getGymLogsController);
router.get('/user', authGuard, getUserLogsController);

module.exports = router;
