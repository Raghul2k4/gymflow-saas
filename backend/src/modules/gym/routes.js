const express = require('express');
const {
  createGymController,
  getAllGymsController,
  getGymByIdController,
  approveGymController,
  rejectGymController,
  activateGymController,
  deactivateGymController,
  assignAdminController,
  updateGymController,
  deleteGymController,
  generateQRController,
  regenerateQRController,
  getQRStatusController,
} = require('./controller');
const { authGuard, roleGuard } = require('../../common/middleware');

const router = express.Router();

router.post('/', createGymController);
router.get('/', authGuard, roleGuard('superAdmin', 'admin'), getAllGymsController);
router.get('/:id', authGuard, getGymByIdController);
router.put('/:id', authGuard, updateGymController);
router.delete('/:id', authGuard, roleGuard('superAdmin'), deleteGymController);

router.post('/:id/approve', authGuard, roleGuard('superAdmin'), approveGymController);
router.post('/:id/reject', authGuard, roleGuard('superAdmin'), rejectGymController);
router.post('/:id/activate', authGuard, roleGuard('superAdmin'), activateGymController);
router.post('/:id/deactivate', authGuard, roleGuard('superAdmin'), deactivateGymController);
router.post('/:id/assign-admin', authGuard, roleGuard('superAdmin'), assignAdminController);

router.post('/:id/qr/generate', authGuard, roleGuard('superAdmin', 'admin'), generateQRController);
router.post('/:id/qr/regenerate', authGuard, roleGuard('superAdmin', 'admin'), regenerateQRController);
router.get('/:id/qr/status', authGuard, roleGuard('superAdmin', 'admin'), getQRStatusController);

router.get('/:id/qr/token', authGuard, roleGuard('customer'), async (req, res, next) => {
  try {
    const Gym = require('./model');

    const gym = await Gym.findById(req.params.id);
    if (!gym) {
      return res.status(404).json({ success: false, message: 'Gym not found' });
    }

    if (gym.qrToken && gym.qrVersion > 0 && gym.qrTokenExpiry > new Date()) {
      return res.status(200).json({
        success: true,
        data: {
          qrToken: gym.qrToken,
          qrVersion: gym.qrVersion,
          gymId: gym._id,
          expiresAt: gym.qrTokenExpiry,
        },
      });
    }

    return res.status(400).json({
      success: false,
      message: 'No active QR code. Please ask your gym admin to generate a new one.',
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
