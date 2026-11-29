const express = require('express');
const {
  loginController,
  verifyMFAController,
  setupMFAController,
  enableMFAController,
  disableMFAController,
  refreshController,
  meController,
  logoutController,
} = require('./controller');
const authGuard = require('../../common/middleware/authGuard');

const router = express.Router();

router.post('/login', loginController);
router.post('/mfa/verify', verifyMFAController);
router.post('/mfa/setup', authGuard, setupMFAController);
router.post('/mfa/enable', authGuard, enableMFAController);
router.post('/mfa/disable', authGuard, disableMFAController);
router.post('/refresh', refreshController);
router.get('/me', authGuard, meController);
router.post('/logout', authGuard, logoutController);

module.exports = router;
