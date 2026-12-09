const express = require('express');
const { body } = require('express-validator');
const userWorkspaceController = require('../controllers/userWorkspaceController');
const { authenticate } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/sanitize');
const { handleValidation } = require('../middleware/validate');
const { createUploader } = require('../middleware/upload');

const router = express.Router();
const resumeUpload = createUploader({ allowedCategories: ['document'], maxSizeMB: 10 });

router.use(authenticate);

router.get('/workspace', asyncHandler(userWorkspaceController.getMyCareerAndDemos));

router.post(
  '/resume-checks',
  resumeUpload.single('resume'),
  [body('targetRole').trim().notEmpty().withMessage('Target role is required.')],
  handleValidation,
  asyncHandler(userWorkspaceController.submitResumeCheck)
);

router.post(
  '/jobs/:id/apply',
  resumeUpload.single('resume'),
  asyncHandler(userWorkspaceController.applyJobAuthenticated)
);

router.post('/demo-classes/:classId/register', asyncHandler(userWorkspaceController.registerFreeDemoClass));

module.exports = router;
