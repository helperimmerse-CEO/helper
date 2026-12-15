const User = require('../models/User');
const Student = require('../models/Student');
const Client = require('../models/Client');
const Employee = require('../models/Employee');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Payment = require('../models/Payment');
const JobApplication = require('../models/JobApplication');
const ClientEnquiry = require('../models/ClientEnquiry');
const StudentEnquiry = require('../models/StudentEnquiry');
const CareerSupportRequest = require('../models/CareerSupportRequest');
const ResumeRequest = require('../models/ResumeRequest');
const TechnicalProblemRequest = require('../models/TechnicalProblemRequest');
const Project = require('../models/Project');
const Task = require('../models/Task');
const DemoRequest = require('../models/DemoRequest');
const Notification = require('../models/Notification');
const AdminSetting = require('../models/AdminSetting');
const { generateCode, getPagination } = require('../utils/helpers');
const { persistUploadedFile } = require('../middleware/upload');
const { appendProjectConversationEntry } = require('../utils/projectMessages');
const {
  sendEmployeeOnboardingEmail,
  sendPaymentApprovedEmail,
  sendPaymentRejectedEmail,
  sendCourseEnrollmentEmail,
} = require('../services/emailService');

exports.getOverview = async (_req, res) => {
  const [
    totalStudents,
    totalClients,
    totalEmployees,
    totalCourses,
    totalEnrollments,
    approvedPaymentsCount,
    pendingPaymentsCount,
    jobApplicationsCount,
    newClientEnquiries,
    newStudentEnquiries,
    newCareerSupport,
    newResumeRequests,
    pendingSupportRequests,
    requestsByMonth,
    paymentBreakdown,
  ] = await Promise.all([
    Student.countDocuments({ isDeleted: false }),
    Client.countDocuments({ isDeleted: false }),
    Employee.countDocuments({ isDeleted: false }),
    Course.countDocuments({ isDeleted: false }),
    Enrollment.countDocuments({ isDeleted: false }),
    Payment.countDocuments({ status: 'Approved', isDeleted: false }),
    Payment.countDocuments({ status: { $in: ['Pending', 'Under Review'] }, isDeleted: false }),
    JobApplication.countDocuments({ isDeleted: false }),
    ClientEnquiry.countDocuments({ status: 'New', isDeleted: false }),
    StudentEnquiry.countDocuments({ status: 'New', isDeleted: false }),
    CareerSupportRequest.countDocuments({ status: 'New', isDeleted: false }),
    ResumeRequest.countDocuments({ status: 'New', isDeleted: false }),
    TechnicalProblemRequest.countDocuments({ status: { $in: ['Open', 'In Progress'] }, isDeleted: false }),
    Payment.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          approvedCount: { $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, 1, 0] } },
          requests: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
    Payment.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const chartTrend = requestsByMonth.map((item) => ({
    label: `${monthNames[(item._id.month || 1) - 1]} ${item._id.year}`,
    approvedCount: item.approvedCount,
    requests: item.requests,
  }));

  res.json({
    success: true,
    metrics: {
      totalStudents,
      totalClients,
      totalEmployees,
      totalCourses,
      totalEnrollments,
      approvedPayments: approvedPaymentsCount,
      pendingPayments: pendingPaymentsCount,
      jobApplications: jobApplicationsCount,
      newEnquiries: newClientEnquiries + newStudentEnquiries + newCareerSupport + newResumeRequests,
      pendingSupportRequests,
    },
    analytics: {
      chartTrend,
      paymentBreakdown: paymentBreakdown.map((p) => ({ status: p._id, count: p.count })),
      enquiryBreakdown: [
        { name: 'Client Enquiries', value: newClientEnquiries },
        { name: 'Student Enquiries', value: newStudentEnquiries },
        { name: 'Career Support', value: newCareerSupport },
        { name: 'Resume Requests', value: newResumeRequests },
      ],
    },
  });
};

// ---------------- USER MANAGEMENT ----------------

exports.listUsers = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { isDeleted: false };

  if (req.query.role) {
    filter.role = req.query.role;
  }
  if (req.query.status) {
    filter.status = req.query.status;
  }
  if (req.query.search) {
    const q = String(req.query.search).trim();
    filter.$or = [{ name: { $regex: q, $options: 'i' } }, { email: { $regex: q, $options: 'i' } }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({ success: true, users, total, page, totalPages: Math.ceil(total / limit) });
};

exports.createUser = async (req, res) => {
  const { name, email, password, role, phone, permissions, companyName, department, designation, experienceYears } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();

  // Only super_admin can create admin or super_admin accounts
  if ((role === 'admin' || role === 'super_admin') && req.user.role !== 'super_admin') {
    return res.status(403).json({
      success: false,
      message: 'Only a Super Admin can create additional Admin accounts.',
    });
  }

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ success: false, message: 'A user with this email already exists.' });
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    role,
    phone: phone || '',
    permissions: Array.isArray(permissions) ? permissions : [],
    status: 'active',
  });

  if (role === 'student') {
    await Student.create({ user: user._id, studentCode: generateCode('HI-STU') });
  } else if (role === 'client') {
    await Client.create({
      user: user._id,
      clientCode: generateCode('HI-CLI'),
      companyName: companyName || `${name} Enterprises`,
    });
  } else if (role === 'employee') {
    const emp = await Employee.create({
      user: user._id,
      employeeCode: generateCode('HI-EMP'),
      department: department || 'Engineering',
      designation: designation || 'Software Engineer',
      experienceYears: experienceYears || '0-1 Years',
    });
    await sendEmployeeOnboardingEmail({
      name: user.name,
      email: user.email,
      employeeCode: emp.employeeCode,
      department: emp.department,
      designation: emp.designation,
      temporaryPassword: password,
    });
  }

  res.status(201).json({ success: true, message: `User (${role}) created successfully.`, user: user.toJSON() });
};

exports.updateUser = async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, isDeleted: false });
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  if (user.role === 'super_admin' && req.user.role !== 'super_admin') {
    return res.status(403).json({ success: false, message: 'Cannot modify a Super Admin account.' });
  }

  const { name, phone, status, permissions } = req.body;
  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (status) user.status = status;
  if (Array.isArray(permissions)) user.permissions = permissions;

  await user.save();
  res.json({ success: true, message: 'User updated.', user: user.toJSON() });
};

exports.resetUserPassword = async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, isDeleted: false });
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  if (user.role === 'super_admin' && req.user.role !== 'super_admin') {
    return res.status(403).json({ success: false, message: 'Forbidden.' });
  }

  user.password = req.body.newPassword;
  await user.save();
  res.json({ success: true, message: 'Password reset successfully.' });
};

exports.deleteUser = async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, isDeleted: false });
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }
  if (user.role === 'super_admin') {
    return res.status(403).json({ success: false, message: 'Super Admin accounts cannot be deleted.' });
  }

  user.isDeleted = true;
  user.status = 'inactive';
  await user.save();
  res.json({ success: true, message: 'User deactivated and archived.' });
};

// ---------------- STUDENT MANAGEMENT ----------------

exports.listStudents = async (_req, res) => {
  const students = await Student.find({ isDeleted: false })
    .populate('user', 'name email phone status createdAt')
    .sort({ createdAt: -1 });
  const enrollments = await Enrollment.find({ student: { $ne: null }, isDeleted: false }).populate('course', 'title');

  const enrollmentsByStudent = {};
  enrollments.forEach((e) => {
    if (!e.student) return;
    const sid = e.student.toString();
    if (!enrollmentsByStudent[sid]) enrollmentsByStudent[sid] = [];
    enrollmentsByStudent[sid].push(e);
  });

  const data = students.map((s) => ({
    ...s.toObject(),
    enrollments: enrollmentsByStudent[s._id.toString()] || [],
  }));

  res.json({ success: true, students: data });
};

exports.assignCourseToStudent = async (req, res) => {
  const { studentId, courseId, accessStatus } = req.body;
  const student = await Student.findById(studentId).populate('user', 'name email');
  const course = await Course.findById(courseId);

  if (!student || !course) {
    return res.status(404).json({ success: false, message: 'Student or course not found.' });
  }

  let enrollment = await Enrollment.findOne({ student: student._id, course: course._id, isDeleted: false });
  if (!enrollment) {
    enrollment = await Enrollment.create({
      student: student._id,
      course: course._id,
      accessStatus: accessStatus || 'active',
      approvedBy: req.user._id,
      assignments: [{ title: `${course.title} — Core Practical Assessment`, status: 'Assigned' }],
    });
  } else {
    enrollment.accessStatus = accessStatus || 'active';
    enrollment.approvedBy = req.user._id;
    await enrollment.save();
  }

  await Notification.create({
    title: 'Course Access Granted',
    message: `An administrator granted you access to "${course.title}".`,
    type: 'course',
    targetAudience: 'individual',
    recipientUser: student.user._id,
    createdBy: req.user._id,
  });

  await sendCourseEnrollmentEmail({
    name: student.user.name,
    email: student.user.email,
    courseTitle: course.title,
    status: enrollment.accessStatus,
  });

  res.json({ success: true, message: 'Course assignment updated.', enrollment });
};

exports.updateEnrollmentAccess = async (req, res) => {
  const enrollment = await Enrollment.findById(req.params.id);
  if (!enrollment) {
    return res.status(404).json({ success: false, message: 'Enrollment not found.' });
  }
  enrollment.accessStatus = req.body.accessStatus;
  enrollment.approvedBy = req.user._id;
  await enrollment.save();
  res.json({ success: true, message: 'Enrollment access updated.', enrollment });
};

// ---------------- CLIENT & PROJECT MANAGEMENT ----------------

exports.listClients = async (_req, res) => {
  const clients = await Client.find({ isDeleted: false })
    .populate('user', 'name email phone status')
    .populate({ path: 'assignedEmployee', populate: { path: 'user', select: 'name email' } })
    .sort({ createdAt: -1 });
  res.json({ success: true, clients });
};

exports.assignEmployeeToClient = async (req, res) => {
  const client = await Client.findByIdAndUpdate(
    req.params.id,
    { assignedEmployee: req.body.employeeId || null },
    { new: true }
  ).populate({ path: 'assignedEmployee', populate: { path: 'user', select: 'name email' } });

  if (!client) {
    return res.status(404).json({ success: false, message: 'Client not found.' });
  }
  res.json({ success: true, message: 'Assigned employee updated.', client });
};

exports.listProjects = async (_req, res) => {
  const projects = await Project.find({ isDeleted: false })
    .populate({ path: 'client', populate: { path: 'user', select: 'name email' } })
    .populate({ path: 'assignedEmployees', populate: { path: 'user', select: 'name email' } })
    .populate('documentFileIds', 'originalName mimeType size')
    .sort({ createdAt: -1 });
  res.json({ success: true, projects });
};

exports.createProject = async (req, res) => {
  let assignedEmployeeIds = [];
  if (Array.isArray(req.body.assignedEmployeeIds)) {
    assignedEmployeeIds = req.body.assignedEmployeeIds.filter(Boolean);
  } else if (typeof req.body.assignedEmployeeIds === 'string' && req.body.assignedEmployeeIds.trim()) {
    try {
      const parsed = JSON.parse(req.body.assignedEmployeeIds);
      if (Array.isArray(parsed)) assignedEmployeeIds = parsed.filter(Boolean);
    } catch {
      assignedEmployeeIds = req.body.assignedEmployeeIds
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  const project = await Project.create({
    title: req.body.title,
    projectCode: generateCode('HI-PRJ'),
    client: req.body.clientId || null,
    assignedEmployees: assignedEmployeeIds,
    serviceType: req.body.serviceType || 'Web Application Development',
    description: req.body.description,
    requirementsSummary: req.body.requirementsSummary || '',
    status: req.body.status || 'Scoping',
    targetEndDate: req.body.targetEndDate || null,
  });

  if (Array.isArray(req.files) && req.files.length > 0) {
    const savedDocs = [];
    for (const file of req.files) {
      const asset = await persistUploadedFile(file, {
        category: 'project_attachment',
        visibility: 'project_participants',
        project: project._id,
        uploadedBy: req.user._id,
      });
      if (asset) savedDocs.push(asset._id);
    }
    if (savedDocs.length > 0) {
      project.documentFileIds = savedDocs;
      await project.save();
    }
  }

  res.status(201).json({ success: true, message: 'Project created.', project });
};

exports.updateProject = async (req, res) => {
  const project = await Project.findByIdAndUpdate(
    req.params.id,
    {
      ...(req.body.title ? { title: req.body.title } : {}),
      ...(req.body.status ? { status: req.body.status } : {}),
      ...(req.body.progressPercent !== undefined ? { progressPercent: req.body.progressPercent } : {}),
      ...(req.body.assignedEmployeeIds ? { assignedEmployees: req.body.assignedEmployeeIds } : {}),
      ...(req.body.description ? { description: req.body.description } : {}),
    },
    { new: true }
  );
  if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
  res.json({ success: true, message: 'Project updated.', project });
};

exports.postProjectMessage = async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, isDeleted: false }).populate({
    path: 'client',
    populate: { path: 'user', select: '_id name email' },
  });
  if (!project) {
    return res.status(404).json({ success: false, message: 'Project not found.' });
  }

  await appendProjectConversationEntry(project, req, req.user.role === 'super_admin' ? 'admin' : req.user.role);

  if (project.client?.user?._id) {
    await Notification.create({
      title: `Project Update: ${project.title}`,
      message: `${req.user.name} posted an update/deliverable on ${project.projectCode}.`,
      type: 'project',
      targetAudience: 'individual',
      recipientUser: project.client.user._id,
      createdBy: req.user._id,
    });
  }

  const updated = await Project.findById(project._id)
    .populate({ path: 'client', populate: { path: 'user', select: 'name email' } })
    .populate({ path: 'assignedEmployees', populate: { path: 'user', select: 'name email' } });

  res.status(201).json({ success: true, message: 'Comment posted to project thread.', project: updated });
};

// ---------------- DEMO REQUESTS ----------------

exports.listDemoRequests = async (_req, res) => {
  const demoRequests = await DemoRequest.find({ isDeleted: false })
    .populate({ path: 'student', populate: { path: 'user', select: 'name email phone' } })
    .populate('course', 'title')
    .sort({ createdAt: -1 });
  res.json({ success: true, demoRequests });
};

exports.reviewDemoRequest = async (req, res) => {
  const { status, adminRemarks } = req.body;
  if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid demo request status.' });
  }

  const demoRequest = await DemoRequest.findOne({ _id: req.params.id, isDeleted: false })
    .populate('course', 'title')
    .populate('user', '_id name email');

  if (!demoRequest) {
    return res.status(404).json({ success: false, message: 'Demo request not found.' });
  }

  demoRequest.status = status;
  demoRequest.adminRemarks = adminRemarks || '';
  demoRequest.reviewedBy = req.user._id;
  demoRequest.reviewedAt = new Date();
  await demoRequest.save();

  if (demoRequest.user?._id) {
    await Notification.create({
      title: `Demo Request ${status}: ${demoRequest.course?.title || 'Course'}`,
      message:
        status === 'Approved'
          ? `Your demo request for "${demoRequest.course?.title}" is approved. Check Live Zoom & Demos on your dashboard.`
          : adminRemarks || `Your demo request status was updated to ${status}.`,
      type: 'live_class',
      targetAudience: 'individual',
      recipientUser: demoRequest.user._id,
      createdBy: req.user._id,
    });
  }

  res.json({ success: true, message: `Demo request marked as ${status}.`, demoRequest });
};

// ---------------- EMPLOYEE & TASK MANAGEMENT ----------------

exports.listEmployees = async (_req, res) => {
  const employees = await Employee.find({ isDeleted: false })
    .populate('user', 'name email phone status')
    .sort({ createdAt: -1 });
  const enrollments = await Enrollment.find({ employee: { $ne: null }, isDeleted: false }).populate('course', 'title');

  const enrollmentsByEmployee = {};
  enrollments.forEach((e) => {
    if (!e.employee) return;
    const eid = e.employee.toString();
    if (!enrollmentsByEmployee[eid]) enrollmentsByEmployee[eid] = [];
    enrollmentsByEmployee[eid].push(e);
  });

  const data = employees.map((emp) => ({
    ...emp.toObject(),
    enrollments: enrollmentsByEmployee[emp._id.toString()] || [],
  }));

  res.json({ success: true, employees: data });
};

exports.assignCourseToEmployee = async (req, res) => {
  const { employeeId, courseId, accessStatus } = req.body;
  const employee = await Employee.findById(employeeId).populate('user', 'name email');
  const course = await Course.findById(courseId);

  if (!employee || !course) {
    return res.status(404).json({ success: false, message: 'Employee or course not found.' });
  }

  let enrollment = await Enrollment.findOne({ employee: employee._id, course: course._id, isDeleted: false });
  if (!enrollment) {
    enrollment = await Enrollment.create({
      employee: employee._id,
      course: course._id,
      isFreeEmployeeAccess: true,
      accessStatus: accessStatus || 'active',
      approvedBy: req.user._id,
      assignments: [{ title: `${course.title} — Employee Enablement Lab`, status: 'Assigned' }],
    });
  } else {
    enrollment.isFreeEmployeeAccess = true;
    enrollment.accessStatus = accessStatus || 'active';
    enrollment.approvedBy = req.user._id;
    await enrollment.save();
  }

  if (employee.user?._id) {
    await Notification.create({
      title: `Free Course Assigned: ${course.title}`,
      message: `Administration assigned you free access to "${course.title}". Open My Assigned Courses in your Employee Portal.`,
      type: 'course',
      targetAudience: 'individual',
      recipientUser: employee.user._id,
      createdBy: req.user._id,
    });
  }

  res.json({ success: true, message: 'Free course access granted to employee.', enrollment });
};

exports.updateEmployee = async (req, res) => {
  const employee = await Employee.findByIdAndUpdate(
    req.params.id,
    {
      ...(req.body.department ? { department: req.body.department } : {}),
      ...(req.body.designation ? { designation: req.body.designation } : {}),
      ...(req.body.experienceYears ? { experienceYears: req.body.experienceYears } : {}),
      ...(req.body.skills ? { skills: req.body.skills } : {}),
    },
    { new: true }
  ).populate('user', 'name email phone status');

  if (!employee) return res.status(404).json({ success: false, message: 'Employee not found.' });
  res.json({ success: true, message: 'Employee updated.', employee });
};

exports.listTasks = async (_req, res) => {
  const tasks = await Task.find({ isDeleted: false })
    .populate('project', 'title projectCode')
    .populate({ path: 'assignedTo', populate: { path: 'user', select: 'name email' } })
    .sort({ createdAt: -1 });
  res.json({ success: true, tasks });
};

exports.createTask = async (req, res) => {
  const task = await Task.create({
    project: req.body.projectId || null,
    assignedTo: req.body.employeeId,
    assignedBy: req.user._id,
    title: req.body.title,
    description: req.body.description || '',
    priority: req.body.priority || 'Medium',
    dueDate: req.body.dueDate || null,
  });

  const employee = await Employee.findById(req.body.employeeId);
  if (employee) {
    await Notification.create({
      title: `New Task Assigned: ${task.title}`,
      message: `Priority: ${task.priority}. Please review your Employee Dashboard.`,
      type: 'task',
      targetAudience: 'individual',
      recipientUser: employee.user,
      createdBy: req.user._id,
    });
  }

  res.status(201).json({ success: true, message: 'Task assigned to employee.', task });
};

// ---------------- PAYMENTS VERIFICATION ----------------

exports.listPayments = async (req, res) => {
  const filter = { isDeleted: false };
  if (req.query.status) filter.status = req.query.status;

  const payments = await Payment.find(filter)
    .populate({ path: 'student', populate: { path: 'user', select: 'name email' } })
    .populate('course', 'title')
    .populate('reviewedBy', 'name email')
    .sort({ createdAt: -1 });

  res.json({ success: true, payments });
};

exports.verifyPayment = async (req, res) => {
  const { status, adminRemarks } = req.body;
  const payment = await Payment.findById(req.params.id)
    .populate('user', 'name email')
    .populate('course', 'title');

  if (!payment) {
    return res.status(404).json({ success: false, message: 'Payment record not found.' });
  }

  payment.status = status;
  payment.adminRemarks = adminRemarks || '';
  payment.reviewedBy = req.user._id;
  payment.reviewedAt = new Date();
  await payment.save();

  const enrollment = await Enrollment.findOne({
    student: payment.student,
    course: payment.course._id,
    isDeleted: false,
  });

  if (status === 'Approved') {
    if (enrollment) {
      enrollment.accessStatus = 'active';
      enrollment.approvedBy = req.user._id;
      await enrollment.save();
    } else {
      await Enrollment.create({
        student: payment.student,
        course: payment.course._id,
        payment: payment._id,
        accessStatus: 'active',
        approvedBy: req.user._id,
      });
    }

    await Notification.create({
      title: `Payment Approved: ${payment.course.title}`,
      message: 'Your course access is now unlocked. Happy learning!',
      type: 'payment',
      targetAudience: 'individual',
      recipientUser: payment.user._id,
      createdBy: req.user._id,
    });

    await sendPaymentApprovedEmail({
      name: payment.user.name,
      email: payment.user.email,
      courseTitle: payment.course.title,
      amount: payment.amount,
      currency: payment.currency,
      transactionReference: payment.transactionReference,
    });
  } else if (status === 'Rejected' || status === 'Refunded') {
    if (enrollment) {
      enrollment.accessStatus = 'revoked';
      await enrollment.save();
    }

    await Notification.create({
      title: `Payment ${status}: ${payment.course.title}`,
      message: adminRemarks || 'Please check your payment details or contact support.',
      type: 'payment',
      targetAudience: 'individual',
      recipientUser: payment.user._id,
      createdBy: req.user._id,
    });

    if (status === 'Rejected') {
      await sendPaymentRejectedEmail({
        name: payment.user.name,
        email: payment.user.email,
        courseTitle: payment.course.title,
        transactionReference: payment.transactionReference,
        remarks: adminRemarks,
      });
    }
  }

  res.json({ success: true, message: `Payment marked as ${status}.`, payment });
};

// ---------------- NOTIFICATIONS & WEBSITE SETTINGS ----------------

exports.sendNotification = async (req, res) => {
  const { title, message, type, targetAudience, recipientUserId } = req.body;
  const notification = await Notification.create({
    title,
    message,
    type: type || 'announcement',
    targetAudience: targetAudience || 'all',
    recipientUser: targetAudience === 'individual' ? recipientUserId : null,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, message: 'Notification broadcast saved.', notification });
};

exports.listNotifications = async (_req, res) => {
  const notifications = await Notification.find({ isDeleted: false }).sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, notifications });
};

exports.getWebsiteSettings = async (_req, res) => {
  let settings = await AdminSetting.findOne({ key: 'site_settings' });
  if (!settings) {
    settings = await AdminSetting.create({ key: 'site_settings' });
  }
  res.json({ success: true, settings });
};

exports.updateWebsiteSettings = async (req, res) => {
  const settings = await AdminSetting.findOneAndUpdate(
    { key: 'site_settings' },
    { ...req.body, updatedBy: req.user._id },
    { new: true, upsert: true }
  );
  res.json({ success: true, message: 'Website settings updated.', settings });
};
