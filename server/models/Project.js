const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    projectCode: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Client',
      default: null,
    },
    assignedEmployees: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
      },
    ],
    serviceType: {
      type: String,
      default: 'Web Application Development',
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    requirementsSummary: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Scoping', 'In Progress', 'UAT / Review', 'Completed', 'On Hold'],
      default: 'Scoping',
    },
    progressPercent: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    targetEndDate: {
      type: Date,
      default: null,
    },
    communicationLogs: [
      {
        senderUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
        senderName: { type: String, required: true },
        senderRole: { type: String, required: true },
        message: { type: String, default: '' },
        externalUrl: { type: String, trim: true, default: '' },
        externalUrlLabel: { type: String, trim: true, default: '' },
        attachmentFileId: { type: mongoose.Schema.Types.ObjectId, ref: 'FileAsset', default: null },
        attachmentName: { type: String, default: '' },
        attachmentMimeType: { type: String, default: '' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    documentFileIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FileAsset',
      },
    ],
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

projectSchema.index({ client: 1, status: 1 });
projectSchema.index({ assignedEmployees: 1 });

module.exports = mongoose.model('Project', projectSchema);
