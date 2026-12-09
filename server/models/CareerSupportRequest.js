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
      enum: ['Resume Review', 'Mock Interview', 'ServiceNow Career Path', 'Placement Guidance', 'Other'],
      default: 'ServiceNow Career Path',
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
