const express = require('express');
const {
  createFAQController,
  getFAQsController,
  getFAQByIdController,
  updateFAQController,
  deleteFAQController,
} = require('./controller');
const { authGuard, roleGuard } = require('../../common/middleware');

const router = express.Router();

router.get('/', authGuard, getFAQsController);
router.get('/:id', authGuard, getFAQByIdController);
router.post('/', authGuard, roleGuard('admin', 'superAdmin'), createFAQController);
router.put('/:id', authGuard, roleGuard('admin', 'superAdmin'), updateFAQController);
router.delete('/:id', authGuard, roleGuard('admin', 'superAdmin'), deleteFAQController);

module.exports = router;
