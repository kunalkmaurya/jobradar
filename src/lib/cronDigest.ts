import { NextResponse } from 'next/server';
import { dispatchJobDigest, type DigestFrequency } from '@/lib/jobDigest';

export async function runScheduledDigest(request: Request, frequency: DigestFrequency) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    return NextResponse.json(await dispatchJobDigest(frequency));
  } catch (error) {
    console.error(`${frequency} digest dispatch failed:`, error);
    return NextResponse.json({ error: 'Digest dispatch failed' }, { status: 503 });
  }
}
