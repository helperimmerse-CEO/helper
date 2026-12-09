const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/sanitize');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 35,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again in 15 minutes.' },
});

router.post(
  '/login',
  authLimiter,
  [
    body('accountType')
      .isIn(['student', 'client', 'employee', 'visitor', 'admin'])
      .withMessage('Valid account type (student, client, employee, visitor, admin) is required.'),
    body('email').isEmail().withMessage('Valid email address is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  handleValidation,
  asyncHandler(authController.login)
);

router.post(
  '/register/student',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be 2-100 characters.'),
    body('email').isEmail().withMessage('Valid email address is required.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  ],
  handleValidation,
  asyncHandler(authController.registerStudent)
);

router.post(
  '/register/client',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Contact name must be 2-100 characters.'),
    body('companyName').trim().isLength({ min: 2, max: 150 }).withMessage('Company name is required.'),
    body('email').isEmail().withMessage('Valid business email is required.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  ],
  handleValidation,
  asyncHandler(authController.registerClient)
);

router.post(
  '/register/employee',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be 2-100 characters.'),
    body('email').isEmail().withMessage('Valid email address is required.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  ],
  handleValidation,
  asyncHandler(authController.registerEmployee)
);

router.post(
  '/register/visitor',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be 2-100 characters.'),
    body('email').isEmail().withMessage('Valid email address is required.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  ],
  handleValidation,
  asyncHandler(authController.registerVisitor)
);

router.post('/logout', asyncHandler(authController.logout));
router.get('/me', authenticate, asyncHandler(authController.getMe));

router.post(
  '/forgot-password',
  authLimiter,
  [body('email').isEmail().withMessage('Valid email address is required.')],
  handleValidation,
  asyncHandler(authController.forgotPassword)
);

router.post(
  '/reset-password',
  authLimiter,
  [
    body('token').notEmpty().withMessage('Reset token is required.'),
    body('password').isLength({ min: 8 }).withMessage('New password must be at least 8 characters.'),
  ],
  handleValidation,
  asyncHandler(authController.resetPassword)
);

router.patch(
  '/change-password',
  authenticate,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters.'),
  ],
  handleValidation,
  asyncHandler(authController.changePassword)
);

module.exports = router;
