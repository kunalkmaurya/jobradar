import { NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth';
import { createDodoCheckout } from '@/lib/dodo';
import { getBillingStatus } from '@/lib/billing';

export async function POST() {
  const session = await getSessionFromCookies();
  if (!session?.sub) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  if (process.env.DODO_PAYMENTS_MODE !== 'test_mode') {
    return NextResponse.json({ error: 'Checkout is available in test mode only' }, { status: 503 });
  }
  const status = await getBillingStatus(session.sub);
  if (status.status !== 'none') {
    return NextResponse.json(
      { error: 'This account already has a test subscription record' },
      { status: 409 }
    );
  }
  try {
    const url = await createDodoCheckout({
      id: session.sub,
      email: session.email,
      name: session.name,
    });
    return NextResponse.json({ url });
  } catch (error) {
    console.error('[Billing checkout]', error);
    return NextResponse.json({ error: 'Could not start checkout' }, { status: 502 });
  }
}
