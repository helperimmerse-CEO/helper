const { transporter, hasEmailConfig } = require('../config/email');

const FROM_ADDRESS = `HelperImmerse <${process.env.EMAIL_USER || 'laxmi.helperimmerse@gmail.com'}>`;
const ADMIN_NOTIFICATION_EMAIL = process.env.EMAIL_USER || 'laxmi.helperimmerse@gmail.com';

function wrapEmailLayout({ title, subtitle, bodyHtml, ctaLabel, ctaUrl }) {
  const safeCta =
    ctaLabel && ctaUrl
      ? `<div style="margin: 28px 0;">
           <a href="${ctaUrl}" style="display:inline-block;padding:12px 24px;background:#1d4ed8;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;">${ctaLabel}</a>
         </div>`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><title>${title}</title></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td style="background:linear-gradient(135deg,#0f172a,#1e3a8a);padding:28px 32px;color:#ffffff;">
              <div style="font-size:20px;font-weight:700;letter-spacing:0.3px;">HelperImmerse</div>
              <div style="font-size:12px;color:#93c5fd;margin-top:4px;">Software Engineering • ServiceNow • Career-Ready Education</div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 8px 0;font-size:22px;color:#0f172a;">${title}</h1>
              ${subtitle ? `<p style="margin:0 0 20px 0;font-size:14px;color:#475569;">${subtitle}</p>` : ''}
              <div style="font-size:15px;line-height:1.65;color:#334155;">
                ${bodyHtml}
              </div>
              ${safeCta}
              <hr style="border:none;border-top:1px solid #e2e8f0;margin:28px 0;" />
              <p style="margin:0;font-size:12px;color:#64748b;line-height:1.5;">
                HelperImmerse Platform • Contact: laxmi.helperimmerse@gmail.com<br/>
                This is an automated transactional message from HelperImmerse. Please do not share passwords or sensitive tokens over email.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Sends a single email gracefully without crashing the application if SMTP is unconfigured or fails.
 */
async function sendEmailSafe({ to, subject, html, text }) {
  if (!to) return { sent: false, reason: 'No recipient specified' };
  if (!hasEmailConfig()) {
    return { sent: false, reason: 'SMTP not configured (development mode)' };
  }
  try {
    const info = await transporter.sendMail({
      from: FROM_ADDRESS,
      to,
      subject,
      html,
      text: text || subject,
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error('[Email] Delivery error:', err.message);
    return { sent: false, reason: 'SMTP delivery failed' };
  }
}

const getClientBaseUrl = () =>
  (
    process.env.CLIENT_URL ||
    (process.env.NODE_ENV === 'production' || process.env.VERCEL
      ? 'https://helper-client.vercel.app'
      : 'http://localhost:5173')
  ).replace(/\/+$/, '');

async function sendStudentRegistrationEmail({ name, email, studentCode }) {
  return sendEmailSafe({
    to: email,
    subject: 'Welcome to HelperImmerse — Student Account Confirmed',
    html: wrapEmailLayout({
      title: `Welcome aboard, ${name}!`,
      subtitle: 'Your HelperImmerse Student Portal is now active.',
      bodyHtml: `
        <p>Thank you for registering as a student with <strong>HelperImmerse</strong>.</p>
        <p><strong>Student ID:</strong> ${studentCode}</p>
        <p>You can now browse ServiceNow ITSM, ITOM, and Full-Stack MERN programs, submit purchase requests, access approved PDF notes &amp; recorded lectures, and register for live mentor-led classes.</p>
      `,
      ctaLabel: 'Open Student Dashboard',
      ctaUrl: `${getClientBaseUrl()}/login`,
    }),
  });
}

async function sendClientRegistrationEmail({ name, email, companyName, clientCode }) {
  return sendEmailSafe({
    to: email,
    subject: 'Welcome to HelperImmerse — Client Portal Ready',
    html: wrapEmailLayout({
      title: `Welcome, ${name}`,
      subtitle: `Client workspace initialized for ${companyName}.`,
      bodyHtml: `
        <p>Your <strong>HelperImmerse Client Account</strong> (${clientCode}) is active.</p>
        <p>From your dashboard you can submit software development or ServiceNow service requests, track active projects, collaborate with your assigned delivery contact, and raise technical support tickets.</p>
      `,
      ctaLabel: 'Access Client Portal',
      ctaUrl: `${getClientBaseUrl()}/login`,
    }),
  });
}

async function sendEmployeeOnboardingEmail({ name, email, employeeCode, department, designation, temporaryPassword }) {
  return sendEmailSafe({
    to: email,
    subject: 'HelperImmerse Employee Onboarding Credentials',
    html: wrapEmailLayout({
      title: `Welcome to the HelperImmerse Team, ${name}`,
      subtitle: `${designation} — ${department}`,
      bodyHtml: `
        <p>Your corporate employee account has been provisioned by Administration.</p>
        <ul>
          <li><strong>Employee Code:</strong> ${employeeCode}</li>
          <li><strong>Department:</strong> ${department}</li>
          <li><strong>Designation:</strong> ${designation}</li>
          ${temporaryPassword ? `<li><strong>Temporary Password:</strong> ${temporaryPassword}</li>` : ''}
        </ul>
        <p>Please sign in via the common Login portal (select <strong>Employee</strong>) and update your password immediately.</p>
      `,
      ctaLabel: 'Sign In to Employee Portal',
      ctaUrl: `${getClientBaseUrl()}/login`,
    }),
  });
}

async function sendPasswordResetEmail({ name, email, resetUrl }) {
  return sendEmailSafe({
    to: email,
    subject: 'HelperImmerse Password Reset Request',
    html: wrapEmailLayout({
      title: 'Reset Your Password',
      subtitle: `Account: ${email}`,
      bodyHtml: `
        <p>Hi ${name || 'there'},</p>
        <p>We received a request to reset your HelperImmerse account password. This link expires in <strong>30 minutes</strong>.</p>
        <p>If you did not initiate this request, you may safely ignore this email.</p>
      `,
      ctaLabel: 'Reset Password',
      ctaUrl: resetUrl,
    }),
  });
}

async function sendCourseEnrollmentEmail({ name, email, courseTitle, status }) {
  return sendEmailSafe({
    to: email,
    subject: `Course Enrollment Update: ${courseTitle}`,
    html: wrapEmailLayout({
      title: 'Course Enrollment Confirmation',
      subtitle: courseTitle,
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>Your enrollment status for <strong>${courseTitle}</strong> is currently: <strong>${status}</strong>.</p>
        <p>Once payment verification is approved, all recorded lectures, course notes, and PDF resources unlock automatically in your Student Dashboard.</p>
      `,
      ctaLabel: 'View My Courses',
      ctaUrl: `${getClientBaseUrl()}/student/dashboard`,
    }),
  });
}

async function sendPaymentApprovedEmail({ name, email, courseTitle, amount, currency, transactionReference }) {
  return sendEmailSafe({
    to: email,
    subject: `Payment Approved — Full Access Unlocked: ${courseTitle}`,
    html: wrapEmailLayout({
      title: 'Payment Verified & Approved',
      subtitle: `${courseTitle} (${currency} ${amount})`,
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>Great news! Your payment (Reference: <strong>${transactionReference}</strong>) has been manually verified and <strong>Approved</strong>.</p>
        <p>Your full course access—including recorded lectures, downloadable PDFs, assignments, and live class registrations—is now unlocked.</p>
      `,
      ctaLabel: 'Start Learning Now',
      ctaUrl: `${getClientBaseUrl()}/student/dashboard`,
    }),
  });
}

async function sendPaymentRejectedEmail({ name, email, courseTitle, transactionReference, remarks }) {
  return sendEmailSafe({
    to: email,
    subject: `Payment Verification Update: ${courseTitle}`,
    html: wrapEmailLayout({
      title: 'Payment Could Not Be Verified',
      subtitle: `Reference: ${transactionReference}`,
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>Your recent purchase request for <strong>${courseTitle}</strong> was marked as <strong>Rejected</strong>.</p>
        <p><strong>Admin Remarks:</strong> ${remarks || 'Transaction reference did not match our records.'}</p>
        <p>Please review your payment details or submit a support request from your Student Dashboard.</p>
      `,
      ctaLabel: 'Check Payment History',
      ctaUrl: `${getClientBaseUrl()}/student/dashboard`,
    }),
  });
}

async function sendLiveClassNotificationEmail({ name, email, courseTitle, classTitle, scheduledAt, meetingLink }) {
  const formattedDate = new Date(scheduledAt).toUTCString();
  return sendEmailSafe({
    to: email,
    subject: `Live Class Scheduled: ${classTitle}`,
    html: wrapEmailLayout({
      title: 'Upcoming Live Class Notification',
      subtitle: courseTitle,
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>A live session has been scheduled for your course:</p>
        <ul>
          <li><strong>Session:</strong> ${classTitle}</li>
          <li><strong>Schedule:</strong> ${formattedDate}</li>
          ${meetingLink ? `<li><strong>Meeting Link:</strong> <a href="${meetingLink}">${meetingLink}</a></li>` : ''}
        </ul>
      `,
      ctaLabel: 'Open Student Dashboard',
      ctaUrl: `${getClientBaseUrl()}/student/dashboard`,
    }),
  });
}

async function sendJobApplicationConfirmationEmail({ fullName, email, jobTitle }) {
  return sendEmailSafe({
    to: email,
    subject: `Application Received — ${jobTitle} at HelperImmerse`,
    html: wrapEmailLayout({
      title: 'Application Submitted Successfully',
      subtitle: `Position: ${jobTitle}`,
      bodyHtml: `
        <p>Dear ${fullName},</p>
        <p>Thank you for applying for <strong>${jobTitle}</strong> at HelperImmerse.</p>
        <p>Our talent engineering team will review your resume and reach out if your profile matches our current hiring needs.</p>
      `,
    }),
  });
}

async function sendClientEnquiryConfirmationEmail({ name, email, serviceType }) {
  return sendEmailSafe({
    to: email,
    subject: `Enquiry Received — ${serviceType} | HelperImmerse`,
    html: wrapEmailLayout({
      title: 'We Received Your Project Enquiry',
      subtitle: `Service: ${serviceType}`,
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>Thank you for reaching out to HelperImmerse regarding <strong>${serviceType}</strong>.</p>
        <p>Our solutions architect will review your requirements and respond shortly.</p>
      `,
    }),
  });
}

async function sendStudentEnquiryConfirmationEmail({ name, email, interestedProgram }) {
  return sendEmailSafe({
    to: email,
    subject: `Education Enquiry Received — ${interestedProgram}`,
    html: wrapEmailLayout({
      title: 'Thank You for Contacting HelperImmerse Education',
      subtitle: interestedProgram,
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>We have received your enquiry about <strong>${interestedProgram}</strong>. An academic counselor will get back to you with syllabus details, batch timings, and guidance.</p>
      `,
    }),
  });
}

async function sendCareerSupportConfirmationEmail({ name, email, supportTopic }) {
  return sendEmailSafe({
    to: email,
    subject: `Career Support Request Received — ${supportTopic}`,
    html: wrapEmailLayout({
      title: 'Career Support Request Logged',
      subtitle: supportTopic,
      bodyHtml: `
        <p>Hi ${name},</p>
        <p>Your career support request regarding <strong>${supportTopic}</strong> has been logged with our mentoring team.</p>
      `,
    }),
  });
}

async function sendAdminNotificationEmail({ subject, heading, detailsHtml }) {
  return sendEmailSafe({
    to: ADMIN_NOTIFICATION_EMAIL,
    subject: `[HelperImmerse Admin] ${subject}`,
    html: wrapEmailLayout({
      title: heading,
      subtitle: 'Administrative Alert',
      bodyHtml: detailsHtml,
      ctaLabel: 'Open Admin Console',
      ctaUrl: `${getClientBaseUrl()}/admin/dashboard`,
    }),
  });
}

module.exports = {
  sendEmailSafe,
  sendStudentRegistrationEmail,
  sendClientRegistrationEmail,
  sendEmployeeOnboardingEmail,
  sendPasswordResetEmail,
  sendCourseEnrollmentEmail,
  sendPaymentApprovedEmail,
  sendPaymentRejectedEmail,
  sendLiveClassNotificationEmail,
  sendJobApplicationConfirmationEmail,
  sendClientEnquiryConfirmationEmail,
  sendStudentEnquiryConfirmationEmail,
  sendCareerSupportConfirmationEmail,
  sendAdminNotificationEmail,
};
