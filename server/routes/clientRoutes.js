const express = require('express');
const { body } = require('express-validator');
const clientController = require('../controllers/clientController');
const { authenticate, authorize } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/sanitize');
const { handleValidation } = require('../middleware/validate');
const { createUploader } = require('../middleware/upload');

const router = express.Router();
const projectUpload = createUploader({ allowedCategories: ['document', 'image'], maxSizeMB: 15 });

router.use(authenticate, authorize('client'));

router.get('/dashboard', asyncHandler(clientController.getDashboard));
router.put('/profile', asyncHandler(clientController.updateProfile));

router.post(
  '/enquiries',
  [body('requirements').trim().notEmpty().withMessage('Project requirements are required.')],
  handleValidation,
  asyncHandler(clientController.submitServiceRequest)
);

router.post(
  '/projects/:projectId/messages',
  projectUpload.single('file'),
  asyncHandler(clientController.postProjectMessage)
);

router.post(
  '/support',
  [
    body('subject').trim().notEmpty().withMessage('Subject is required.'),
    body('description').trim().notEmpty().withMessage('Description is required.'),
  ],
  handleValidation,
  asyncHandler(clientController.createSupportTicket)
);

module.exports = router;
