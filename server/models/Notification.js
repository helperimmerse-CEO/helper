const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['announcement', 'payment', 'course', 'live_class', 'project', 'task', 'support', 'system'],
      default: 'announcement',
    },
    targetAudience: {
      type: String,
      enum: ['all', 'student', 'client', 'employee', 'admin', 'individual'],
      default: 'all',
    },
    recipientUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    readBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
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

notificationSchema.index({ targetAudience: 1, recipientUser: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
