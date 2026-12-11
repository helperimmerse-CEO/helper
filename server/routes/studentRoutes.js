const express = require('express');
const { body } = require('express-validator');
const studentController = require('../controllers/studentController');
const { authenticate, authorize } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/sanitize');
const { handleValidation } = require('../middleware/validate');
const { createUploader } = require('../middleware/upload');

const router = express.Router();
const profileUpload = createUploader({ allowedCategories: ['image', 'document'], maxSizeMB: 10 });

router.use(authenticate, authorize('student'));

router.get('/dashboard', asyncHandler(studentController.getDashboard));
router.put(
  '/profile',
  profileUpload.fields([
    { name: 'resume', maxCount: 1 },
    { name: 'avatar', maxCount: 1 },
  ]),
  asyncHandler(studentController.updateProfile)
);

router.post(
  '/purchase-request',
  [
    body('courseId').notEmpty().withMessage('Course selection is required.'),
    body('transactionReference').trim().notEmpty().withMessage('Transaction reference is required.'),
  ],
  handleValidation,
  asyncHandler(studentController.createPurchaseRequest)
);

router.get('/courses/:courseId/content', asyncHandler(studentController.getEnrolledCourseContent));
router.post('/courses/:courseId/lectures/:lectureId/complete', asyncHandler(studentController.markLectureComplete));
router.post('/courses/:courseId/assignments/:assignmentId/submit', asyncHandler(studentController.submitAssignment));
router.post(
  '/demo-requests',
  [body('courseId').notEmpty().withMessage('Please select a course for the demo request.')],
  handleValidation,
  asyncHandler(studentController.createDemoRequest)
);
router.post('/live-classes/:classId/register', asyncHandler(studentController.registerForLiveClass));

router.post(
  '/support',
  [
    body('subject').trim().notEmpty().withMessage('Subject is required.'),
    body('description').trim().notEmpty().withMessage('Description is required.'),
  ],
  handleValidation,
  asyncHandler(studentController.createSupportTicket)
);

module.exports = router;
