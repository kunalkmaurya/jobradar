import { and, eq, gt, isNull, lt, ne, or, sql } from 'drizzle-orm';
import { db } from '@/db';
import { billingSubscriptions } from '@/db/schema';

export const MONTHLY_AI_CREDITS = 60;
export const DAILY_AI_CREDITS = 20;
export const TRIAL_AI_CREDITS = 20;
type Reservation = { periodStart: Date; day: string };

export class BillingError extends Error {
  constructor(public code: 'SUBSCRIPTION_REQUIRED' | 'CREDITS_EXHAUSTED' | 'DAILY_LIMIT') {
    super(
      code === 'DAILY_LIMIT'
        ? 'Daily AI capture limit reached'
        : code === 'CREDITS_EXHAUSTED'
          ? 'No AI captures remain this billing period'
          : 'An active subscription is required for AI capture'
    );
  }
}

export function billingEnabled() {
  return process.env.BILLING_ENABLED === 'true';
}

export async function getBillingStatus(userId: string) {
  const today = new Date().toISOString().slice(0, 10);
  let subscription: typeof billingSubscriptions.$inferSelect | undefined;
  try {
    [subscription] = await db
      .select()
      .from(billingSubscriptions)
      .where(eq(billingSubscriptions.userId, userId))
      .limit(1);
  } catch (error) {
    if (billingEnabled()) throw error;
  }
  const active =
    (subscription?.status === 'active' || subscription?.status === 'trial') &&
    Boolean(subscription.periodEnd && subscription.periodEnd > new Date());
  const isTrial = active && subscription?.status === 'trial';
  const creditLimit = subscription?.status === 'trial' ? TRIAL_AI_CREDITS : MONTHLY_AI_CREDITS;
  return {
    enabled: billingEnabled(),
    plan: active ? (isTrial ? 'trial' : 'pro') : 'free',
    status: subscription?.status || 'none',
    creditsRemaining: active ? Math.max(0, creditLimit - (subscription?.creditsUsed || 0)) : 0,
    creditsTotal: creditLimit,
    dailyRemaining: active
      ? Math.max(
          0,
          DAILY_AI_CREDITS -
            (subscription?.dailyCreditsDate === today ? subscription.dailyCreditsUsed : 0)
        )
      : 0,
    dailyTotal: DAILY_AI_CREDITS,
    periodEnd: subscription?.periodEnd || null,
  };
}

export async function reserveAiCredit(userId: string): Promise<Reservation | null> {
  if (!billingEnabled()) return null;
  const today = new Date().toISOString().slice(0, 10);
  const [updated] = await db
    .update(billingSubscriptions)
    .set({
      creditsUsed: sql`${billingSubscriptions.creditsUsed} + 1`,
      dailyCreditsUsed: sql`CASE WHEN ${billingSubscriptions.dailyCreditsDate} = ${today} THEN ${billingSubscriptions.dailyCreditsUsed} + 1 ELSE 1 END`,
      dailyCreditsDate: today,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(billingSubscriptions.userId, userId),
        or(eq(billingSubscriptions.status, 'active'), eq(billingSubscriptions.status, 'trial')),
        gt(billingSubscriptions.periodEnd, new Date()),
        lt(
          billingSubscriptions.creditsUsed,
          sql`CASE WHEN ${billingSubscriptions.status} = 'trial' THEN ${TRIAL_AI_CREDITS} ELSE ${MONTHLY_AI_CREDITS} END`
        ),
        or(
          isNull(billingSubscriptions.dailyCreditsDate),
          ne(billingSubscriptions.dailyCreditsDate, today),
          lt(billingSubscriptions.dailyCreditsUsed, DAILY_AI_CREDITS)
        )
      )
    )
    .returning({ periodStart: billingSubscriptions.periodStart });
  if (updated?.periodStart) return { periodStart: updated.periodStart, day: today };
  const status = await getBillingStatus(userId);
  throw new BillingError(
    status.plan === 'free'
      ? 'SUBSCRIPTION_REQUIRED'
      : status.dailyRemaining === 0
        ? 'DAILY_LIMIT'
        : 'CREDITS_EXHAUSTED'
  );
}

export async function refundAiCredit(userId: string, reservation: Reservation | null) {
  if (!reservation) return;
  await db
    .update(billingSubscriptions)
    .set({
      creditsUsed: sql`GREATEST(${billingSubscriptions.creditsUsed} - 1, 0)`,
      dailyCreditsUsed: sql`CASE WHEN ${billingSubscriptions.dailyCreditsDate} = ${reservation.day} THEN GREATEST(${billingSubscriptions.dailyCreditsUsed} - 1, 0) ELSE ${billingSubscriptions.dailyCreditsUsed} END`,
    })
    .where(
      and(
        eq(billingSubscriptions.userId, userId),
        eq(billingSubscriptions.periodStart, reservation.periodStart)
      )
    );
}
