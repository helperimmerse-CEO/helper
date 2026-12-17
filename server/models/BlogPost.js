const mongoose = require('mongoose');

const blogPostSchema = new mongoose.Schema(
  {
    heading: {
      type: String,
      required: [true, 'Blog heading is required'],
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'SEO title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    metaDescription: {
      type: String,
      required: [true, 'Meta description / summary is required'],
      trim: true,
      maxlength: 360,
    },
    category: {
      type: String,
      default: 'ServiceNow',
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    content: {
      type: String,
      required: [true, 'Blog article content is required'],
      trim: true,
    },
    coverImageFileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FileAsset',
      default: null,
    },
    coverImageUrl: {
      type: String,
      default: '',
    },
    authorName: {
      type: String,
      default: 'Laxmi Sharma',
      trim: true,
    },
    readTimeMinutes: {
      type: Number,
      default: 5,
      min: 1,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    createdBy: {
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

blogPostSchema.index({ isPublished: 1, isDeleted: 1, publishedAt: -1 });

module.exports = mongoose.model('BlogPost', blogPostSchema);
