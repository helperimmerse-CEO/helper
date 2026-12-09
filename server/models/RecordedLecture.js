const mongoose = require('mongoose');

const recordedLectureSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    moduleName: {
      type: String,
      trim: true,
      default: 'Core Lectures',
    },
    durationMinutes: {
      type: Number,
      default: 45,
      min: 1,
    },
    videoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    fileAsset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FileAsset',
      default: null,
    },
    orderIndex: {
      type: Number,
      default: 0,
    },
    isPreview: {
      type: Boolean,
      default: false,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

recordedLectureSchema.index({ course: 1, orderIndex: 1 });

module.exports = mongoose.model('RecordedLecture', recordedLectureSchema);
