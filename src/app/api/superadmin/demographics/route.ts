import { NextResponse } from 'next/server';
import { and, desc, gte, isNotNull } from 'drizzle-orm';
import { db } from '@/db';
import { authEvents } from '@/db/schema';
import { getSessionFromCookies } from '@/lib/auth';

export async function GET() {
  const session = await getSessionFromCookies();
  if (session?.role !== 'superadmin') {
    return NextResponse.json({ error: 'Super admin access required' }, { status: 403 });
  }

  try {
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const latest = await db
      .selectDistinctOn([authEvents.userId], {
        userId: authEvents.userId,
        countryCode: authEvents.countryCode,
      })
      .from(authEvents)
      .where(and(isNotNull(authEvents.userId), gte(authEvents.createdAt, since)))
      .orderBy(authEvents.userId, desc(authEvents.createdAt));

    const counts = new Map<string, number>();
    for (const event of latest) {
      const country = event.countryCode || 'Unknown';
      counts.set(country, (counts.get(country) || 0) + 1);
    }
    const countries = [...counts]
      .map(([code, users]) => ({ code, users }))
      .sort((a, b) => b.users - a.users);

    return NextResponse.json(
      {
        source: process.env.VERCEL === '1' ? 'Vercel IP country header' : 'Unavailable',
        updatedAt: new Date().toISOString(),
        windowDays: 30,
        totalUsers: latest.length,
        countries,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('Demographics query failed:', error);
    return NextResponse.json({ error: 'Demographics are unavailable' }, { status: 503 });
  }
}
