import { emailButton, emailLayout, escapeHtml, type EmailContent } from './shared';

export interface DigestJobItem {
  company: string;
  role: string;
  location?: string;
  status: string;
  followUpDate?: string | null;
}

interface DigestTemplateParams {
  name: string;
  frequency: 'weekly' | 'monthly';
  jobs: DigestJobItem[];
  dashboardUrl: string;
  periodLabel: string;
}

export function jobDigestTemplate({
  name,
  frequency,
  jobs,
  dashboardUrl,
  periodLabel,
}: DigestTemplateParams): EmailContent {
  const label = frequency === 'weekly' ? 'Weekly' : 'Monthly';
  const cards = jobs
    .map(
      (job) =>
        `<div style="padding:14px 0;border-bottom:1px solid #dfe5ee"><strong style="color:#172b4d">${escapeHtml(job.role)}</strong><div>${escapeHtml(job.company)}${job.location ? ` · ${escapeHtml(job.location)}` : ''}</div><div style="color:#66758c;font-size:12px">${escapeHtml(job.status)}${job.followUpDate ? ` · Follow up ${escapeHtml(job.followUpDate)}` : ''}</div></div>`
    )
    .join('');
  return {
    subject: `Your ${label.toLowerCase()} Job Radar summary`,
    html: emailLayout(
      `${label} job summary · ${periodLabel}`,
      `<h1 style="margin-top:0;font-size:22px">Your job search, at a glance</h1><p>Hello ${escapeHtml(name)}, here are ${jobs.length} roles you updated during ${escapeHtml(periodLabel)}.</p>${cards}${emailButton('Review your dashboard', dashboardUrl)}`,
      `You chose a ${frequency} summary. Change or turn it off in your Job Radar profile.`
    ),
    text: `Your ${label.toLowerCase()} Job Radar summary · ${periodLabel}\n\nHello ${name}, here are ${jobs.length} roles you updated:\n\n${jobs.map((job) => `- ${job.role} at ${job.company}${job.location ? ` · ${job.location}` : ''} · ${job.status}${job.followUpDate ? ` · Follow up ${job.followUpDate}` : ''}`).join('\n')}\n\nReview your dashboard: ${dashboardUrl}\nChange your email preference in your Job Radar profile.`,
  };
}
