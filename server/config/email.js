const nodemailer = require('nodemailer');
const { getRuntimeEnv } = require('./runtimeEnv');

const hasEmailConfig = () => {
  const env = getRuntimeEnv();
  return Boolean(env.EMAIL_USER && env.EMAIL_PASSWORD && env.SMTP_HOST);
};

const initialEnv = getRuntimeEnv();
const transporter = nodemailer.createTransport({
  host: initialEnv.SMTP_HOST,
  port: initialEnv.SMTP_PORT,
  secure: initialEnv.SMTP_SECURE,
  auth: {
    user: initialEnv.EMAIL_USER,
    pass: initialEnv.EMAIL_PASSWORD,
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
