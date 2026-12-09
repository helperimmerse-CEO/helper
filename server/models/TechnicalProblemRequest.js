const mongoose = require('mongoose');

const technicalProblemRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    requesterRole: {
      type: String,
      enum: ['guest', 'student', 'client', 'employee', 'admin', 'super_admin'],
      default: 'guest',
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
    category: {
      type: String,
      enum: ['Platform Access', 'Course Content', 'Client System', 'ServiceNow Incident', 'API / Integration', 'General Support'],
      default: 'General Support',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Resolved', 'Closed'],
      default: 'Open',
    },
    assignedEmployee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },
    resolutionNotes: {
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

technicalProblemRequestSchema.index({ status: 1, priority: 1 });
technicalProblemRequestSchema.index({ user: 1 });

module.exports = mongoose.model('TechnicalProblemRequest', technicalProblemRequestSchema);
