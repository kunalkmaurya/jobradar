import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { billingEvents, billingSubscriptions, users } from '@/db/schema';
import { verifyDodoWebhook } from '@/lib/dodo';

type DodoEvent = {
  type: string;
  timestamp: string;
  data: {
    subscription_id?: string;
    customer?: { customer_id?: string };
    customer_id?: string;
    metadata?: Record<string, string>;
    next_billing_date?: string;
    previous_billing_date?: string;
    product_id?: string;
    trial_period_days?: number;
    payment_id?: string;
    service_periods?: { subscription_id: string; starts_at: string; ends_at: string }[];
  };
};

const handledTypes = new Set([
  'subscription.active',
  'subscription.renewed',
  'subscription.past_due',
  'subscription.on_hold',
  'subscription.failed',
  'subscription.cancelled',
  'subscription.expired',
  'payment.succeeded',
]);

export async function POST(request: Request) {
  if (process.env.DODO_PAYMENTS_MODE !== 'test_mode') {
    return NextResponse.json({ error: 'Test webhooks only' }, { status: 503 });
  }
  const rawBody = await request.text();
  if (!verifyDodoWebhook(rawBody, request.headers)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }
  const eventId = request.headers.get('webhook-id');
  if (!eventId) return NextResponse.json({ error: 'Missing event ID' }, { status: 400 });
  let event: DodoEvent;
  try {
    event = JSON.parse(rawBody) as DodoEvent;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  if (!handledTypes.has(event.type)) return NextResponse.json({ received: true });
  const [processed] = await db
    .select({ id: billingEvents.id })
    .from(billingEvents)
    .where(eq(billingEvents.id, eventId))
    .limit(1);
  if (processed) return NextResponse.json({ received: true });

  const subscriptionId =
    event.data.subscription_id || event.data.service_periods?.[0]?.subscription_id;
  if (!subscriptionId)
    return NextResponse.json({ error: 'Missing subscription ID' }, { status: 422 });
  const [known] = await db
    .select()
    .from(billingSubscriptions)
    .where(eq(billingSubscriptions.providerSubscriptionId, subscriptionId))
    .limit(1);
  if (!known && event.type === 'payment.succeeded') {
    return NextResponse.json({ error: 'Subscription event required first' }, { status: 422 });
  }
  if (!known && event.data.product_id !== process.env.DODO_PRO_PRODUCT_ID) {
    return NextResponse.json({ error: 'Unexpected product' }, { status: 422 });
  }
  const userId = known?.userId || event.data.metadata?.job_radar_user_id;
  if (!userId) return NextResponse.json({ error: 'Missing account mapping' }, { status: 422 });
  if (
    known &&
    event.data.metadata?.job_radar_user_id &&
    event.data.metadata.job_radar_user_id !== known.userId
  ) {
    return NextResponse.json({ error: 'Account mapping mismatch' }, { status: 422 });
  }
  const [account] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!account) return NextResponse.json({ error: 'Account not found' }, { status: 422 });
  const [current] = await db
    .select()
    .from(billingSubscriptions)
    .where(eq(billingSubscriptions.userId, userId))
    .limit(1);
  if (current?.providerSubscriptionId && current.providerSubscriptionId !== subscriptionId) {
    return NextResponse.json(
      { error: 'A different subscription is linked to this account' },
      { status: 409 }
    );
  }

  const eventAt = new Date(event.timestamp);
  if (!Number.isFinite(eventAt.getTime()))
    return NextResponse.json({ error: 'Invalid timestamp' }, { status: 422 });
  const servicePeriod = event.data.service_periods?.find(
    (period) => period.subscription_id === subscriptionId
  );
  const nextBilling = event.data.next_billing_date ? new Date(event.data.next_billing_date) : null;
  const periodEnd = servicePeriod ? new Date(servicePeriod.ends_at) : nextBilling;
  const periodStart = servicePeriod
    ? new Date(servicePeriod.starts_at)
    : event.data.previous_billing_date
      ? new Date(event.data.previous_billing_date)
      : eventAt;
  const newer = !current?.lastEventAt || eventAt > current.lastEventAt;

  if (newer) {
    if (
      (event.type === 'subscription.active' ||
        event.type === 'subscription.renewed' ||
        event.type === 'payment.succeeded') &&
      periodEnd &&
      periodEnd > eventAt
    ) {
      const startsTrial =
        event.type === 'subscription.active' &&
        !current &&
        Number(event.data.trial_period_days) > 0;
      const newPeriod = !current?.periodEnd || periodEnd > current.periodEnd;
      const nextStatus = startsTrial ? 'trial' : 'active';
      await db
        .insert(billingSubscriptions)
        .values({
          userId,
          providerSubscriptionId: subscriptionId,
          providerCustomerId: event.data.customer?.customer_id || event.data.customer_id,
          status: nextStatus,
          periodStart,
          periodEnd,
          creditsUsed: 0,
          lastEventAt: eventAt,
        })
        .onConflictDoUpdate({
          target: billingSubscriptions.userId,
          set: {
            status: nextStatus,
            providerSubscriptionId: subscriptionId,
            periodStart: newPeriod ? periodStart : current?.periodStart,
            periodEnd: newPeriod ? periodEnd : current?.periodEnd,
            creditsUsed: newPeriod ? 0 : current?.creditsUsed,
            lastEventAt: eventAt,
            updatedAt: new Date(),
          },
        });
    } else if (current && event.type !== 'payment.succeeded') {
      const status = event.type.split('.')[1];
      await db
        .update(billingSubscriptions)
        .set({ status, lastEventAt: eventAt, updatedAt: new Date() })
        .where(eq(billingSubscriptions.userId, userId));
    }
  }
  await db.insert(billingEvents).values({ id: eventId, type: event.type }).onConflictDoNothing();
  return NextResponse.json({ received: true });
}
