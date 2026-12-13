import { NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth';
import { getBillingStatus } from '@/lib/billing';

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session?.sub) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  return NextResponse.json(await getBillingStatus(session.sub));
}
