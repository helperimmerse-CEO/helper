const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');
const Client = require('../models/Client');
const Employee = require('../models/Employee');
const Notification = require('../models/Notification');
const { getRuntimeEnv } = require('../config/runtimeEnv');
const { generateCode } = require('../utils/helpers');
const {
  sendStudentRegistrationEmail,
  sendClientRegistrationEmail,
  sendEmployeeOnboardingEmail,
  sendPasswordResetEmail,
  sendAdminNotificationEmail,
} = require('../services/emailService');

function signToken(user, rememberMe = false) {
  const { JWT_SECRET, JWT_EXPIRES_IN } = getRuntimeEnv();
  const expiresIn = rememberMe ? '30d' : JWT_EXPIRES_IN || '7d';
  return jwt.sign({ userId: user._id.toString(), role: user.role }, JWT_SECRET, {
    expiresIn,
  });
}

function getRedirectPath(role) {
  switch (role) {
    case 'super_admin':
    case 'admin':
      return '/admin/dashboard';
    case 'employee':
      return '/employee/dashboard';
    case 'client':
      return '/client/dashboard';
    case 'visitor':
      return '/visitor/dashboard';
    case 'student':
    default:
      return '/student/dashboard';
  }
}

async function attachRoleProfile(user) {
  if (user.role === 'student') {
    return Student.findOne({ user: user._id, isDeleted: false });
  }
  if (user.role === 'client') {
    return Client.findOne({ user: user._id, isDeleted: false }).populate({
      path: 'assignedEmployee',
      populate: { path: 'user', select: 'name email phone' },
    });
  }
  if (user.role === 'employee') {
    return Employee.findOne({ user: user._id, isDeleted: false });
  }
  return null;
}

exports.login = async (req, res) => {
  const { accountType, email, password, rememberMe } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();

  // Always authenticate directly against MongoDB User collection (never against .env admin passwords)
  const user = await User.findOne({ email: normalizedEmail, isDeleted: false }).select('+password');
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  if (user.status !== 'active') {
    return res.status(403).json({
      success: false,
      message: `Your account is ${user.status}. Please contact HelperImmerse Administration.`,
    });
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  const roleMatches =
    accountType === 'admin'
      ? user.role === 'admin' || user.role === 'super_admin'
      : user.role === accountType;

  if (!roleMatches) {
    return res.status(403).json({
      success: false,
      message: `Selected account type "${accountType}" does not match your registered account role.`,
    });
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken(user, Boolean(rememberMe));
  const profile = await attachRoleProfile(user);

  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('hi_token', token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: (rememberMe ? 30 : 7) * 24 * 60 * 60 * 1000,
  });

  res.json({
    success: true,
    message: 'Login successful.',
    token,
    user: user.toJSON(),
    profile,
    redirectPath: getRedirectPath(user.role),
  });
};

exports.registerStudent = async (req, res) => {
  const { name, email, password, phone, educationLevel, collegeOrCompany, city, state, careerGoal } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    phone: phone || '',
    role: 'student',
    status: 'active',
  });

  const student = await Student.create({
    user: user._id,
    studentCode: generateCode('HI-STU'),
    educationLevel: educationLevel || '',
    collegeOrCompany: collegeOrCompany || '',
    city: city || '',
    state: state || '',
    careerGoal: careerGoal || 'ServiceNow & Full-Stack Mastery',
  });

  await Notification.create({
    title: 'Welcome to HelperImmerse Academy',
    message: `Your student profile (${student.studentCode}) is active. Join free demo classes or submit a course purchase request to unlock Zoom links & PDF notes.`,
    type: 'system',
    targetAudience: 'individual',
    recipientUser: user._id,
  });

  await sendStudentRegistrationEmail({ name: user.name, email: user.email, studentCode: student.studentCode });
  await sendAdminNotificationEmail({
    subject: `New Student Registered: ${user.name}`,
    heading: 'New Student Registration',
    detailsHtml: `<p><strong>Name:</strong> ${user.name}</p><p><strong>Email:</strong> ${user.email}</p><p><strong>Student Code:</strong> ${student.studentCode}</p>`,
  });

  const token = signToken(user, false);
  res.status(201).json({
    success: true,
    message: 'Student account registered successfully.',
    token,
    user: user.toJSON(),
    profile: student,
    redirectPath: '/student/dashboard',
  });
};

exports.registerClient = async (req, res) => {
  const { name, email, password, phone, companyName, industry, website, companySize } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    phone: phone || '',
    role: 'client',
    status: 'active',
  });

  const client = await Client.create({
    user: user._id,
    clientCode: generateCode('HI-CLI'),
    companyName,
    industry: industry || 'Information Technology',
    website: website || '',
    companySize: companySize || '',
  });

  await Notification.create({
    title: 'Client Workspace Initialized',
    message: `Welcome ${companyName}! Submit your project requirements or ServiceNow service requests anytime from your dashboard.`,
    type: 'system',
    targetAudience: 'individual',
    recipientUser: user._id,
  });

  await sendClientRegistrationEmail({
    name: user.name,
    email: user.email,
    companyName: client.companyName,
    clientCode: client.clientCode,
  });
  await sendAdminNotificationEmail({
    subject: `New Client Registered: ${client.companyName}`,
    heading: 'New Client Registration',
    detailsHtml: `<p><strong>Contact:</strong> ${user.name} (${user.email})</p><p><strong>Company:</strong> ${client.companyName}</p><p><strong>Client Code:</strong> ${client.clientCode}</p>`,
  });

  const token = signToken(user, false);
  res.status(201).json({
    success: true,
    message: 'Client account registered successfully.',
    token,
    user: user.toJSON(),
    profile: client,
    redirectPath: '/client/dashboard',
  });
};

exports.registerEmployee = async (req, res) => {
  const { name, email, password, phone, department, designation, experienceYears, skills } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    phone: phone || '',
    role: 'employee',
    status: 'active',
  });

  const employee = await Employee.create({
    user: user._id,
    employeeCode: generateCode('HI-EMP'),
    department: department || 'Engineering',
    designation: designation || 'Software Engineer',
    experienceYears: experienceYears || '0-1 Years',
    skills: Array.isArray(skills)
      ? skills
      : String(skills || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
  });

  await Notification.create({
    title: 'Employee Portal Ready',
    message: `Welcome ${user.name} (${employee.employeeCode}). View tasks, projects, apply to internal openings, and submit your resume for review.`,
    type: 'system',
    targetAudience: 'individual',
    recipientUser: user._id,
  });

  await sendEmployeeOnboardingEmail({
    name: user.name,
    email: user.email,
    employeeCode: employee.employeeCode,
    department: employee.department,
    designation: employee.designation,
  });
  await sendAdminNotificationEmail({
    subject: `New Employee Registered: ${user.name}`,
    heading: 'New Employee Registration',
    detailsHtml: `<p><strong>Name:</strong> ${user.name} (${user.email})</p><p><strong>Department:</strong> ${employee.department}</p><p><strong>Designation:</strong> ${employee.designation}</p>`,
  });

  const token = signToken(user, false);
  res.status(201).json({
    success: true,
    message: 'Employee account registered successfully.',
    token,
    user: user.toJSON(),
    profile: employee,
    redirectPath: '/employee/dashboard',
  });
};

exports.registerVisitor = async (req, res) => {
  const { name, email, password, phone } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    phone: phone || '',
    role: 'visitor',
    status: 'active',
  });

  await Notification.create({
    title: 'Welcome to HelperImmerse Career & Demo Hub',
    message: 'You can now join Free Live Zoom Demo Classes, apply for jobs, and submit your resume for expert review!',
    type: 'system',
    targetAudience: 'individual',
    recipientUser: user._id,
  });

  await sendAdminNotificationEmail({
    subject: `New Visitor / Job Seeker Registered: ${user.name}`,
    heading: 'New Visitor Registration',
    detailsHtml: `<p><strong>Name:</strong> ${user.name}</p><p><strong>Email:</strong> ${user.email}</p>`,
  });

  const token = signToken(user, false);
  res.status(201).json({
    success: true,
    message: 'Visitor account registered successfully.',
    token,
    user: user.toJSON(),
    profile: null,
    redirectPath: '/visitor/dashboard',
  });
};

exports.logout = async (_req, res) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.clearCookie('hi_token', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
  });
  res.json({ success: true, message: 'Logged out successfully.' });
};

exports.getMe = async (req, res) => {
  const profile = await attachRoleProfile(req.user);
  res.json({
    success: true,
    user: req.user.toJSON(),
    profile,
    redirectPath: getRedirectPath(req.user.role),
  });
};

exports.forgotPassword = async (req, res) => {
  const normalizedEmail = String(req.body.email || '').trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail, isDeleted: false });

  if (user && user.status === 'active') {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    const baseUrl = (
      process.env.CLIENT_URL ||
      (process.env.NODE_ENV === 'production' || process.env.VERCEL
        ? 'https://helperimmerse.in'
        : 'http://localhost:5173')
    ).replace(/\/+$/, '');
    const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;
    await sendPasswordResetEmail({ name: user.name, email: user.email, resetUrl });
  }

  res.json({
    success: true,
    message: 'If an active account exists for that email, password reset instructions have been sent.',
  });
};

exports.resetPassword = async (req, res) => {
  const { token, password } = req.body;
  const hashedToken = crypto.createHash('sha256').update(String(token || '')).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
    isDeleted: false,
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) {
    return res.status(400).json({ success: false, message: 'Password reset token is invalid or has expired.' });
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({ success: true, message: 'Password reset successful. You may now log in.' });
};

exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  const valid = await user.comparePassword(currentPassword);
  if (!valid) {
    return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
  }

  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password updated successfully.' });
};
