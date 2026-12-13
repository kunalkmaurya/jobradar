import { db } from '@/db';
import { telemetryEvents } from '@/db/schema';

type EventName =
  | 'login_succeeded'
  | 'login_failed'
  | 'signup_succeeded'
  | 'job_saved'
  | 'job_status_changed'
  | 'followup_set'
  | 'feed_job_tracked'
  | 'workspace_created'
  | 'invite_join_succeeded'
  | 'ingestion_completed'
  | 'ingestion_failed'
  | 'digest_sent'
  | 'digest_failed'
  | 'superadmin_viewed'
  | 'route_viewed';

const allowedProperties = new Set([
  'method',
  'reason',
  'status',
  'previousStatus',
  'durationMs',
  'route',
  'target',
]);

export async function recordTelemetry(event: {
  name: EventName;
  actorUserId?: string | null;
  workspaceId?: string | null;
  requestId?: string | null;
  outcome: 'success' | 'failure';
  source: string;
  properties?: Record<string, string | number | boolean>;
}) {
  if (!process.env.DATABASE_URL) return;
  const properties = Object.fromEntries(
    Object.entries(event.properties || {}).filter(([key]) => allowedProperties.has(key))
  );
  try {
    await db.insert(telemetryEvents).values({
      name: event.name,
      actorUserId: event.actorUserId || null,
      workspaceId: event.workspaceId || null,
      requestId: event.requestId || null,
      outcome: event.outcome,
      source: event.source.slice(0, 40),
      properties,
    });
  } catch (error) {
    console.error('Telemetry write failed', { event: event.name, error });
  }
}
