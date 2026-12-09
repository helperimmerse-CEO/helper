const mongoose = require('mongoose');

const studentEnquirySchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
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
    interestedProgram: {
      type: String,
      default: 'ServiceNow ITSM/ITOM Training',
    },
    currentBackground: {
      type: String,
      default: '',
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['New', 'Counselled', 'Enrolled', 'Closed'],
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

studentEnquirySchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('StudentEnquiry', studentEnquirySchema);
