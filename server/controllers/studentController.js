const User = require('../models/User');
const Student = require('../models/Student');
const Course = require('../models/Course');
const CourseNote = require('../models/CourseNote');
const RecordedLecture = require('../models/RecordedLecture');
const LiveClass = require('../models/LiveClass');
const DemoRequest = require('../models/DemoRequest');
const Enrollment = require('../models/Enrollment');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const TechnicalProblemRequest = require('../models/TechnicalProblemRequest');
const AdminSetting = require('../models/AdminSetting');
const { persistUploadedFile } = require('../middleware/upload');
const { sortCoursesServiceNowFirst } = require('../utils/helpers');
const { sendCourseEnrollmentEmail, sendAdminNotificationEmail } = require('../services/emailService');

async function getStudentProfile(userId) {
  return Student.findOne({ user: userId, isDeleted: false });
}

exports.getDashboard = async (req, res) => {
  const student = await getStudentProfile(req.user._id);
  if (!student) {
    return res.status(404).json({ success: false, message: 'Student profile not found.' });
  }

  const [enrollments, payments, notifications, supportRequests, rawCourses, settings, demoRequests] = await Promise.all([
    Enrollment.find({ student: student._id, isDeleted: false })
      .populate({ path: 'course', select: '-price -priceLabel -currency', populate: { path: 'category', select: 'name' } })
      .populate('payment')
      .sort({ createdAt: -1 }),
    Payment.find({ student: student._id, isDeleted: false })
      .populate('course', 'title')
      .sort({ createdAt: -1 }),
    Notification.find({
      isDeleted: false,
      $or: [
        { targetAudience: 'all' },
        { targetAudience: 'student' },
        { targetAudience: 'individual', recipientUser: req.user._id },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(20),
    TechnicalProblemRequest.find({ user: req.user._id, isDeleted: false }).sort({ createdAt: -1 }),
    Course.find({ isPublished: true, isDeleted: false })
      .select('-price -priceLabel -currency')
      .populate('category', 'name')
      .sort({ createdAt: -1 }),
    AdminSetting.findOne({ key: 'site_settings' }),
    DemoRequest.find({ student: student._id, isDeleted: false })
      .populate('course', 'title')
      .sort({ createdAt: -1 }),
  ]);

  const allCourses = sortCoursesServiceNowFirst(rawCourses);

  const activeCourseIds = enrollments
    .filter((e) => ['active', 'completed'].includes(e.accessStatus))
    .map((e) => e.course?._id?.toString())
    .filter(Boolean);

  const approvedDemoCourseIds = demoRequests
    .filter((d) => d.status === 'Approved')
    .map((d) => d.course?._id?.toString())
    .filter(Boolean);

  const activeCourseSet = new Set(activeCourseIds);
  const approvedDemoCourseSet = new Set(approvedDemoCourseIds);

  const rawLiveClasses = await LiveClass.find({
    isDeleted: false,
    status: { $ne: 'Cancelled' },
  })
    .populate('course', 'title')
    .sort({ scheduledAt: 1 });

  // Student dashboard only exposes live classes/demos relevant to enrolled courses
  // or Admin-approved course demo requests (never unrelated courses).
  const liveClasses = rawLiveClasses
    .filter((lc) => {
      const courseIdStr = lc.course?._id?.toString();
      const hasCourseAccess = Boolean(courseIdStr && activeCourseSet.has(courseIdStr));
      const isApprovedDemo = Boolean(lc.isFreeDemo && courseIdStr && approvedDemoCourseSet.has(courseIdStr));
      const isExplicitlyRegistered =
        lc.registeredStudents?.some((id) => id.toString() === student._id.toString()) ||
        lc.registeredUsers?.some((id) => id.toString() === req.user._id.toString());

      return hasCourseAccess || isApprovedDemo || isExplicitlyRegistered;
    })
    .map((lc) => {
      const obj = lc.toObject();
      const courseIdStr = lc.course?._id?.toString();
      const hasCourseAccess = Boolean(courseIdStr && activeCourseSet.has(courseIdStr));
      const isApprovedDemo = Boolean(lc.isFreeDemo && courseIdStr && approvedDemoCourseSet.has(courseIdStr));
      const isRegisteredDemo =
        lc.isFreeDemo &&
        (lc.registeredStudents?.some((id) => id.toString() === student._id.toString()) ||
          lc.registeredUsers?.some((id) => id.toString() === req.user._id.toString()));
      const isRegisteredPaid =
        hasCourseAccess && lc.registeredStudents?.some((id) => id.toString() === student._id.toString());

      const unlocked = lc.isFreeDemo ? Boolean(isApprovedDemo || isRegisteredDemo) : hasCourseAccess;
      if (!unlocked) {
        delete obj.meetingLink;
        delete obj.meetingId;
        delete obj.passcode;
      }
      return {
        ...obj,
        zoomLocked: !unlocked,
        hasCourseAccess,
        isApprovedDemo,
        isRegistered: Boolean(isRegisteredDemo || isRegisteredPaid),
      };
    });

  res.json({
    success: true,
    user: req.user.toJSON(),
    student,
    enrollments,
    payments,
    liveClasses,
    demoRequests,
    notifications,
    supportRequests,
    catalogCourses: allCourses,
    paymentInstructions: {
      instructions: settings?.paymentInstructions || '',
      upiId: settings?.upiId || '',
      bankDetails: settings?.bankDetails || '',
    },
  });
};

exports.updateProfile = async (req, res) => {
  const student = await getStudentProfile(req.user._id);
  if (!student) {
    return res.status(404).json({ success: false, message: 'Student profile not found.' });
  }

  const { name, phone, educationLevel, collegeOrCompany, city, state, careerGoal, skills, bio } = req.body;

  if (name || phone !== undefined) {
    await User.findByIdAndUpdate(req.user._id, {
      ...(name ? { name: name.trim() } : {}),
      ...(phone !== undefined ? { phone: String(phone).trim() } : {}),
    });
  }

  if (req.files?.resume?.[0]) {
    const resumeAsset = await persistUploadedFile(req.files.resume[0], {
      category: 'resume',
      visibility: 'owner_or_admin',
      uploadedBy: req.user._id,
    });
    student.resumeFileId = resumeAsset._id;
  }

  if (req.files?.avatar?.[0]) {
    const avatarAsset = await persistUploadedFile(req.files.avatar[0], {
      category: 'avatar',
      visibility: 'authenticated',
      uploadedBy: req.user._id,
    });
    await User.findByIdAndUpdate(req.user._id, { avatarFileId: avatarAsset._id });
  }

  if (educationLevel !== undefined) student.educationLevel = educationLevel;
  if (collegeOrCompany !== undefined) student.collegeOrCompany = collegeOrCompany;
  if (city !== undefined) student.city = city;
  if (state !== undefined) student.state = state;
  if (careerGoal !== undefined) student.careerGoal = careerGoal;
  if (bio !== undefined) student.bio = bio;
  if (skills !== undefined) {
    student.skills = Array.isArray(skills)
      ? skills
      : String(skills)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
  }

  await student.save();
  const updatedUser = await User.findById(req.user._id);
  res.json({ success: true, message: 'Student profile updated.', user: updatedUser.toJSON(), student });
};

exports.createPurchaseRequest = async (req, res) => {
  const student = await getStudentProfile(req.user._id);
  if (!student) {
    return res.status(404).json({ success: false, message: 'Student profile not found.' });
  }

  const { courseId, paymentMethod, transactionReference, studentNote, amount, selectedModules } = req.body;
  const course = await Course.findOne({ _id: courseId, isPublished: true, isDeleted: false });
  if (!course) {
    return res.status(404).json({ success: false, message: 'Selected course not found.' });
  }

  const existingActive = await Enrollment.findOne({
    student: student._id,
    course: course._id,
    accessStatus: { $in: ['active', 'completed'] },
    isDeleted: false,
  });

  if (existingActive) {
    return res.status(409).json({ success: false, message: 'You already have active access to this course.' });
  }

  const pendingPayment = await Payment.findOne({
    student: student._id,
    course: course._id,
    status: { $in: ['Pending', 'Under Review'] },
    isDeleted: false,
  });

  if (pendingPayment) {
    return res.status(409).json({
      success: false,
      message: 'A payment verification request for this course is already pending review.',
    });
  }

  const numericAmount = Number(amount);
  const safeAmount = Number.isFinite(numericAmount) && numericAmount >= 0 ? numericAmount : 0;
  const moduleList = Array.isArray(selectedModules)
    ? selectedModules.map((m) => String(m).trim()).filter(Boolean)
    : [];

  const payment = await Payment.create({
    student: student._id,
    user: req.user._id,
    course: course._id,
    amount: safeAmount,
    selectedModules: moduleList,
    currency: 'INR',
    paymentMethod: paymentMethod || 'UPI',
    transactionReference,
    studentNote: studentNote || '',
    status: 'Pending',
  });

  let enrollment = await Enrollment.findOne({ student: student._id, course: course._id, isDeleted: false });
  if (!enrollment) {
    enrollment = await Enrollment.create({
      student: student._id,
      course: course._id,
      payment: payment._id,
      accessStatus: 'pending_payment',
      assignments: [
        {
          title: `${course.title} — Module 1 Practical Lab`,
          status: 'Assigned',
        },
        {
          title: `${course.title} — Capstone Architecture Deliverable`,
          status: 'Assigned',
        },
      ],
    });
  } else {
    enrollment.payment = payment._id;
    enrollment.accessStatus = 'pending_payment';
    await enrollment.save();
  }

  await sendCourseEnrollmentEmail({
    name: req.user.name,
    email: req.user.email,
    courseTitle: course.title,
    status: 'Pending Payment Verification',
  });

  await sendAdminNotificationEmail({
    subject: `New Payment Verification Request: ${course.title}`,
    heading: 'Manual Payment Verification Required',
    detailsHtml: `<p><strong>Student:</strong> ${req.user.name} (${req.user.email})</p><p><strong>Course:</strong> ${course.title}</p>${payment.selectedModules?.length ? `<p><strong>Modules Selected:</strong> ${payment.selectedModules.join(', ')}</p>` : ''}<p><strong>Amount:</strong> ${payment.amount > 0 ? `${payment.currency} ${payment.amount}` : 'Custom Quoted Fee'}</p><p><strong>Reference:</strong> ${payment.transactionReference}</p>`,
  });

  res.status(201).json({
    success: true,
    message: 'Purchase request submitted. Status is Pending manual admin verification.',
    payment,
    enrollment,
  });
};

exports.getEnrolledCourseContent = async (req, res) => {
  const student = await getStudentProfile(req.user._id);
  if (!student) {
    return res.status(404).json({ success: false, message: 'Student profile not found.' });
  }

  const enrollment = await Enrollment.findOne({
    student: student._id,
    course: req.params.courseId,
    isDeleted: false,
  })
    .populate('course')
    .populate('payment');

  if (!enrollment) {
    return res.status(403).json({ success: false, message: 'You are not enrolled in this course.' });
  }

  const hasApprovedPayment = enrollment.payment ? enrollment.payment.status === 'Approved' : true;
  if (!['active', 'completed'].includes(enrollment.accessStatus) || !hasApprovedPayment) {
    return res.status(403).json({
      success: false,
      message: 'Course access is restricted until your payment is verified and approved by Administration.',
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
  const student = await getStudentProfile(req.user._id);
  const enrollment = await Enrollment.findOne({
    student: student._id,
    course: req.params.courseId,
    accessStatus: { $in: ['active', 'completed'] },
    isDeleted: false,
  });

  if (!enrollment) {
    return res.status(403).json({ success: false, message: 'Active enrollment required.' });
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

exports.submitAssignment = async (req, res) => {
  const student = await getStudentProfile(req.user._id);
  const enrollment = await Enrollment.findOne({
    student: student._id,
    course: req.params.courseId,
    accessStatus: { $in: ['active', 'completed'] },
    isDeleted: false,
  });

  if (!enrollment) {
    return res.status(403).json({ success: false, message: 'Active enrollment required.' });
  }

  const assignment = enrollment.assignments.id(req.params.assignmentId);
  if (!assignment) {
    return res.status(404).json({ success: false, message: 'Assignment not found.' });
  }

  assignment.status = 'Submitted';
  assignment.submissionNote = req.body.submissionNote || '';
  assignment.submittedAt = new Date();
  await enrollment.save();

  res.json({ success: true, message: 'Assignment submitted for review.', enrollment });
};

exports.createDemoRequest = async (req, res) => {
  const student = await getStudentProfile(req.user._id);
  if (!student) {
    return res.status(404).json({ success: false, message: 'Student profile not found.' });
  }

  const { courseId, preferredLanguage, preferredSlot, note } = req.body;
  const course = await Course.findOne({ _id: courseId, isPublished: true, isDeleted: false });
  if (!course) {
    return res.status(404).json({ success: false, message: 'Selected course not found.' });
  }

  const existing = await DemoRequest.findOne({
    student: student._id,
    course: course._id,
    status: { $in: ['Pending', 'Approved'] },
    isDeleted: false,
  });

  if (existing) {
    return res.status(409).json({
      success: false,
      message:
        existing.status === 'Approved'
          ? 'Your demo request for this course is already approved.'
          : 'A demo request for this course is already pending admin approval.',
    });
  }

  const demoRequest = await DemoRequest.create({
    student: student._id,
    user: req.user._id,
    course: course._id,
    preferredLanguage: preferredLanguage || 'English',
    preferredSlot: preferredSlot || '',
    note: note || '',
    status: 'Pending',
  });

  await sendAdminNotificationEmail({
    subject: `New Demo Class Request: ${course.title}`,
    heading: 'Student Demo Request Awaiting Approval',
    detailsHtml: `<p><strong>Student:</strong> ${req.user.name} (${req.user.email})</p><p><strong>Course:</strong> ${course.title}</p><p><strong>Language:</strong> ${demoRequest.preferredLanguage}</p><p><strong>Slot:</strong> ${demoRequest.preferredSlot || 'Flexible'}</p><p>${demoRequest.note || ''}</p>`,
  });

  res.status(201).json({
    success: true,
    message: 'Demo request submitted! Once Admin approves it, matching live demo sessions will unlock on your dashboard.',
    demoRequest,
  });
};

exports.registerForLiveClass = async (req, res) => {
  const student = await getStudentProfile(req.user._id);
  const liveClass = await LiveClass.findOne({ _id: req.params.classId, isDeleted: false });
  if (!liveClass) {
    return res.status(404).json({ success: false, message: 'Live class not found.' });
  }

  if (!liveClass.isFreeDemo) {
    const enrollment = await Enrollment.findOne({
      student: student._id,
      course: liveClass.course,
      accessStatus: { $in: ['active', 'completed'] },
      isDeleted: false,
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'Zoom link is locked until your course enrollment payment is approved by Admin.',
      });
    }
  } else if (liveClass.course) {
    const [enrollment, approvedDemo] = await Promise.all([
      Enrollment.findOne({
        student: student._id,
        course: liveClass.course,
        accessStatus: { $in: ['active', 'completed'] },
        isDeleted: false,
      }),
      DemoRequest.findOne({
        student: student._id,
        course: liveClass.course,
        status: 'Approved',
        isDeleted: false,
      }),
    ]);

    if (!enrollment && !approvedDemo) {
      return res.status(403).json({
        success: false,
        message: 'Please submit a Demo Request for this course and wait for Admin approval first.',
      });
    }
  }

  if (!liveClass.registeredStudents.some((id) => id.toString() === student._id.toString())) {
    liveClass.registeredStudents.push(student._id);
  }
  if (!liveClass.registeredUsers.some((id) => id.toString() === req.user._id.toString())) {
    liveClass.registeredUsers.push(req.user._id);
  }
  await liveClass.save();

  res.json({
    success: true,
    message: liveClass.isFreeDemo
      ? 'Registered for Free Demo Zoom Class! Zoom link unlocked.'
      : 'Registered for live Zoom class successfully.',
    liveClass,
  });
};

exports.createSupportTicket = async (req, res) => {
  const ticket = await TechnicalProblemRequest.create({
    user: req.user._id,
    requesterRole: 'student',
    name: req.user.name,
    email: req.user.email,
    phone: req.user.phone || '',
    category: req.body.category || 'Course Content',
    priority: req.body.priority || 'Medium',
    subject: req.body.subject,
    description: req.body.description,
  });

  await sendAdminNotificationEmail({
    subject: `Student Support Ticket: ${ticket.subject}`,
    heading: 'New Student Support Request',
    detailsHtml: `<p><strong>Student:</strong> ${req.user.name} (${req.user.email})</p><p><strong>Subject:</strong> ${ticket.subject}</p><p>${ticket.description}</p>`,
  });

  res.status(201).json({ success: true, message: 'Support request submitted.', ticket });
};
