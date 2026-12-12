const mongoose = require('mongoose');

/**
 * Stores metadata (and in serverless environments, binary payload) for uploaded files.
 * Private files are NEVER served directly via static URLs; all downloads go through
 * authenticated and RBAC-verified download endpoints.
 */
const fileAssetSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    category: {
      type: String,
      enum: ['avatar', 'resume', 'course_note', 'course_pdf', 'lecture_video', 'project_image', 'portfolio_pdf', 'project_attachment', 'general'],
      required: true,
    },
    visibility: {
      type: String,
      enum: ['public', 'authenticated', 'enrolled_course', 'admin_only', 'owner_or_admin', 'project_participants'],
      default: 'authenticated',
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      default: null,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    storageType: {
      type: String,
      enum: ['local', 'mongodb'],
      required: true,
    },
    localPath: {
      type: String,
      default: '',
    },
    bufferData: {
      type: Buffer,
      select: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

fileAssetSchema.index({ category: 1, course: 1 });
fileAssetSchema.index({ uploadedBy: 1 });

module.exports = mongoose.model('FileAsset', fileAssetSchema);
