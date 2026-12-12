const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    employeeCode: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      required: true,
      enum: [
        'Engineering',
        'ServiceNow Practice',
        'Education & Training',
        'Client Delivery',
        'Technical Support',
        'Operations',
        'HR & Talent',
      ],
      default: 'Engineering',
    },
    designation: {
      type: String,
      required: true,
      trim: true,
      default: 'Software Engineer',
    },
    experienceYears: {
      type: String,
      trim: true,
      default: '0-1 Years',
    },
    joiningDate: {
      type: Date,
      default: Date.now,
    },
    skills: {
      type: [String],
      default: [],
    },
    bio: {
      type: String,
      trim: true,
      default: '',
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

employeeSchema.index({ department: 1, isDeleted: 1 });

module.exports = mongoose.model('Employee', employeeSchema);
