const User = require('../models/User');
const Employee = require('../models/Employee');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Enrollment = require('../models/Enrollment');
const CourseNote = require('../models/CourseNote');
const RecordedLecture = require('../models/RecordedLecture');
const LiveClass = require('../models/LiveClass');
const Notification = require('../models/Notification');
const FileAsset = require('../models/FileAsset');
const TechnicalProblemRequest = require('../models/TechnicalProblemRequest');
const { sendAdminNotificationEmail } = require('../services/emailService');

async function getEmployeeProfile(userId) {
  return Employee.findOne({ user: userId, isDeleted: false });
}

exports.getDashboard = async (req, res) => {
  const employee = await getEmployeeProfile(req.user._id);
  if (!employee) {
    return res.status(404).json({ success: false, message: 'Employee profile not found.' });
  }

  const enrollments = await Enrollment.find({ employee: employee._id, isDeleted: false })
    .populate({ path: 'course', select: '-price -priceLabel -currency', populate: { path: 'category', select: 'name' } })
    .sort({ createdAt: -1 });

  const activeCourseIds = enrollments
    .filter((e) => ['active', 'completed'].includes(e.accessStatus))
    .map((e) => e.course?._id)
    .filter(Boolean);

  const [projects, tasks, notifications, documents, liveClasses, supportRequests] = await Promise.all([
    Project.find({ assignedEmployees: employee._id, isDeleted: false })
      .populate({ path: 'client', populate: { path: 'user', select: 'name email' } })
      .sort({ createdAt: -1 }),
    Task.find({ assignedTo: employee._id, isDeleted: false })
      .populate('project', 'title projectCode status')
      .sort({ dueDate: 1, createdAt: -1 }),
    Notification.find({
      isDeleted: false,
      $or: [
        { targetAudience: 'all' },
        { targetAudience: 'employee' },
        { targetAudience: 'individual', recipientUser: req.user._id },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(20),
    FileAsset.find({
      isDeleted: false,
      $or: [
        { visibility: { $in: ['authenticated', 'public'] } },
        ...(activeCourseIds.length > 0
          ? [{ visibility: 'enrolled_course', course: { $in: activeCourseIds } }]
          : []),
      ],
    })
      .select('originalName mimeType size category createdAt')
      .sort({ createdAt: -1 })
      .limit(25),
    activeCourseIds.length > 0
      ? LiveClass.find({ course: { $in: activeCourseIds }, isDeleted: false, status: { $ne: 'Cancelled' } })
          .populate('course', 'title')
          .sort({ scheduledAt: 1 })
      : Promise.resolve([]),
    TechnicalProblemRequest.find({ user: req.user._id, isDeleted: false }).sort({ createdAt: -1 }),
  ]);

  res.json({
    success: true,
    user: req.user.toJSON(),
    employee,
    enrollments,
    liveClasses,
    projects,
    tasks,
    notifications,
    documents,
    supportRequests,
  });
};

exports.getAssignedCourseContent = async (req, res) => {
  const employee = await getEmployeeProfile(req.user._id);
  if (!employee) {
    return res.status(404).json({ success: false, message: 'Employee profile not found.' });
  }

  const enrollment = await Enrollment.findOne({
    employee: employee._id,
    course: req.params.courseId,
    isDeleted: false,
  }).populate({ path: 'course', select: '-price -priceLabel -currency' });

  if (!enrollment || !['active', 'completed'].includes(enrollment.accessStatus)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only courses explicitly assigned to you by Administration are accessible.',
    });
  }

  const [notes, lectures, liveClasses] = await Promise.all([
    CourseNote.find({ course: req.params.courseId, isDeleted: false })
      .populate('fileAsset', 'originalName mimeType size')
      .sort({ orderIndex: 1 }),
    RecordedLecture.find({ course: req.params.courseId, isDeleted: false })
      .populate('fileAsset', 'originalName mimeType size')
      .sort({ orderIndex: 1 }),
    LiveClass.find({ course: req.params.courseId, isDeleted: false }).sort({ scheduledAt: 1 }),
  ]);

  res.json({ success: true, enrollment, notes, lectures, liveClasses });
};

exports.markLectureComplete = async (req, res) => {
  const employee = await getEmployeeProfile(req.user._id);
  if (!employee) {
    return res.status(404).json({ success: false, message: 'Employee profile not found.' });
  }

  const enrollment = await Enrollment.findOne({
    employee: employee._id,
    course: req.params.courseId,
    accessStatus: { $in: ['active', 'completed'] },
    isDeleted: false,
  });

  if (!enrollment) {
    return res.status(403).json({ success: false, message: 'Assigned course access required.' });
  }

  const lectureId = req.params.lectureId;
  if (!enrollment.completedLectureIds.some((id) => id.toString() === lectureId)) {
    enrollment.completedLectureIds.push(lectureId);
  }

  const totalLectures = await RecordedLecture.countDocuments({ course: req.params.courseId, isDeleted: false });
  if (totalLectures > 0) {
    enrollment.progressPercent = Math.min(
      100,
      Math.round((enrollment.completedLectureIds.length / totalLectures) * 100)
    );
    if (enrollment.progressPercent === 100) {
      enrollment.accessStatus = 'completed';
    }
  }

  await enrollment.save();
  res.json({ success: true, enrollment });
};

exports.updateProfile = async (req, res) => {
  const employee = await getEmployeeProfile(req.user._id);
  if (!employee) {
    return res.status(404).json({ success: false, message: 'Employee profile not found.' });
  }

  const { phone, skills, bio } = req.body;
  if (phone !== undefined) {
    await User.findByIdAndUpdate(req.user._id, { phone: String(phone).trim() });
  }
  if (bio !== undefined) employee.bio = bio;
  if (skills !== undefined) {
    employee.skills = Array.isArray(skills)
      ? skills
      : String(skills)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
  }

  await employee.save();
  const updatedUser = await User.findById(req.user._id);
  res.json({ success: true, message: 'Employee profile updated.', user: updatedUser.toJSON(), employee });
};

exports.updateTask = async (req, res) => {
  const employee = await getEmployeeProfile(req.user._id);
  const task = await Task.findOne({ _id: req.params.taskId, assignedTo: employee._id, isDeleted: false });
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found or not assigned to you.' });
  }

  const { status, progressPercent, workLogNotes } = req.body;
  if (status) task.status = status;
  if (progressPercent !== undefined) task.progressPercent = Math.min(100, Math.max(0, Number(progressPercent)));
  if (workLogNotes !== undefined) task.workLogNotes = workLogNotes;

  await task.save();
  res.json({ success: true, message: 'Task updated.', task });
};

exports.postProjectMessage = async (req, res) => {
  const employee = await getEmployeeProfile(req.user._id);
  const project = await Project.findOne({
    _id: req.params.projectId,
    assignedEmployees: employee._id,
    isDeleted: false,
  });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found or not assigned to you.' });
  }

  project.communicationLogs.push({
    senderName: req.user.name,
    senderRole: 'employee',
    message: req.body.message,
  });
  await project.save();

  res.json({ success: true, message: 'Project update posted.', project });
};

exports.createSupportTicket = async (req, res) => {
  const ticket = await TechnicalProblemRequest.create({
    user: req.user._id,
    requesterRole: 'employee',
    name: req.user.name,
    email: req.user.email,
    phone: req.user.phone || '',
    category: req.body.category || 'General Support',
    priority: req.body.priority || 'Medium',
    subject: req.body.subject,
    description: req.body.description,
  });

  await sendAdminNotificationEmail({
    subject: `Employee Support Request: ${ticket.subject}`,
    heading: 'New Internal Support Request',
    detailsHtml: `<p><strong>Employee:</strong> ${req.user.name} (${req.user.email})</p><p>${ticket.description}</p>`,
  });

  res.status(201).json({ success: true, message: 'Support request submitted.', ticket });
};
