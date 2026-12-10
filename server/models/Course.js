const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CourseCategory',
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      default: '',
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'All Levels'],
      default: 'All Levels',
    },
    duration: {
      type: String,
      default: '8 Weeks',
    },
    price: {
      type: Number,
      default: 0,
      min: 0,
    },
    priceLabel: {
      type: String,
      trim: true,
      default: '',
    },
    currency: {
      type: String,
      default: 'INR',
    },
    instructorName: {
      type: String,
      default: 'HelperImmerse Senior Faculty',
    },
    instructorEmployee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },
    syllabus: {
      type: [String],
      default: [],
    },
    roadmap: [
      {
        phase: { type: String, required: true },
        title: { type: String, required: true },
        topics: { type: [String], default: [] },
        outcome: { type: String, default: '' },
      },
    ],
    toolsCovered: {
      type: [String],
      default: [],
    },
    projectsIncluded: {
      type: [String],
      default: [],
    },
    highlights: {
      type: [String],
      default: [],
    },
    thumbnailFileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FileAsset',
      default: null,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

courseSchema.index({ category: 1, isPublished: 1, isDeleted: 1 });

module.exports = mongoose.model('Course', courseSchema);
