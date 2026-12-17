const AdminSetting = require('../models/AdminSetting');
const Service = require('../models/Service');
const Course = require('../models/Course');
const CourseCategory = require('../models/CourseCategory');
const CourseNote = require('../models/CourseNote');
const RecordedLecture = require('../models/RecordedLecture');
const PortfolioProject = require('../models/PortfolioProject');
const BlogPost = require('../models/BlogPost');
const Job = require('../models/Job');
const LiveClass = require('../models/LiveClass');
const JobApplication = require('../models/JobApplication');
const ClientEnquiry = require('../models/ClientEnquiry');
const StudentEnquiry = require('../models/StudentEnquiry');
const CareerSupportRequest = require('../models/CareerSupportRequest');
const ResumeRequest = require('../models/ResumeRequest');
const TechnicalProblemRequest = require('../models/TechnicalProblemRequest');
const Student = require('../models/Student');
const Client = require('../models/Client');
const { persistUploadedFile } = require('../middleware/upload');
const { sortCoursesServiceNowFirst } = require('../utils/helpers');
const {
  sendJobApplicationConfirmationEmail,
  sendClientEnquiryConfirmationEmail,
  sendStudentEnquiryConfirmationEmail,
  sendCareerSupportConfirmationEmail,
  sendAdminNotificationEmail,
} = require('../services/emailService');

exports.getOverview = async (_req, res) => {
  const [settings, services, rawCourses, portfolio, liveClasses, jobs, openJobsCount, totalStudents, totalClients] =
    await Promise.all([
      AdminSetting.findOne({ key: 'site_settings' }),
      Service.find({ isActive: true, isDeleted: false }).sort({ orderIndex: 1 }).limit(6),
      Course.find({ isPublished: true, isDeleted: false })
        .select('-price -priceLabel -currency')
        .populate('category', 'name slug')
        .sort({ createdAt: -1 }),
      PortfolioProject.find({ isPublished: true, isDeleted: false }).sort({ createdAt: -1 }).limit(6),
      LiveClass.find({ isDeleted: false, status: { $in: ['Scheduled', 'Live'] } })
        .select('title description instructorName platform isFreeDemo scheduledAt durationMinutes status course')
        .populate('course', 'title')
        .sort({ scheduledAt: 1 })
        .limit(6),
      Job.find({ status: 'Open', isDeleted: false }).sort({ createdAt: -1 }).limit(4),
      Job.countDocuments({ status: 'Open', isDeleted: false }),
      Student.countDocuments({ isDeleted: false }),
      Client.countDocuments({ isDeleted: false }),
    ]);

  const courses = sortCoursesServiceNowFirst(rawCourses).slice(0, 6);

  res.json({
    success: true,
    settings,
    services,
    courses,
    portfolio,
    liveClasses: liveClasses.map((lc) => ({ ...lc.toObject(), zoomLocked: true })),
    jobs,
    highlights: {
      openJobsCount,
      programsCount: courses.length,
      servicesCount: services.length,
      activeCommunity: totalStudents + totalClients,
    },
  });
};

exports.getLiveClasses = async (_req, res) => {
  const liveClasses = await LiveClass.find({ isDeleted: false, status: { $in: ['Scheduled', 'Live'] } })
    .select('title description instructorName platform isFreeDemo scheduledAt durationMinutes status course')
    .populate('course', 'title')
    .sort({ scheduledAt: 1 });

  res.json({
    success: true,
    liveClasses: liveClasses.map((lc) => ({ ...lc.toObject(), zoomLocked: true })),
  });
};

exports.getServices = async (_req, res) => {
  const services = await Service.find({ isActive: true, isDeleted: false }).sort({ orderIndex: 1 });
  res.json({ success: true, services });
};

exports.getCourses = async (req, res) => {
  const filter = { isPublished: true, isDeleted: false };
  if (req.query.category) {
    filter.category = req.query.category;
  }
  if (req.query.search) {
    filter.title = { $regex: String(req.query.search).trim(), $options: 'i' };
  }

  const [categories, rawCourses] = await Promise.all([
    CourseCategory.find({ isActive: true, isDeleted: false }).sort({ name: 1 }),
    Course.find(filter).select('-price -priceLabel -currency').populate('category', 'name slug').sort({ createdAt: -1 }),
  ]);

  const courses = sortCoursesServiceNowFirst(rawCourses);
  res.json({ success: true, categories, courses });
};

exports.getCourseDetails = async (req, res) => {
  const course = await Course.findOne({ _id: req.params.id, isPublished: true, isDeleted: false })
    .select('-price -priceLabel -currency')
    .populate('category', 'name slug');
  if (!course) {
    return res.status(404).json({ success: false, message: 'Course not found.' });
  }

  // Only expose public titles/metadata, never private fileAsset download IDs or locked video URLs
  const [notesPreview, lecturesPreview] = await Promise.all([
    CourseNote.find({ course: course._id, isDeleted: false })
      .select('title moduleName description orderIndex')
      .sort({ orderIndex: 1 }),
    RecordedLecture.find({ course: course._id, isDeleted: false })
      .select('title moduleName durationMinutes description isPreview orderIndex')
      .sort({ orderIndex: 1 }),
  ]);

  res.json({ success: true, course, notesPreview, lecturesPreview });
};

exports.getPortfolio = async (_req, res) => {
  const projects = await PortfolioProject.find({ isPublished: true, isDeleted: false }).sort({ createdAt: -1 });
  res.json({ success: true, projects });
};

exports.getBlogs = async (req, res) => {
  const filter = { isPublished: true, isDeleted: false };
  if (req.query.category && req.query.category !== 'All') {
    filter.category = String(req.query.category).trim();
  }
  if (req.query.search) {
    const q = String(req.query.search).trim();
    filter.$or = [
      { heading: { $regex: q, $options: 'i' } },
      { title: { $regex: q, $options: 'i' } },
      { metaDescription: { $regex: q, $options: 'i' } },
      { tags: { $regex: q, $options: 'i' } },
    ];
  }

  const blogs = await BlogPost.find(filter)
    .select('heading title slug metaDescription category tags coverImageFileId coverImageUrl authorName readTimeMinutes publishedAt createdAt')
    .sort({ publishedAt: -1, createdAt: -1 });

  res.json({ success: true, blogs });
};

exports.getBlogBySlug = async (req, res) => {
  const blog = await BlogPost.findOne({
    slug: String(req.params.slug || '').toLowerCase(),
    isPublished: true,
    isDeleted: false,
  });

  if (!blog) {
    return res.status(404).json({ success: false, message: 'Blog article not found.' });
  }

  const relatedPosts = await BlogPost.find({
    _id: { $ne: blog._id },
    isPublished: true,
    isDeleted: false,
  })
    .select('heading title slug metaDescription category coverImageFileId coverImageUrl authorName readTimeMinutes publishedAt')
    .sort({ publishedAt: -1 })
    .limit(3);

  res.json({ success: true, blog, relatedPosts });
};

exports.getJobs = async (req, res) => {
  const filter = { status: 'Open', isDeleted: false };
  if (req.query.department) {
    filter.department = req.query.department;
  }
  if (req.query.search) {
    filter.title = { $regex: String(req.query.search).trim(), $options: 'i' };
  }
  const jobs = await Job.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, jobs });
};

exports.applyForJob = async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, status: 'Open', isDeleted: false });
  if (!job) {
    return res.status(404).json({ success: false, message: 'Job opening not found or no longer accepting applications.' });
  }

  let resumeAsset = null;
  if (req.file) {
    resumeAsset = await persistUploadedFile(req.file, {
      category: 'resume',
      visibility: 'owner_or_admin',
      uploadedBy: req.user ? req.user._id : null,
    });
  }

  const application = await JobApplication.create({
    job: job._id,
    applicantUser: req.user ? req.user._id : null,
    fullName: req.body.fullName,
    email: req.body.email,
    phone: req.body.phone,
    experienceYears: req.body.experienceYears || '0-1 Years',
    portfolioUrl: req.body.portfolioUrl || '',
    coverLetter: req.body.coverLetter || '',
    resumeFileId: resumeAsset ? resumeAsset._id : null,
  });

  await sendJobApplicationConfirmationEmail({
    fullName: application.fullName,
    email: application.email,
    jobTitle: job.title,
  });
  await sendAdminNotificationEmail({
    subject: `New Job Application: ${job.title}`,
    heading: 'New Job Application Submitted',
    detailsHtml: `<p><strong>Candidate:</strong> ${application.fullName} (${application.email})</p><p><strong>Role:</strong> ${job.title}</p><p><strong>Experience:</strong> ${application.experienceYears}</p>`,
  });

  res.status(201).json({
    success: true,
    message: 'Your job application has been submitted successfully.',
    application,
  });
};

exports.submitClientEnquiry = async (req, res) => {
  let clientDoc = null;
  if (req.user && req.user.role === 'client') {
    clientDoc = await Client.findOne({ user: req.user._id, isDeleted: false });
  }

  const enquiry = await ClientEnquiry.create({
    client: clientDoc ? clientDoc._id : null,
    user: req.user ? req.user._id : null,
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone || '',
    companyName: req.body.companyName || clientDoc?.companyName || '',
    serviceType: req.body.serviceType || 'Software Development',
    budgetRange: req.body.budgetRange || 'To Be Discussed',
    timeline: req.body.timeline || 'Flexible',
    requirements: req.body.requirements,
  });

  await sendClientEnquiryConfirmationEmail({
    name: enquiry.name,
    email: enquiry.email,
    serviceType: enquiry.serviceType,
  });
  await sendAdminNotificationEmail({
    subject: `New Client Enquiry: ${enquiry.serviceType}`,
    heading: 'New Client Project Enquiry',
    detailsHtml: `<p><strong>Name:</strong> ${enquiry.name} (${enquiry.email})</p><p><strong>Company:</strong> ${enquiry.companyName || 'N/A'}</p><p><strong>Service:</strong> ${enquiry.serviceType}</p><p><strong>Requirements:</strong> ${enquiry.requirements}</p>`,
  });

  res.status(201).json({
    success: true,
    message: 'Your client enquiry has been recorded. Our engineering team will contact you shortly.',
    enquiry,
  });
};

exports.submitStudentEnquiry = async (req, res) => {
  let studentDoc = null;
  if (req.user && req.user.role === 'student') {
    studentDoc = await Student.findOne({ user: req.user._id, isDeleted: false });
  }

  const enquiry = await StudentEnquiry.create({
    student: studentDoc ? studentDoc._id : null,
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone || '',
    interestedProgram: req.body.interestedProgram || 'ServiceNow ITSM/ITOM Training',
    currentBackground: req.body.currentBackground || '',
    message: req.body.message,
  });

  await sendStudentEnquiryConfirmationEmail({
    name: enquiry.name,
    email: enquiry.email,
    interestedProgram: enquiry.interestedProgram,
  });
  await sendAdminNotificationEmail({
    subject: `New Student Enquiry: ${enquiry.interestedProgram}`,
    heading: 'New Student Counselling Enquiry',
    detailsHtml: `<p><strong>Name:</strong> ${enquiry.name} (${enquiry.email})</p><p><strong>Program:</strong> ${enquiry.interestedProgram}</p><p><strong>Message:</strong> ${enquiry.message}</p>`,
  });

  res.status(201).json({
    success: true,
    message: 'Your education enquiry has been received.',
    enquiry,
  });
};

exports.submitCareerSupport = async (req, res) => {
  const request = await CareerSupportRequest.create({
    user: req.user ? req.user._id : null,
    name: req.body.name,
    email: req.body.email,
    phone: req.body.phone || '',
    supportTopic: req.body.supportTopic || 'Resume Building & Reviews',
    serviceTier: 'Paid Career Support',
    details: req.body.details,
  });

  await sendCareerSupportConfirmationEmail({
    name: request.name,
    email: request.email,
    supportTopic: request.supportTopic,
  });
  await sendAdminNotificationEmail({
    subject: `Career Support Request: ${request.supportTopic}`,
    heading: 'New Career Support Request',
    detailsHtml: `<p><strong>Name:</strong> ${request.name} (${request.email})</p><p><strong>Topic:</strong> ${request.supportTopic}</p><p><strong>Details:</strong> ${request.details}</p>`,
  });

  res.status(201).json({
    success: true,
    message: 'Your career support request has been logged.',
    request,
  });
};

exports.submitResumeRequest = async (req, res) => {
  let resumeAsset = null;
  if (req.file) {
    resumeAsset = await persistUploadedFile(req.file, {
      category: 'resume',
      visibility: 'owner_or_admin',
      uploadedBy: req.user ? req.user._id : null,
    });
  }

  const record = await ResumeRequest.create({
    user: req.user ? req.user._id : null,
    fullName: req.body.fullName,
    email: req.body.email,
    phone: req.body.phone || '',
    targetRole: req.body.targetRole,
    experienceSummary: req.body.experienceSummary || '',
    resumeFileId: resumeAsset ? resumeAsset._id : null,
  });

  await sendAdminNotificationEmail({
    subject: `New Resume Submission: ${record.targetRole}`,
    heading: 'New Resume / Talent Pool Submission',
    detailsHtml: `<p><strong>Candidate:</strong> ${record.fullName} (${record.email})</p><p><strong>Target Role:</strong> ${record.targetRole}</p>`,
  });

  res.status(201).json({
    success: true,
    message: 'Your resume has been submitted to our talent review team.',
    record,
  });
};

exports.submitTechnicalProblem = async (req, res) => {
  const ticket = await TechnicalProblemRequest.create({
    user: req.user ? req.user._id : null,
    requesterRole: req.user ? req.user.role : 'guest',
    name: req.body.name || req.user?.name,
    email: req.body.email || req.user?.email,
    phone: req.body.phone || req.user?.phone || '',
    category: req.body.category || 'General Support',
    priority: req.body.priority || 'Medium',
    subject: req.body.subject,
    description: req.body.description,
  });

  await sendAdminNotificationEmail({
    subject: `Support Ticket [${ticket.priority}]: ${ticket.subject}`,
    heading: 'New Technical Support Request',
    detailsHtml: `<p><strong>From:</strong> ${ticket.name} (${ticket.email}) [${ticket.requesterRole}]</p><p><strong>Category:</strong> ${ticket.category}</p><p><strong>Description:</strong> ${ticket.description}</p>`,
  });

  res.status(201).json({
    success: true,
    message: 'Support ticket created successfully.',
    ticket,
  });
};
