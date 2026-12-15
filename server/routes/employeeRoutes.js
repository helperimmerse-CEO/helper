const express = require('express');
const { body } = require('express-validator');
const employeeController = require('../controllers/employeeController');
const { authenticate, authorize } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/sanitize');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();

router.use(authenticate, authorize('employee'));

router.get('/dashboard', asyncHandler(employeeController.getDashboard));
router.put('/profile', asyncHandler(employeeController.updateProfile));
router.patch('/tasks/:taskId', asyncHandler(employeeController.updateTask));
router.get('/courses/:courseId/content', asyncHandler(employeeController.getAssignedCourseContent));
router.post('/courses/:courseId/lectures/:lectureId/complete', asyncHandler(employeeController.markLectureComplete));
router.post(
  '/projects/:projectId/messages',
  [body('message').trim().notEmpty().withMessage('Message is required.')],
  handleValidation,
  asyncHandler(employeeController.postProjectMessage)
);
router.post(
  '/support',
  [
    body('subject').trim().notEmpty().withMessage('Subject is required.'),
    body('description').trim().notEmpty().withMessage('Description is required.'),
  ],
  handleValidation,
  asyncHandler(employeeController.createSupportTicket)
);

module.exports = router;
