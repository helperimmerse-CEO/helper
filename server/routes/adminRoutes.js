const express = require('express');
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const adminCatalogController = require('../controllers/adminCatalogController');
const { authenticate, authorize } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/sanitize');
const { handleValidation } = require('../middleware/validate');
const { createUploader } = require('../middleware/upload');

const router = express.Router();
const materialUpload = createUploader({ allowedCategories: ['document', 'image'], maxSizeMB: 15 });
const videoUpload = createUploader({ allowedCategories: ['video'], maxSizeMB: 25 });
const portfolioUpload = createUploader({ allowedCategories: ['image', 'document'], maxSizeMB: 15 });

router.use(authenticate, authorize('admin', 'super_admin'));

router.get('/overview', asyncHandler(adminController.getOverview));

// Users
router.get('/users', asyncHandler(adminController.listUsers));
router.post(
  '/users',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
    body('role')
      .isIn(['super_admin', 'admin', 'employee', 'client', 'student'])
      .withMessage('Valid role is required.'),
  ],
  handleValidation,
  asyncHandler(adminController.createUser)
);
router.patch('/users/:id', asyncHandler(adminController.updateUser));
router.patch(
  '/users/:id/reset-password',
  [body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters.')],
  handleValidation,
  asyncHandler(adminController.resetUserPassword)
);
router.delete('/users/:id', asyncHandler(adminController.deleteUser));

// Students & Enrollments
router.get('/students', asyncHandler(adminController.listStudents));
router.post('/students/assign-course', asyncHandler(adminController.assignCourseToStudent));
router.patch('/enrollments/:id', asyncHandler(adminController.updateEnrollmentAccess));

// Clients & Projects
router.get('/clients', asyncHandler(adminController.listClients));
router.patch('/clients/:id/assign-employee', asyncHandler(adminController.assignEmployeeToClient));
router.get('/projects', asyncHandler(adminController.listProjects));
router.post('/projects', materialUpload.array('files', 10), asyncHandler(adminController.createProject));
router.patch('/projects/:id', asyncHandler(adminController.updateProject));
router.post(
  '/projects/:id/messages',
  materialUpload.single('file'),
  asyncHandler(adminController.postProjectMessage)
);

// Student Demo Requests
router.get('/demo-requests', asyncHandler(adminController.listDemoRequests));
router.patch('/demo-requests/:id', asyncHandler(adminController.reviewDemoRequest));

// Employees & Tasks
router.get('/employees', asyncHandler(adminController.listEmployees));
router.post('/employees/assign-course', asyncHandler(adminController.assignCourseToEmployee));
router.patch('/employees/:id', asyncHandler(adminController.updateEmployee));
router.get('/tasks', asyncHandler(adminController.listTasks));
router.post('/tasks', asyncHandler(adminController.createTask));

// Courses, Notes, Lectures & Live Classes
router.get('/categories', asyncHandler(adminCatalogController.listCategories));
router.post('/categories', asyncHandler(adminCatalogController.createCategory));
router.delete('/categories/:id', asyncHandler(adminCatalogController.deleteCategory));
router.get('/courses', asyncHandler(adminCatalogController.listCourses));
router.post('/courses', asyncHandler(adminCatalogController.createCourse));
router.patch('/courses/:id', asyncHandler(adminCatalogController.updateCourse));
router.delete('/courses/:id', asyncHandler(adminCatalogController.deleteCourse));
router.get('/courses/:courseId/materials', asyncHandler(adminCatalogController.getCourseMaterials));
router.post(
  '/courses/:courseId/notes',
  materialUpload.single('file'),
  asyncHandler(adminCatalogController.addCourseNote)
);
router.delete('/courses/:courseId/notes/:noteId', asyncHandler(adminCatalogController.deleteCourseNote));
router.post(
  '/courses/:courseId/lectures',
  videoUpload.single('video'),
  asyncHandler(adminCatalogController.addRecordedLecture)
);
router.delete('/courses/:courseId/lectures/:lectureId', asyncHandler(adminCatalogController.deleteRecordedLecture));

router.get('/live-classes', asyncHandler(adminCatalogController.listLiveClasses));
router.post('/live-classes', asyncHandler(adminCatalogController.createLiveClass));
router.patch('/live-classes/:id', asyncHandler(adminCatalogController.updateLiveClass));
router.delete('/live-classes/:id', asyncHandler(adminCatalogController.deleteLiveClass));

// Payments
router.get('/payments', asyncHandler(adminController.listPayments));
router.patch('/payments/:id/verify', asyncHandler(adminController.verifyPayment));

// Jobs & Applications
router.get('/jobs', asyncHandler(adminCatalogController.listJobs));
router.post('/jobs', asyncHandler(adminCatalogController.createJob));
router.patch('/jobs/:id', asyncHandler(adminCatalogController.updateJob));
router.delete('/jobs/:id', asyncHandler(adminCatalogController.deleteJob));
router.get('/job-applications', asyncHandler(adminCatalogController.listJobApplications));
router.patch('/job-applications/:id', asyncHandler(adminCatalogController.updateJobApplication));

// Enquiries & Support
router.get('/enquiries', asyncHandler(adminCatalogController.listAllEnquiries));
router.patch('/enquiries/:kind/:id', asyncHandler(adminCatalogController.updateEnquiryRecord));

// Portfolio & Services
router.get('/portfolio', asyncHandler(adminCatalogController.listPortfolio));
router.post(
  '/portfolio',
  portfolioUpload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'pdf', maxCount: 1 },
  ]),
  asyncHandler(adminCatalogController.createPortfolioProject)
);
router.patch('/portfolio/:id', asyncHandler(adminCatalogController.updatePortfolioProject));
router.delete('/portfolio/:id', asyncHandler(adminCatalogController.deletePortfolioProject));
router.get('/services', asyncHandler(adminCatalogController.listServices));
router.post('/services', asyncHandler(adminCatalogController.createService));
router.patch('/services/:id', asyncHandler(adminCatalogController.updateService));
router.delete('/services/:id', asyncHandler(adminCatalogController.deleteService));

// Blogs & SEO Content
const blogImageUpload = createUploader({ allowedCategories: ['image'], maxSizeMB: 10 });
router.get('/blogs', asyncHandler(adminCatalogController.listBlogs));
router.post('/blogs', blogImageUpload.single('image'), asyncHandler(adminCatalogController.createBlog));
router.patch('/blogs/:id', blogImageUpload.single('image'), asyncHandler(adminCatalogController.updateBlog));
router.delete('/blogs/:id', asyncHandler(adminCatalogController.deleteBlog));

// Notifications & Website Settings
router.get('/notifications', asyncHandler(adminController.listNotifications));
router.post('/notifications', asyncHandler(adminController.sendNotification));
router.get('/settings', asyncHandler(adminController.getWebsiteSettings));
router.put('/settings', asyncHandler(adminController.updateWebsiteSettings));

module.exports = router;
