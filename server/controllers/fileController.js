const fs = require('fs');
const path = require('path');
const FileAsset = require('../models/FileAsset');
const Student = require('../models/Student');
const Employee = require('../models/Employee');
const Client = require('../models/Client');
const Project = require('../models/Project');
const Enrollment = require('../models/Enrollment');
const Payment = require('../models/Payment');
const { uploadsDir } = require('../middleware/upload');

async function streamFileAsset(res, asset, inline = false) {
  const dispositionType = inline ? 'inline' : 'attachment';
  const safeFileName = path.basename(asset.originalName).replace(/["\r\n]/g, '');
  res.setHeader('Content-Type', asset.mimeType);
  res.setHeader('Content-Disposition', `${dispositionType}; filename="${safeFileName}"`);

  if (asset.storageType === 'mongodb') {
    if (!asset.bufferData) {
      return res.status(404).json({ success: false, message: 'Stored file payload not found.' });
    }
    return res.send(asset.bufferData);
  }

  const resolvedPath = path.join(uploadsDir, path.basename(asset.localPath));
  if (!fs.existsSync(resolvedPath)) {
    return res.status(404).json({ success: false, message: 'File no longer exists on server storage.' });
  }
  return fs.createReadStream(resolvedPath).pipe(res);
}

/**
 * Only serves assets explicitly flagged as public (e.g. portfolio project images).
 */
exports.servePublicAsset = async (req, res) => {
  const asset = await FileAsset.findOne({ _id: req.params.id, visibility: 'public', isDeleted: false }).select(
    '+bufferData'
  );
  if (!asset) {
    return res.status(404).json({ success: false, message: 'Public asset not found.' });
  }
  const inline = req.query.download !== 'true';
  return streamFileAsset(res, asset, inline);
};

/**
 * Strictly enforces authentication, RBAC, course enrollment, and payment approval
 * before allowing private PDFs, course notes, resumes, or videos to be downloaded.
 */
exports.downloadProtectedAsset = async (req, res) => {
  const asset = await FileAsset.findOne({ _id: req.params.id, isDeleted: false }).select('+bufferData');
  if (!asset) {
    return res.status(404).json({ success: false, message: 'Document not found.' });
  }

  const role = req.user.role;
  const isAdmin = role === 'admin' || role === 'super_admin';

  if (isAdmin) {
    return streamFileAsset(res, asset, req.query.inline === 'true');
  }

  if (asset.visibility === 'public' || asset.visibility === 'authenticated') {
    return streamFileAsset(res, asset, req.query.inline === 'true');
  }

  if (asset.visibility === 'admin_only') {
    return res.status(403).json({ success: false, message: 'Admin permissions required for this document.' });
  }

  if (asset.visibility === 'owner_or_admin') {
    if (asset.uploadedBy && asset.uploadedBy.toString() === req.user._id.toString()) {
      return streamFileAsset(res, asset, req.query.inline === 'true');
    }
    if (role === 'employee') {
      return streamFileAsset(res, asset, req.query.inline === 'true');
    }
    return res.status(403).json({ success: false, message: 'You do not have access to this private file.' });
  }

  if (asset.visibility === 'project_participants') {
    if (asset.uploadedBy && asset.uploadedBy.toString() === req.user._id.toString()) {
      return streamFileAsset(res, asset, req.query.inline === 'true');
    }
    if (role === 'employee') {
      return streamFileAsset(res, asset, req.query.inline === 'true');
    }
    if (role === 'client' && asset.project) {
      const client = await Client.findOne({ user: req.user._id, isDeleted: false });
      if (client) {
        const ownsProject = await Project.exists({ _id: asset.project, client: client._id, isDeleted: false });
        if (ownsProject) {
          return streamFileAsset(res, asset, req.query.inline === 'true');
        }
      }
    }
    return res.status(403).json({ success: false, message: 'You do not have access to this project attachment.' });
  }

  if (asset.visibility === 'enrolled_course') {
    if (!asset.course) {
      return res.status(403).json({ success: false, message: 'Course enrollment required.' });
    }

    if (role === 'employee') {
      const employee = await Employee.findOne({ user: req.user._id, isDeleted: false });
      if (!employee) {
        return res.status(403).json({ success: false, message: 'Employee profile required.' });
      }
      const empEnrollment = await Enrollment.findOne({
        employee: employee._id,
        course: asset.course,
        accessStatus: { $in: ['active', 'completed'] },
        isDeleted: false,
      });
      if (!empEnrollment) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Administrator must assign this course to your employee account first.',
        });
      }
      return streamFileAsset(res, asset, req.query.inline === 'true');
    }

    if (role !== 'student') {
      return res.status(403).json({ success: false, message: 'Course enrollment required.' });
    }

    const student = await Student.findOne({ user: req.user._id, isDeleted: false });
    if (!student) {
      return res.status(403).json({ success: false, message: 'Student profile required.' });
    }

    const enrollment = await Enrollment.findOne({
      student: student._id,
      course: asset.course,
      accessStatus: { $in: ['active', 'completed'] },
      isDeleted: false,
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: Active enrollment is required to download this course material.',
      });
    }

    const approvedPayment = await Payment.findOne({
      student: student._id,
      course: asset.course,
      status: 'Approved',
      isDeleted: false,
    });

    // Allow access when payment is Approved OR when enrollment was directly assigned by Admin (payment === null)
    if (!approvedPayment && enrollment.payment) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: Payment verification must be approved before downloading course PDFs.',
      });
    }

    return streamFileAsset(res, asset, req.query.inline === 'true');
  }

  return res.status(403).json({ success: false, message: 'Access denied.' });
};
