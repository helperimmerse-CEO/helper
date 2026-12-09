const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    studentCode: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },
    educationLevel: {
      type: String,
      trim: true,
      default: '',
    },
    collegeOrCompany: {
      type: String,
      trim: true,
      default: '',
    },
    city: {
      type: String,
      trim: true,
      default: '',
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    careerGoal: {
      type: String,
      trim: true,
      default: 'ServiceNow & Full-Stack Mastery',
    },
    skills: {
      type: [String],
      default: [],
    },
    resumeFileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FileAsset',
      default: null,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

studentSchema.index({ isDeleted: 1 });

module.exports = mongoose.model('Student', studentSchema);
