import { Resend } from 'resend';
import {
  passwordResetTemplate,
  registrationCodeTemplate,
  welcomeTemplate,
} from './emailTemplates/account';
import { jobDigestTemplate, type DigestJobItem } from './emailTemplates/digest';
import type { EmailContent } from './emailTemplates/shared';

export type { DigestJobItem } from './emailTemplates/digest';

interface EmailResult {
  success: boolean;
  error?: string;
}

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  return apiKey ? new Resend(apiKey) : null;
}

async function sendEmail(to: string, content: EmailContent): Promise<EmailResult> {
  const resend = getResendClient();
  if (!resend) return { success: false, error: 'Email provider is not configured' };
  try {
    const result = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL?.trim() || 'Job Radar <onboarding@resend.dev>',
      to,
      ...content,
    });
    if (result.error) {
      console.error('Email delivery failed:', { subject: content.subject, error: result.error });
      return { success: false, error: result.error.message };
    }
    return { success: true };
  } catch (error) {
    console.error('Email delivery failed:', { subject: content.subject, error });
    return { success: false, error: 'Email provider unavailable' };
  }
}

export async function sendRegistrationCodeEmail(to: string, code: string): Promise<boolean> {
  return (await sendEmail(to, registrationCodeTemplate(code))).success;
}

export async function sendPasswordResetEmail({
  to,
  resetUrl,
  userName,
}: {
  to: string;
  resetUrl: string;
  userName?: string;
}): Promise<EmailResult> {
  return sendEmail(to, passwordResetTemplate(userName || to.split('@')[0], resetUrl));
}

export async function sendWelcomeEmail({
  to,
  userName,
  dashboardUrl,
}: {
  to: string;
  userName?: string;
  dashboardUrl?: string;
}): Promise<EmailResult> {
  const url =
    dashboardUrl || `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard`;
  return sendEmail(to, welcomeTemplate(userName || to.split('@')[0], url));
}

export async function sendJobDigestEmail({
  to,
  userName,
  frequency,
  jobs,
  dashboardUrl,
  periodLabel,
}: {
  to: string;
  userName?: string;
  frequency: 'weekly' | 'monthly';
  jobs: DigestJobItem[];
  dashboardUrl: string;
  periodLabel: string;
}): Promise<EmailResult> {
  return sendEmail(
    to,
    jobDigestTemplate({
      name: userName || to.split('@')[0],
      frequency,
      jobs,
      dashboardUrl,
      periodLabel,
    })
  );
}
