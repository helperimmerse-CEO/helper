const mongoose = require('mongoose');

const resumeRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    targetRole: {
      type: String,
      required: true,
      trim: true,
    },
    experienceSummary: {
      type: String,
      default: '',
    },
    resumeFileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FileAsset',
      default: null,
    },
    status: {
      type: String,
      enum: ['New', 'In Review', 'Completed', 'Archived'],
      default: 'New',
    },
    adminNotes: {
      type: String,
      default: '',
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ResumeRequest', resumeRequestSchema);
