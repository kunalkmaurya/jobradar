import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { authEvents, telemetryEvents, users } from '@/db/schema';
import { getSessionFromCookies, resolveUserRole } from '@/lib/auth';
import { AccountRoleControl } from '@/components/superadmin/AccountRoleControl';
import { AccountActivityCharts } from '@/components/superadmin/AccountActivityCharts';
import { AccountActivityHistory } from '@/components/superadmin/AccountActivityHistory';

export default async function AccountActivityPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromCookies();
  if (session?.role !== 'superadmin') redirect('/dashboard');
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();

  const [account] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  if (!account) notFound();

  const [activity, signIns] = await Promise.all([
    db
      .select({
        id: telemetryEvents.id,
        name: telemetryEvents.name,
        source: telemetryEvents.source,
        outcome: telemetryEvents.outcome,
        properties: telemetryEvents.properties,
        occurredAt: telemetryEvents.occurredAt,
      })
      .from(telemetryEvents)
      .where(eq(telemetryEvents.actorUserId, id))
      .orderBy(desc(telemetryEvents.occurredAt))
      .limit(100),
    db
      .select({
        id: authEvents.id,
        method: authEvents.method,
        device: authEvents.device,
        ipAddress: authEvents.ipAddress,
        createdAt: authEvents.createdAt,
      })
      .from(authEvents)
      .where(eq(authEvents.userId, id))
      .orderBy(desc(authEvents.createdAt))
      .limit(30),
  ]);
  const visits = activity.filter((event) => event.name === 'route_viewed');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-7 py-8 sm:py-10 text-(--text-primary)">
      <Link href="/superadmin/accounts" className="text-sm text-(--accent-primary) hover:underline">
        Back to accounts
      </Link>
      <h1 className="mt-5 text-3xl font-bold tracking-tight">{account.name || 'Unnamed user'}</h1>
      <p className="mt-2 text-sm text-(--text-secondary)">
        {account.email} · {resolveUserRole(account.email, account.role)} · Joined{' '}
        {account.createdAt.toLocaleDateString()}
      </p>
      <p className="mt-3 text-xs text-(--text-muted)">
        Recent recorded activity only. Events from before telemetry was enabled are unavailable.
      </p>
      <AccountRoleControl
        accountId={account.id}
        role={resolveUserRole(account.email, account.role)}
        canChange={
          account.id !== session.sub &&
          resolveUserRole(account.email, account.role) !== 'superadmin'
        }
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Metric label="Recorded actions" value={activity.length} />
        <Metric label="Route visits" value={visits.length} />
        <Metric label="Sign-ins" value={signIns.length} />
      </div>
      <AccountActivityCharts activity={activity} />

      <AccountActivityHistory
        entries={activity.map((event) => ({
          id: event.id,
          name: event.name,
          outcome: event.outcome,
          occurredAt: event.occurredAt.toISOString(),
          route: typeof event.properties.route === 'string' ? event.properties.route : undefined,
        }))}
      />

      <section className="mt-8 rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5">
        <h2 className="text-lg font-semibold">Sign-in history</h2>
        <div className="mt-4 divide-y divide-(--border-subtle)">
          {signIns.map((event) => (
            <div key={event.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
              <span>
                {event.method} · {event.device || 'Unknown device'} ·{' '}
                {event.ipAddress || 'IP unavailable'}
              </span>
              <time className="text-(--text-muted)">{event.createdAt.toLocaleString()}</time>
            </div>
          ))}
          {signIns.length === 0 && (
            <p className="py-4 text-sm text-(--text-muted)">No sign-ins recorded yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5">
      <p className="text-2xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-(--text-secondary)">{label} in recent history</p>
    </div>
  );
}
