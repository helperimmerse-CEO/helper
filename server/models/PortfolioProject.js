const mongoose = require('mongoose');

const portfolioProjectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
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
      type: String,
      default: 'Enterprise Software',
    },
    clientSector: {
      type: String,
      default: 'Enterprise IT',
    },
    duration: {
      type: String,
      default: '8 Weeks',
    },
    outcomeMetrics: {
      type: String,
      default: '',
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    architectureNotes: {
      type: String,
      default: '',
    },
    technologies: {
      type: [String],
      default: [],
    },
    imageFileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FileAsset',
      default: null,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    caseStudyPdfFileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FileAsset',
      default: null,
    },
    caseStudyPdfName: {
      type: String,
      default: '',
    },
    liveUrl: {
      type: String,
      default: '',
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

module.exports = mongoose.model('PortfolioProject', portfolioProjectSchema);
