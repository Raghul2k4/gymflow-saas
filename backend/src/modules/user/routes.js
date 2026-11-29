const express = require('express');
const multer = require('multer');
const {
  createCustomerController,
  bulkImportController,
  getAllCustomersController,
  getCustomerByIdController,
  updateCustomerController,
  deleteCustomerController,
  getInactiveUsersController,
} = require('./controller');
const { authGuard, roleGuard } = require('../../common/middleware');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'), false);
    }
  },
});

router.post('/', authGuard, roleGuard('admin'), createCustomerController);
router.post('/bulk-import', authGuard, roleGuard('admin'), upload.single('file'), bulkImportController);
router.get('/', authGuard, roleGuard('admin'), getAllCustomersController);
router.get('/inactive', authGuard, roleGuard('admin'), getInactiveUsersController);
router.get('/:id', authGuard, roleGuard('admin'), getCustomerByIdController);
router.put('/:id', authGuard, roleGuard('admin'), updateCustomerController);
router.delete('/:id', authGuard, roleGuard('admin'), deleteCustomerController);

module.exports = router;
