const express = require('express');
const { body } = require('express-validator');
const publicController = require('../controllers/publicController');
const { optionalAuth } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/sanitize');
const { handleValidation } = require('../middleware/validate');
const { createUploader } = require('../middleware/upload');

const router = express.Router();
const resumeUpload = createUploader({ allowedCategories: ['document'], maxSizeMB: 10 });

router.get('/overview', asyncHandler(publicController.getOverview));
router.get('/services', asyncHandler(publicController.getServices));
router.get('/courses', asyncHandler(publicController.getCourses));
router.get('/courses/:id', asyncHandler(publicController.getCourseDetails));
router.get('/portfolio', asyncHandler(publicController.getPortfolio));
router.get('/blogs', asyncHandler(publicController.getBlogs));
router.get('/blogs/:slug', asyncHandler(publicController.getBlogBySlug));
router.get('/live-classes', asyncHandler(publicController.getLiveClasses));
router.get('/jobs', asyncHandler(publicController.getJobs));

router.post(
  '/jobs/:id/apply',
  optionalAuth,
  resumeUpload.single('resume'),
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('phone').trim().notEmpty().withMessage('Phone number is required.'),
  ],
  handleValidation,
  asyncHandler(publicController.applyForJob)
);

router.post(
  '/enquiries/client',
  optionalAuth,
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('requirements').trim().notEmpty().withMessage('Project requirements are required.'),
  ],
  handleValidation,
  asyncHandler(publicController.submitClientEnquiry)
);

router.post(
  '/enquiries/student',
  optionalAuth,
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('message').trim().notEmpty().withMessage('Enquiry message is required.'),
  ],
  handleValidation,
  asyncHandler(publicController.submitStudentEnquiry)
);

router.post(
  '/enquiries/career-support',
  optionalAuth,
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('details').trim().notEmpty().withMessage('Details are required.'),
  ],
  handleValidation,
  asyncHandler(publicController.submitCareerSupport)
);

router.post(
  '/enquiries/resume-request',
  optionalAuth,
  resumeUpload.single('resume'),
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('targetRole').trim().notEmpty().withMessage('Target role is required.'),
  ],
  handleValidation,
  asyncHandler(publicController.submitResumeRequest)
);

router.post(
  '/support/technical',
  optionalAuth,
  [
    body('subject').trim().notEmpty().withMessage('Subject is required.'),
    body('description').trim().notEmpty().withMessage('Description is required.'),
  ],
  handleValidation,
  asyncHandler(publicController.submitTechnicalProblem)
);

module.exports = router;
