const mongoose = require('mongoose');

const careerSupportRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    name: {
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
    supportTopic: {
      type: String,
      enum: [
        'Resume Building & Reviews',
        'Interview Preparation',
        'Mock Interviews',
        'Job Application Guidance',
        'Career Roadmaps',
        'External Job Opportunities & Application Support',
        'Resume Review',
        'Mock Interview',
        'ServiceNow Career Path',
        'Placement Guidance',
        'Other',
      ],
      default: 'Resume Building & Reviews',
    },
    serviceTier: {
      type: String,
      enum: ['Paid Career Support'],
      default: 'Paid Career Support',
    },
    details: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['New', 'Scheduled', 'In Progress', 'Resolved'],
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

module.exports = mongoose.model('CareerSupportRequest', careerSupportRequestSchema);
