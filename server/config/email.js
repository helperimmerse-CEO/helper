const nodemailer = require('nodemailer');

const hasEmailConfig = () =>
  Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASSWORD && process.env.SMTP_HOST);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

/**
 * Verifies SMTP readiness safely without crashing the app if credentials are not configured yet.
 */
async function verifySmtpConnection() {
  if (!hasEmailConfig()) {
    return { configured: false, verified: false, reason: 'SMTP credentials not configured' };
  }
  try {
    await transporter.verify();
    return { configured: true, verified: true };
  } catch (err) {
    console.error('[Email] SMTP verification warning:', err.message);
    return { configured: true, verified: false, reason: err.message };
  }
}

module.exports = {
  transporter,
  hasEmailConfig,
  verifySmtpConnection,
};
