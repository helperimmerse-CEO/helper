const Job = require('../models/Job');
const JobApplication = require('../models/JobApplication');
const ResumeRequest = require('../models/ResumeRequest');
const LiveClass = require('../models/LiveClass');
const Notification = require('../models/Notification');
const { persistUploadedFile } = require('../middleware/upload');
const {
  sendJobApplicationConfirmationEmail,
  sendAdminNotificationEmail,
  sendLiveClassNotificationEmail,
} = require('../services/emailService');

exports.getMyCareerAndDemos = async (req, res) => {
  const [resumeChecks, jobApplications, openJobs, liveClasses, notifications] = await Promise.all([
    ResumeRequest.find({ user: req.user._id, isDeleted: false })
      .populate('resumeFileId', 'originalName size')
      .sort({ createdAt: -1 }),
    JobApplication.find({ applicantUser: req.user._id, isDeleted: false })
      .populate('job', 'title department location employmentType status')
      .populate('resumeFileId', 'originalName size')
      .sort({ createdAt: -1 }),
    Job.find({ status: 'Open', isDeleted: false }).sort({ createdAt: -1 }),
    LiveClass.find({ isDeleted: false, status: { $ne: 'Cancelled' } })
      .populate('course', 'title price')
      .sort({ scheduledAt: 1 }),
    Notification.find({
      isDeleted: false,
      $or: [
        { targetAudience: 'all' },
        { targetAudience: req.user.role },
        { targetAudience: 'individual', recipientUser: req.user._id },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(20),
  ]);

  // Free Demo Zoom link unlocks for logged-in users who registered for that demo;
  // Paid course Zoom links stay locked here (unlocked only in Student Dashboard after payment approval).
  const sanitizedClasses = liveClasses.map((lc) => {
    const obj = lc.toObject();
    const isRegisteredForDemo =
      lc.isFreeDemo && lc.registeredUsers?.some((id) => id.toString() === req.user._id.toString());
    if (isRegisteredForDemo) {
      return { ...obj, zoomLocked: false, isRegistered: true };
    }
    delete obj.meetingLink;
    delete obj.meetingId;
    delete obj.passcode;
    return { ...obj, zoomLocked: true, isRegistered: false };
  });

  res.json({
    success: true,
    user: req.user.toJSON(),
    resumeChecks,
    jobApplications,
    openJobs,
    liveClasses: sanitizedClasses,
    notifications,
  });
};

exports.submitResumeCheck = async (req, res) => {
  let resumeAsset = null;
  if (req.file) {
    resumeAsset = await persistUploadedFile(req.file, {
      category: 'resume',
      visibility: 'owner_or_admin',
      uploadedBy: req.user._id,
    });
  }

  const record = await ResumeRequest.create({
    user: req.user._id,
    fullName: req.body.fullName || req.user.name,
    email: req.body.email || req.user.email,
    phone: req.body.phone || req.user.phone || '',
    targetRole: req.body.targetRole,
    experienceSummary: req.body.experienceSummary || '',
    resumeFileId: resumeAsset ? resumeAsset._id : null,
  });

  await sendAdminNotificationEmail({
    subject: `Resume Check Request (${req.user.role}): ${record.targetRole}`,
    heading: 'New Logged-In Resume Check Submission',
    detailsHtml: `<p><strong>User:</strong> ${record.fullName} (${record.email}) [${req.user.role}]</p><p><strong>Target Role:</strong> ${record.targetRole}</p>`,
  });

  res.status(201).json({
    success: true,
    message: 'Resume submitted for review! You can track review status & feedback right here.',
    record,
  });
};

exports.applyJobAuthenticated = async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, status: 'Open', isDeleted: false });
  if (!job) {
    return res.status(404).json({ success: false, message: 'Job opening not found or closed.' });
  }

  let resumeAsset = null;
  if (req.file) {
    resumeAsset = await persistUploadedFile(req.file, {
      category: 'resume',
      visibility: 'owner_or_admin',
      uploadedBy: req.user._id,
    });
  }

  const application = await JobApplication.create({
    job: job._id,
    applicantUser: req.user._id,
    fullName: req.body.fullName || req.user.name,
    email: req.body.email || req.user.email,
    phone: req.body.phone || req.user.phone || 'Not Provided',
    experienceYears: req.body.experienceYears || '1-3 Years',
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
    subject: `Job Application (${req.user.role}): ${job.title}`,
    heading: 'New Authenticated Job Application',
    detailsHtml: `<p><strong>Applicant:</strong> ${application.fullName} (${application.email})</p><p><strong>Job:</strong> ${job.title}</p>`,
  });

  res.status(201).json({
    success: true,
    message: `Successfully applied for ${job.title}!`,
    application,
  });
};

exports.registerFreeDemoClass = async (req, res) => {
  const liveClass = await LiveClass.findOne({
    _id: req.params.classId,
    isFreeDemo: true,
    isDeleted: false,
  }).populate('course', 'title');

  if (!liveClass) {
    return res.status(404).json({ success: false, message: 'Free Demo Class not found.' });
  }

  if (!liveClass.registeredUsers.some((id) => id.toString() === req.user._id.toString())) {
    liveClass.registeredUsers.push(req.user._id);
    await liveClass.save();
  }

  await sendLiveClassNotificationEmail({
    name: req.user.name,
    email: req.user.email,
    courseTitle: liveClass.course?.title || 'HelperImmerse Free Demo',
    classTitle: liveClass.title,
    scheduledAt: liveClass.scheduledAt,
    meetingLink: liveClass.meetingLink,
  });

  res.json({
    success: true,
    message: 'Registered for Free Demo Class! Your Zoom link is now unlocked.',
    liveClass: {
      ...liveClass.toObject(),
      zoomLocked: false,
      isRegistered: true,
    },
  });
};
