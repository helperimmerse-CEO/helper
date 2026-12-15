const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      default: null,
    },
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    isFreeEmployeeAccess: {
      type: Boolean,
      default: false,
    },
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment',
      default: null,
    },
    accessStatus: {
      type: String,
      enum: ['pending_payment', 'active', 'revoked', 'completed'],
      default: 'pending_payment',
    },
    progressPercent: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    completedLectureIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'RecordedLecture',
      },
    ],
    assignments: [
      {
        title: { type: String, required: true },
        status: {
          type: String,
          enum: ['Assigned', 'Submitted', 'Reviewed'],
          default: 'Assigned',
        },
        submissionNote: { type: String, default: '' },
        submittedAt: { type: Date, default: null },
        feedback: { type: String, default: '' },
      },
    ],
    enrolledAt: {
      type: Date,
      default: Date.now,
    },
    approvedBy: {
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

enrollmentSchema.index(
  { student: 1, course: 1 },
  { unique: true, partialFilterExpression: { student: { $type: 'objectId' } } }
);
enrollmentSchema.index(
  { employee: 1, course: 1 },
  { unique: true, partialFilterExpression: { employee: { $type: 'objectId' } } }
);
enrollmentSchema.index({ accessStatus: 1 });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
