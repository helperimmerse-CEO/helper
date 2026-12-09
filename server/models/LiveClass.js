const mongoose = require('mongoose');

const liveClassSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      default: null,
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
    instructorName: {
      type: String,
      default: 'HelperImmerse Mentor',
    },
    platform: {
      type: String,
      default: 'Zoom',
    },
    isFreeDemo: {
      type: Boolean,
      default: false,
    },
    scheduledAt: {
      type: Date,
      required: true,
    },
    durationMinutes: {
      type: Number,
      default: 60,
    },
    meetingLink: {
      type: String,
      trim: true,
      default: '',
    },
    meetingId: {
      type: String,
      trim: true,
      default: '',
    },
    passcode: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Live', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
    registeredStudents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
      },
    ],
    registeredUsers: [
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

liveClassSchema.index({ course: 1, scheduledAt: 1 });
liveClassSchema.index({ isFreeDemo: 1, scheduledAt: 1 });

module.exports = mongoose.model('LiveClass', liveClassSchema);
