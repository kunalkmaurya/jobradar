import { emailButton, emailLayout, escapeHtml, type EmailContent } from './shared';

export function registrationCodeTemplate(code: string): EmailContent {
  return {
    subject: 'Verify your Job Radar account',
    html: emailLayout(
      'Verify your account',
      `<h1 style="margin-top:0;font-size:22px">Your verification code</h1><p>Enter this code to finish creating your account:</p><p style="font-size:30px;font-weight:700;letter-spacing:6px">${escapeHtml(code)}</p><p>This code expires in 10 minutes.</p>`,
      'If you did not request this, you can ignore this email.'
    ),
    text: `Your Job Radar verification code is ${code}. It expires in 10 minutes. If you did not request this, ignore this email.`,
  };
}

export function passwordResetTemplate(name: string, resetUrl: string): EmailContent {
  return {
    subject: 'Reset your Job Radar password',
    html: emailLayout(
      'Password reset',
      `<h1 style="margin-top:0;font-size:22px">Reset your password</h1><p>Hello ${escapeHtml(name)}, use the button below to set a new password. The link is valid for one hour.</p>${emailButton('Reset password', resetUrl)}<p style="word-break:break-all;font-size:12px">${escapeHtml(resetUrl)}</p>`,
      'If you did not request a password reset, you can ignore this email.'
    ),
    text: `Hello ${name},\n\nSet a new Job Radar password using this link (valid for one hour):\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
  };
}

export function welcomeTemplate(name: string, dashboardUrl: string): EmailContent {
  return {
    subject: 'Welcome to Job Radar',
    html: emailLayout(
      'Your workspace is ready',
      `<h1 style="margin-top:0;font-size:22px">Welcome, ${escapeHtml(name)}</h1><p>Save roles, track every application, and keep your follow-ups in one place.</p>${emailButton('Open your dashboard', dashboardUrl)}<p>You can choose a weekly or monthly job summary in your profile.</p>`,
      'You received this email because you created a Job Radar account.'
    ),
    text: `Welcome to Job Radar, ${name}!\n\nYour dashboard: ${dashboardUrl}\n\nChoose a weekly or monthly job summary in your profile.`,
  };
}
