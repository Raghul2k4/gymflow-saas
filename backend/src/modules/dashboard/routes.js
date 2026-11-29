const express = require('express');
const { authGuard, roleGuard } = require('../../common/middleware');
const { getAdminDashboardController } = require('./controller');

const router = express.Router();

router.get('/admin', authGuard, roleGuard('admin'), getAdminDashboardController);

module.exports = router;