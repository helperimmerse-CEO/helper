const CourseCategory = require('../models/CourseCategory');
const Course = require('../models/Course');
const CourseNote = require('../models/CourseNote');
const RecordedLecture = require('../models/RecordedLecture');
const LiveClass = require('../models/LiveClass');
const Enrollment = require('../models/Enrollment');
const Notification = require('../models/Notification');
const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');
const ClientEnquiry = require('../models/ClientEnquiry');
const StudentEnquiry = require('../models/StudentEnquiry');
const CareerSupportRequest = require('../models/CareerSupportRequest');
const ResumeRequest = require('../models/ResumeRequest');
const TechnicalProblemRequest = require('../models/TechnicalProblemRequest');
const PortfolioProject = require('../models/PortfolioProject');
const BlogPost = require('../models/BlogPost');
const Service = require('../models/Service');
const { persistUploadedFile } = require('../middleware/upload');
const { slugify, sortCoursesServiceNowFirst } = require('../utils/helpers');
const { sendLiveClassNotificationEmail } = require('../services/emailService');

// ---------------- COURSE CATEGORIES & COURSES ----------------

exports.listCategories = async (_req, res) => {
  const categories = await CourseCategory.find({ isDeleted: false }).sort({ name: 1 });
  res.json({ success: true, categories });
};

exports.createCategory = async (req, res) => {
  const category = await CourseCategory.create({
    name: req.body.name,
    slug: slugify(req.body.name),
    description: req.body.description || '',
  });
  res.status(201).json({ success: true, category });
};

exports.deleteCategory = async (req, res) => {
  await CourseCategory.findByIdAndUpdate(req.params.id, { isDeleted: true, isActive: false });
  res.json({ success: true, message: 'Category deleted.' });
};

exports.listCourses = async (_req, res) => {
  const rawCourses = await Course.find({ isDeleted: false }).populate('category', 'name').sort({ createdAt: -1 });
  const courses = sortCoursesServiceNowFirst(rawCourses);
  res.json({ success: true, courses });
};

exports.createCourse = async (req, res) => {
  const syllabus = Array.isArray(req.body.syllabus)
    ? req.body.syllabus
    : String(req.body.syllabus || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

  const course = await Course.create({
    title: req.body.title,
    slug: `${slugify(req.body.title)}-${Date.now().toString(36).slice(-4)}`,
    category: req.body.categoryId,
    shortDescription: req.body.shortDescription || '',
    description: req.body.description,
    level: req.body.level || 'All Levels',
    duration: req.body.duration || '8 Weeks',
    price: 0,
    priceLabel: 'Customized Pricing',
    instructorName: req.body.instructorName || 'HelperImmerse Senior Faculty',
    syllabus,
    isPublished: req.body.isPublished !== false,
  });

  res.status(201).json({ success: true, message: 'Course created.', course });
};

exports.updateCourse = async (req, res) => {
  const updates = { ...req.body };
  if (req.body.categoryId) updates.category = req.body.categoryId;
  if (typeof req.body.syllabus === 'string') {
    updates.syllabus = req.body.syllabus
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  const course = await Course.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });
  res.json({ success: true, message: 'Course updated.', course });
};

exports.deleteCourse = async (req, res) => {
  await Course.findByIdAndUpdate(req.params.id, { isDeleted: true, isPublished: false });
  res.json({ success: true, message: 'Course removed.' });
};

exports.getCourseMaterials = async (req, res) => {
  const [notes, lectures, liveClasses] = await Promise.all([
    CourseNote.find({ course: req.params.courseId, isDeleted: false })
      .populate('fileAsset', 'originalName mimeType size')
      .sort({ orderIndex: 1 }),
    RecordedLecture.find({ course: req.params.courseId, isDeleted: false })
      .populate('fileAsset', 'originalName mimeType size')
      .sort({ orderIndex: 1 }),
    LiveClass.find({ course: req.params.courseId, isDeleted: false }).sort({ scheduledAt: 1 }),
  ]);
  res.json({ success: true, notes, lectures, liveClasses });
};

exports.addCourseNote = async (req, res) => {
  let fileAsset = null;
  if (req.file) {
    fileAsset = await persistUploadedFile(req.file, {
      category: req.file.mimetype === 'application/pdf' ? 'course_pdf' : 'course_note',
      visibility: 'enrolled_course',
      course: req.params.courseId,
      uploadedBy: req.user._id,
    });
  }

  const note = await CourseNote.create({
    course: req.params.courseId,
    title: req.body.title,
    moduleName: req.body.moduleName || 'Core Module',
    description: req.body.description || '',
    contentMarkdown: req.body.contentMarkdown || '',
    fileAsset: fileAsset ? fileAsset._id : null,
    orderIndex: Number(req.body.orderIndex || 0),
    uploadedBy: req.user._id,
  });

  res.status(201).json({ success: true, message: 'Course note / PDF added.', note });
};

exports.addRecordedLecture = async (req, res) => {
  let fileAsset = null;
  if (req.file) {
    fileAsset = await persistUploadedFile(req.file, {
      category: 'lecture_video',
      visibility: 'enrolled_course',
      course: req.params.courseId,
      uploadedBy: req.user._id,
    });
  }

  const lecture = await RecordedLecture.create({
    course: req.params.courseId,
    title: req.body.title,
    moduleName: req.body.moduleName || 'Core Lectures',
    description: req.body.description || '',
    durationMinutes: Number(req.body.durationMinutes || 45),
    videoUrl: req.body.videoUrl || '',
    fileAsset: fileAsset ? fileAsset._id : null,
    isPreview: req.body.isPreview === 'true' || req.body.isPreview === true,
    orderIndex: Number(req.body.orderIndex || 0),
    uploadedBy: req.user._id,
  });

  res.status(201).json({ success: true, message: 'Recorded lecture added.', lecture });
};

// ---------------- LIVE CLASSES ----------------

exports.listLiveClasses = async (_req, res) => {
  const liveClasses = await LiveClass.find({ isDeleted: false })
    .populate('course', 'title')
    .sort({ scheduledAt: 1 });
  res.json({ success: true, liveClasses });
};

exports.createLiveClass = async (req, res) => {
  const liveClass = await LiveClass.create({
    course: req.body.courseId || null,
    title: req.body.title,
    description: req.body.description || '',
    instructorName: req.body.instructorName || 'HelperImmerse Mentor',
    platform: req.body.platform || 'Zoom',
    isFreeDemo: req.body.isFreeDemo === true || req.body.isFreeDemo === 'true',
    scheduledAt: req.body.scheduledAt,
    durationMinutes: Number(req.body.durationMinutes || 60),
    meetingLink: req.body.meetingLink || '',
    meetingId: req.body.meetingId || '',
    passcode: req.body.passcode || '',
    status: req.body.status || 'Scheduled',
    createdBy: req.user._id,
  });

  if (req.body.notifyStudents && req.body.courseId) {
    const course = await Course.findById(req.body.courseId);
    const activeEnrollments = await Enrollment.find({
      course: req.body.courseId,
      accessStatus: { $in: ['active', 'completed'] },
      isDeleted: false,
    }).populate({ path: 'student', populate: { path: 'user', select: 'name email' } });

    const capped = activeEnrollments.slice(0, 20);
    for (const enr of capped) {
      if (enr.student?.user) {
        await Notification.create({
          title: `Live Zoom Class: ${liveClass.title}`,
          message: `Scheduled for ${new Date(liveClass.scheduledAt).toLocaleString()} (${course?.title || 'Course'}).`,
          type: 'live_class',
          targetAudience: 'individual',
          recipientUser: enr.student.user._id,
          createdBy: req.user._id,
        });
        await sendLiveClassNotificationEmail({
          name: enr.student.user.name,
          email: enr.student.user.email,
          courseTitle: course?.title || 'HelperImmerse Course',
          classTitle: liveClass.title,
          scheduledAt: liveClass.scheduledAt,
          meetingLink: liveClass.meetingLink,
        });
      }
    }
  }

  res.status(201).json({ success: true, message: 'Live Zoom class scheduled.', liveClass });
};

exports.updateLiveClass = async (req, res) => {
  const liveClass = await LiveClass.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!liveClass) return res.status(404).json({ success: false, message: 'Live class not found.' });
  res.json({ success: true, message: 'Live class updated.', liveClass });
};

exports.deleteLiveClass = async (req, res) => {
  await LiveClass.findByIdAndUpdate(req.params.id, { isDeleted: true });
  res.json({ success: true, message: 'Live class removed.' });
};

exports.deleteCourseNote = async (req, res) => {
  await CourseNote.findByIdAndUpdate(req.params.noteId, { isDeleted: true });
  res.json({ success: true, message: 'Course note / PDF removed.' });
};

exports.deleteRecordedLecture = async (req, res) => {
  await RecordedLecture.findByIdAndUpdate(req.params.lectureId, { isDeleted: true });
  res.json({ success: true, message: 'Recorded lecture removed.' });
};

// ---------------- JOBS & APPLICATIONS ----------------

exports.listJobs = async (_req, res) => {
  const jobs = await Job.find({ isDeleted: false }).sort({ createdAt: -1 });
  res.json({ success: true, jobs });
};

exports.createJob = async (req, res) => {
  const toList = (val) =>
    Array.isArray(val)
      ? val
      : String(val || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);

  const job = await Job.create({
    title: req.body.title,
    slug: `${slugify(req.body.title)}-${Date.now().toString(36).slice(-4)}`,
    department: req.body.department,
    location: req.body.location || 'Remote / India',
    employmentType: req.body.employmentType || 'Full-Time',
    experienceLevel: req.body.experienceLevel || '1-4 Years',
    salaryRange: req.body.salaryRange || 'Competitive',
    description: req.body.description,
    requirements: toList(req.body.requirements),
    responsibilities: toList(req.body.responsibilities),
    skills: Array.isArray(req.body.skills)
      ? req.body.skills
      : String(req.body.skills || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
    status: req.body.status || 'Open',
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, message: 'Job published.', job });
};

exports.updateJob = async (req, res) => {
  const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
  res.json({ success: true, message: 'Job updated.', job });
};

exports.deleteJob = async (req, res) => {
  await Job.findByIdAndUpdate(req.params.id, { isDeleted: true, status: 'Closed' });
  res.json({ success: true, message: 'Job deleted.' });
};

exports.listJobApplications = async (_req, res) => {
  const applications = await JobApplication.find({ isDeleted: false })
    .populate('job', 'title department')
    .populate('resumeFileId', 'originalName size')
    .sort({ createdAt: -1 });
  res.json({ success: true, applications });
};

exports.updateJobApplication = async (req, res) => {
  const app = await JobApplication.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status, adminNotes: req.body.adminNotes },
    { new: true }
  );
  if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
  res.json({ success: true, message: 'Application status updated.', application: app });
};

// ---------------- ENQUIRIES & SUPPORT ----------------

exports.listAllEnquiries = async (_req, res) => {
  const [clientEnquiries, studentEnquiries, careerSupport, resumeRequests, technicalSupport] = await Promise.all([
    ClientEnquiry.find({ isDeleted: false })
      .populate({ path: 'assignedEmployee', populate: { path: 'user', select: 'name email' } })
      .sort({ createdAt: -1 }),
    StudentEnquiry.find({ isDeleted: false }).sort({ createdAt: -1 }),
    CareerSupportRequest.find({ isDeleted: false }).sort({ createdAt: -1 }),
    ResumeRequest.find({ isDeleted: false }).populate('resumeFileId', 'originalName').sort({ createdAt: -1 }),
    TechnicalProblemRequest.find({ isDeleted: false })
      .populate({ path: 'assignedEmployee', populate: { path: 'user', select: 'name email' } })
      .sort({ createdAt: -1 }),
  ]);

  res.json({
    success: true,
    clientEnquiries,
    studentEnquiries,
    careerSupport,
    resumeRequests,
    technicalSupport,
  });
};

exports.updateEnquiryRecord = async (req, res) => {
  const { kind, id } = req.params;
  const modelMap = {
    client: ClientEnquiry,
    student: StudentEnquiry,
    career: CareerSupportRequest,
    resume: ResumeRequest,
    technical: TechnicalProblemRequest,
  };
  const Model = modelMap[kind];
  if (!Model) return res.status(400).json({ success: false, message: 'Invalid enquiry type.' });

  const updated = await Model.findByIdAndUpdate(id, req.body, { new: true });
  if (!updated) return res.status(404).json({ success: false, message: 'Record not found.' });
  res.json({ success: true, message: 'Record updated.', record: updated });
};

// ---------------- PORTFOLIO & SERVICES ----------------

exports.listPortfolio = async (_req, res) => {
  const projects = await PortfolioProject.find({ isDeleted: false }).sort({ createdAt: -1 });
  res.json({ success: true, projects });
};

exports.createPortfolioProject = async (req, res) => {
  const imageFile = req.files?.image?.[0] || req.file || null;
  const pdfFile = req.files?.pdf?.[0] || null;

  let imageAsset = null;
  if (imageFile) {
    imageAsset = await persistUploadedFile(imageFile, {
      category: 'project_image',
      visibility: 'public',
      uploadedBy: req.user._id,
    });
  }

  let pdfAsset = null;
  if (pdfFile) {
    pdfAsset = await persistUploadedFile(pdfFile, {
      category: 'portfolio_pdf',
      visibility: 'public',
      uploadedBy: req.user._id,
    });
  }

  const project = await PortfolioProject.create({
    title: req.body.title,
    slug: `${slugify(req.body.title)}-${Date.now().toString(36).slice(-4)}`,
    category: req.body.category || 'Enterprise Software',
    clientSector: req.body.clientSector || 'Enterprise IT',
    duration: req.body.duration || '8 Weeks',
    outcomeMetrics: req.body.outcomeMetrics || '',
    summary: req.body.summary,
    architectureNotes: req.body.architectureNotes || '',
    technologies: Array.isArray(req.body.technologies)
      ? req.body.technologies
      : String(req.body.technologies || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
    imageFileId: imageAsset ? imageAsset._id : null,
    imageUrl: imageAsset ? `/api/files/public/${imageAsset._id}` : req.body.imageUrl || '',
    caseStudyPdfFileId: pdfAsset ? pdfAsset._id : null,
    caseStudyPdfName: pdfAsset ? pdfAsset.originalName : '',
    liveUrl: req.body.liveUrl || '',
    isPublished: req.body.isPublished !== 'false' && req.body.isPublished !== false,
  });

  res.status(201).json({ success: true, message: 'Portfolio project added.', project });
};

exports.deletePortfolioProject = async (req, res) => {
  await PortfolioProject.findByIdAndUpdate(req.params.id, { isDeleted: true, isPublished: false });
  res.json({ success: true, message: 'Portfolio project deleted.' });
};

exports.updatePortfolioProject = async (req, res) => {
  const updates = { ...req.body };
  if (typeof req.body.technologies === 'string') {
    updates.technologies = req.body.technologies
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  const project = await PortfolioProject.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!project) return res.status(404).json({ success: false, message: 'Portfolio project not found.' });
  res.json({ success: true, message: 'Portfolio project updated.', project });
};

exports.listServices = async (_req, res) => {
  const services = await Service.find({ isDeleted: false }).sort({ orderIndex: 1, createdAt: 1 });
  res.json({ success: true, services });
};

exports.createService = async (req, res) => {
  const toArr = (v) =>
    Array.isArray(v)
      ? v
      : String(v || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

  const service = await Service.create({
    title: req.body.title,
    slug: `${slugify(req.body.title)}-${Date.now().toString(36).slice(-4)}`,
    category: req.body.category || 'Engineering',
    shortDescription: req.body.shortDescription,
    fullDescription: req.body.fullDescription || req.body.shortDescription,
    deliverables: toArr(req.body.deliverables),
    technologies: toArr(req.body.technologies),
    iconName: req.body.iconName || 'Code2',
    orderIndex: Number(req.body.orderIndex || 1),
    isActive: req.body.isActive !== false,
  });

  res.status(201).json({ success: true, message: 'Service created.', service });
};

exports.updateService = async (req, res) => {
  const updates = { ...req.body };
  ['deliverables', 'technologies'].forEach((field) => {
    if (typeof req.body[field] === 'string') {
      updates[field] = req.body[field]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  });
  const service = await Service.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!service) return res.status(404).json({ success: false, message: 'Service not found.' });
  res.json({ success: true, message: 'Service updated.', service });
};

exports.deleteService = async (req, res) => {
  await Service.findByIdAndUpdate(req.params.id, { isDeleted: true, isActive: false });
  res.json({ success: true, message: 'Service deleted.' });
};

// ---------------- BLOG MANAGEMENT ----------------

function computeReadTime(content) {
  const words = String(content || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

exports.listBlogs = async (_req, res) => {
  const blogs = await BlogPost.find({ isDeleted: false }).sort({ createdAt: -1 });
  res.json({ success: true, blogs });
};

exports.createBlog = async (req, res) => {
  let imageAsset = null;
  if (req.file) {
    imageAsset = await persistUploadedFile(req.file, {
      category: 'project_image',
      visibility: 'public',
      uploadedBy: req.user._id,
    });
  }

  const rawSlug = slugify(req.body.slug || req.body.heading || req.body.title);
  const existingSlug = await BlogPost.findOne({ slug: rawSlug });
  const finalSlug = existingSlug ? `${rawSlug}-${Date.now().toString(36).slice(-4)}` : rawSlug;

  const isPublished = req.body.isPublished !== 'false' && req.body.isPublished !== false;
  const tags = Array.isArray(req.body.tags)
    ? req.body.tags
    : String(req.body.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

  const blog = await BlogPost.create({
    heading: req.body.heading,
    title: req.body.title || req.body.heading,
    slug: finalSlug,
    metaDescription: req.body.metaDescription,
    category: req.body.category || 'ServiceNow',
    tags,
    content: req.body.content,
    coverImageFileId: imageAsset ? imageAsset._id : null,
    coverImageUrl: imageAsset ? `/api/files/public/${imageAsset._id}` : req.body.coverImageUrl || '',
    authorName: req.body.authorName || req.user?.name || 'Laxmi Sharma',
    readTimeMinutes: Number(req.body.readTimeMinutes) || computeReadTime(req.body.content),
    isPublished,
    publishedAt: isPublished ? new Date() : null,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, message: isPublished ? 'Blog published.' : 'Blog draft saved.', blog });
};

exports.updateBlog = async (req, res) => {
  const existing = await BlogPost.findOne({ _id: req.params.id, isDeleted: false });
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Blog article not found.' });
  }

  let imageAsset = null;
  if (req.file) {
    imageAsset = await persistUploadedFile(req.file, {
      category: 'project_image',
      visibility: 'public',
      uploadedBy: req.user._id,
    });
  }

  if (req.body.heading !== undefined) existing.heading = req.body.heading;
  if (req.body.title !== undefined) existing.title = req.body.title;
  if (req.body.slug !== undefined && req.body.slug.trim()) {
    const cleanSlug = slugify(req.body.slug);
    if (cleanSlug && cleanSlug !== existing.slug) {
      const conflict = await BlogPost.findOne({ slug: cleanSlug, _id: { $ne: existing._id } });
      existing.slug = conflict ? `${cleanSlug}-${Date.now().toString(36).slice(-4)}` : cleanSlug;
    }
  }
  if (req.body.metaDescription !== undefined) existing.metaDescription = req.body.metaDescription;
  if (req.body.category !== undefined) existing.category = req.body.category;
  if (req.body.tags !== undefined) {
    existing.tags = Array.isArray(req.body.tags)
      ? req.body.tags
      : String(req.body.tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);
  }
  if (req.body.content !== undefined) {
    existing.content = req.body.content;
    if (!req.body.readTimeMinutes) {
      existing.readTimeMinutes = computeReadTime(req.body.content);
    }
  }
  if (req.body.readTimeMinutes) existing.readTimeMinutes = Number(req.body.readTimeMinutes);
  if (req.body.authorName !== undefined) existing.authorName = req.body.authorName;
  if (imageAsset) {
    existing.coverImageFileId = imageAsset._id;
    existing.coverImageUrl = `/api/files/public/${imageAsset._id}`;
  } else if (req.body.coverImageUrl !== undefined) {
    existing.coverImageUrl = req.body.coverImageUrl;
  }

  if (req.body.isPublished !== undefined) {
    const nextPub = req.body.isPublished !== 'false' && req.body.isPublished !== false;
    if (nextPub && !existing.publishedAt) {
      existing.publishedAt = new Date();
    }
    existing.isPublished = nextPub;
  }

  await existing.save();
  res.json({ success: true, message: 'Blog article updated.', blog: existing });
};

exports.deleteBlog = async (req, res) => {
  await BlogPost.findByIdAndUpdate(req.params.id, { isDeleted: true, isPublished: false });
  res.json({ success: true, message: 'Blog article deleted.' });
};
