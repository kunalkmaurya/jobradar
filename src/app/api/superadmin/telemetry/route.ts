import { NextResponse } from 'next/server';
import { and, count, countDistinct, desc, eq, gte, sql } from 'drizzle-orm';
import { db } from '@/db';
import { telemetryEvents } from '@/db/schema';
import { getSessionFromCookies } from '@/lib/auth';

export async function GET() {
  const session = await getSessionFromCookies();
  if (session?.role !== 'superadmin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const events = await db
      .select({
        id: telemetryEvents.id,
        name: telemetryEvents.name,
        outcome: telemetryEvents.outcome,
        source: telemetryEvents.source,
        occurredAt: telemetryEvents.occurredAt,
        actorUserId: telemetryEvents.actorUserId,
      })
      .from(telemetryEvents)
      .where(gte(telemetryEvents.occurredAt, since))
      .orderBy(desc(telemetryEvents.occurredAt))
      .limit(100);
    const [eventCounts, active, routeVisits] = await Promise.all([
      db
        .select({ name: telemetryEvents.name, value: count() })
        .from(telemetryEvents)
        .where(gte(telemetryEvents.occurredAt, since))
        .groupBy(telemetryEvents.name),
      db
        .select({ value: countDistinct(telemetryEvents.actorUserId) })
        .from(telemetryEvents)
        .where(and(gte(telemetryEvents.occurredAt, since), eq(telemetryEvents.outcome, 'success'))),
      db
        .select({
          route: sql<string>`${telemetryEvents.properties}->>'route'`,
          visits: count(),
          users: countDistinct(telemetryEvents.actorUserId),
        })
        .from(telemetryEvents)
        .where(
          and(gte(telemetryEvents.occurredAt, since), eq(telemetryEvents.name, 'route_viewed'))
        )
        .groupBy(sql`${telemetryEvents.properties}->>'route'`),
    ]);
    const counts = eventCounts.reduce<Record<string, number>>((result, event) => {
      result[event.name] = Number(event.value);
      return result;
    }, {});
    return NextResponse.json(
      {
        available: true,
        source: 'telemetry_events',
        window: 'Counts: last 7 days; recent events: latest 100',
        updatedAt: new Date().toISOString(),
        counts,
        activeUsers: Number(active[0]?.value || 0),
        routeVisits: routeVisits
          .map(({ route, visits, users }) => ({
            route,
            visits: Number(visits),
            users: Number(users),
          }))
          .sort((a, b) => b.visits - a.visits),
        events,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('Telemetry query failed', error);
    return NextResponse.json(
      { available: false, error: 'Telemetry store unavailable' },
      { status: 503 }
    );
  }
}
