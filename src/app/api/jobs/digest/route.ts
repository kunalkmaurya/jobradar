import { NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth';
import { dispatchJobDigest, type DigestFrequency } from '@/lib/jobDigest';

export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (session?.role !== 'admin' && session?.role !== 'superadmin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  const frequency = body?.frequency as DigestFrequency | undefined;
  if (frequency !== 'weekly' && frequency !== 'monthly') {
    return NextResponse.json({ error: 'Choose weekly or monthly' }, { status: 400 });
  }
  try {
    return NextResponse.json(await dispatchJobDigest(frequency));
  } catch (error) {
    console.error('Manual digest dispatch failed:', error);
    return NextResponse.json({ error: 'Digest dispatch failed' }, { status: 503 });
  }
}
