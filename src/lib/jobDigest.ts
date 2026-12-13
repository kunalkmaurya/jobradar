import { and, desc, eq, gte, lt } from 'drizzle-orm';
import { db } from '@/db';
import { digestDeliveries, jobs, users } from '@/db/schema';
import { sendJobDigestEmail, type DigestJobItem } from '@/lib/email';
import { recordTelemetry } from '@/lib/telemetry';

export type DigestFrequency = 'weekly' | 'monthly';

export function digestPeriod(frequency: DigestFrequency, now = new Date()) {
  const current = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  let until: Date;
  let since: Date;
  if (frequency === 'weekly') {
    const daysSinceMonday = (current.getUTCDay() + 6) % 7;
    until = new Date(current.getTime() - daysSinceMonday * 86_400_000);
    since = new Date(until.getTime() - 7 * 86_400_000);
  } else {
    until = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth(), 1));
    since = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() - 1, 1));
  }
  const format = (date: Date) =>
    date.toLocaleDateString('en-US', {
      timeZone: 'UTC',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  return {
    since,
    until,
    periodKey: since.toISOString().slice(0, 10),
    label: `${format(since)}–${format(new Date(until.getTime() - 1))}`,
  };
}

export async function dispatchJobDigest(frequency: DigestFrequency, now = new Date()) {
  if (
    !process.env.DATABASE_URL ||
    !process.env.RESEND_API_KEY ||
    !process.env.NEXT_PUBLIC_APP_URL
  ) {
    throw new Error('Database, Resend, and app URL must be configured before sending digests');
  }
  const period = digestPeriod(frequency, now);
  const subscribers = await db
    .select({ id: users.id, email: users.email, name: users.name })
    .from(users)
    .where(eq(users.jobDigestFrequency, frequency));
  const dashboardUrl = new URL('/dashboard', process.env.NEXT_PUBLIC_APP_URL).toString();
  let sent = 0;
  let failed = 0;
  let skipped = 0;

  for (const user of subscribers) {
    const recent = await db
      .select({
        company: jobs.company,
        role: jobs.role,
        location: jobs.location,
        status: jobs.status,
        followUpDate: jobs.followUpDate,
      })
      .from(jobs)
      .where(
        and(
          eq(jobs.userId, user.id),
          gte(jobs.updatedAt, period.since),
          lt(jobs.updatedAt, period.until)
        )
      )
      .orderBy(desc(jobs.updatedAt))
      .limit(8);
    if (recent.length === 0) {
      skipped++;
      continue;
    }
    const [claim] = await db
      .insert(digestDeliveries)
      .values({ userId: user.id, frequency, periodKey: period.periodKey })
      .onConflictDoNothing()
      .returning({ id: digestDeliveries.id });
    if (!claim) {
      skipped++;
      continue;
    }
    const items: DigestJobItem[] = recent.map((job) => ({
      company: job.company,
      role: job.role,
      location: job.location,
      status: job.status,
      followUpDate: job.followUpDate,
    }));
    const result = await sendJobDigestEmail({
      to: user.email,
      userName: user.name || undefined,
      frequency,
      jobs: items,
      dashboardUrl,
      periodLabel: period.label,
    });
    if (result.success) {
      await db
        .update(digestDeliveries)
        .set({ sentAt: new Date() })
        .where(eq(digestDeliveries.id, claim.id));
      sent++;
    } else {
      await db.delete(digestDeliveries).where(eq(digestDeliveries.id, claim.id));
      failed++;
    }
    await recordTelemetry({
      name: result.success ? 'digest_sent' : 'digest_failed',
      actorUserId: user.id,
      outcome: result.success ? 'success' : 'failure',
      source: 'email_digest',
      properties: { method: frequency, reason: result.success ? 'delivered' : 'provider_failure' },
    });
  }
  return {
    frequency,
    period: period.label,
    subscribers: subscribers.length,
    sent,
    failed,
    skipped,
  };
}
