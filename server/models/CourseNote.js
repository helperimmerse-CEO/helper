const mongoose = require('mongoose');

const courseNoteSchema = new mongoose.Schema(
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
      default: 'Core Module',
    },
    contentMarkdown: {
      type: String,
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

courseNoteSchema.index({ course: 1, orderIndex: 1 });

module.exports = mongoose.model('CourseNote', courseNoteSchema);
