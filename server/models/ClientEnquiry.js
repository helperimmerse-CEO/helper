const mongoose = require('mongoose');

const clientEnquirySchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      default: null,
    },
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
    companyName: {
      type: String,
      trim: true,
      default: '',
    },
    serviceType: {
      type: String,
      enum: [
        'Software Development',
        'Web Application Development',
        'API Development',
        'ServiceNow Development',
        'IT Consulting',
        'Technical Support',
        'Other',
      ],
      default: 'Software Development',
    },
    budgetRange: {
      type: String,
      default: 'To Be Discussed',
    },
    timeline: {
      type: String,
      default: 'Flexible',
    },
    requirements: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'In Progress', 'Proposal Sent', 'Converted', 'Closed'],
      default: 'New',
    },
    assignedEmployee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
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

clientEnquirySchema.index({ status: 1, createdAt: -1 });
clientEnquirySchema.index({ client: 1 });

module.exports = mongoose.model('ClientEnquiry', clientEnquirySchema);
