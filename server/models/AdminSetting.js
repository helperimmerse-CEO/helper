const mongoose = require('mongoose');

const adminSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'site_settings',
    },
    companyName: {
      type: String,
      default: 'HelperImmerse',
    },
    tagline: {
      type: String,
      default: 'Enterprise Software Engineering, ServiceNow Solutions & Career-Ready Tech Education',
    },
    contactEmail: {
      type: String,
      default: 'laxmi.helperimmerse@gmail.com',
    },
    supportPhone: {
      type: String,
      default: '+91 90000 00000',
    },
    headquarters: {
      type: String,
      default: 'Bengaluru & Remote Global Delivery',
    },
    globalAnnouncement: {
      type: String,
      default:
        'New Cohorts Open: ServiceNow ITSM/ITOM & Full-Stack MERN — Reserve Your Free Live Zoom Demo Class Today!',
    },
    globalAnnouncementActive: {
      type: Boolean,
      default: true,
    },
    globalAnnouncementLink: {
      type: String,
      default: '/education',
    },
    heroBannerTitle: {
      type: String,
      default: 'Software Development, ServiceNow Solutions & Career-Ready Tech Academy',
    },
    heroBannerSubtitle: {
      type: String,
      default:
        'Whether you are a business seeking custom web & ServiceNow engineering, a learner mastering ITSM/ITOM & MERN with live Zoom classes, or a professional looking for jobs & resume reviews — HelperImmerse is built for you.',
    },
    socialLinks: {
      linkedin: { type: String, default: 'https://linkedin.com' },
      github: { type: String, default: 'https://github.com' },
      youtube: { type: String, default: 'https://youtube.com' },
      twitter: { type: String, default: 'https://x.com' },
    },
    paymentInstructions: {
      type: String,
      default:
        'Submit your purchase request and transfer the course fee via UPI / Bank Transfer. Enter your transaction reference ID; an administrator will manually verify your payment and unlock full course PDFs and live Zoom class links.',
    },
    upiId: {
      type: String,
      default: 'helperimmerse@upi',
    },
    bankDetails: {
      type: String,
      default: 'Account Name: HelperImmerse Technologies | Verification via Admin Portal',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AdminSetting', adminSettingSchema);
