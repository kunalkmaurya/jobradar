'use client';

import { useTelemetryData } from './useTelemetryData';
import { useSuperAdminSync } from './SuperAdminToolbar';

export function SuperAdminTelemetryPage({ title }: { title: 'Usage' | 'Operations' }) {
  const { data, error, sync } = useTelemetryData();
  useSuperAdminSync(sync);
  const names =
    title === 'Usage'
      ? ['login_succeeded', 'job_saved', 'job_status_changed', 'followup_set']
      : ['ingestion_completed', 'ingestion_failed'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-7 py-8 sm:py-10">
      <p className="text-xs font-semibold tracking-widest uppercase text-(--accent-primary)">
        Platform telemetry
      </p>
      <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">{title}</h1>
      <p className="mt-3 text-sm text-(--text-secondary)">
        {data
          ? `${data.source} · ${data.window} · Updated ${new Date(data.updatedAt).toLocaleString()}`
          : error
            ? 'No telemetry snapshot available'
            : 'Loading telemetry source…'}
      </p>
      {error && (
        <p role="alert" className="mt-8 p-4 border border-red-500/30 text-red-600">
          {error}
        </p>
      )}
      {data && (
        <>
          {title === 'Usage' && (
            <section className="mt-8 rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5">
              <h2 className="text-lg font-semibold">Routes opened</h2>
              <p className="mt-1 text-xs text-(--text-muted)">
                Last 7 days · authenticated visits · route names only
              </p>
              <div className="mt-4 divide-y divide-(--border-subtle)">
                {data.routeVisits.map(({ route, visits, users }) => (
                  <div key={route} className="py-3 flex items-center justify-between gap-4 text-sm">
                    <span className="font-medium">{route}</span>
                    <span className="text-(--text-secondary)">
                      {visits} visits · {users} users
                    </span>
                  </div>
                ))}
                {data.routeVisits.length === 0 && (
                  <p className="py-4 text-sm text-(--text-muted)">No route visits recorded yet.</p>
                )}
              </div>
            </section>
          )}
          <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {title === 'Usage' && <Metric label="Active users" value={data.activeUsers} />}
            {names.map((name) => (
              <Metric key={name} label={name.replaceAll('_', ' ')} value={data.counts[name] || 0} />
            ))}
          </div>
          <section className="mt-8 rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5">
            <h2 className="text-lg font-semibold">Recent events</h2>
            <div className="mt-4 divide-y divide-(--border-subtle)">
              {data.events
                .filter((event) => names.includes(event.name))
                .slice(0, 30)
                .map((event) => (
                  <div key={event.id} className="py-3 flex flex-wrap justify-between gap-2 text-sm">
                    <span>
                      {event.name.replaceAll('_', ' ')} · {event.outcome} · {event.source}
                    </span>
                    <time className="text-(--text-muted)">
                      {new Date(event.occurredAt).toLocaleString()}
                    </time>
                  </div>
                ))}
            </div>
          </section>
        </>
      )}
      {title === 'Operations' && (
        <p className="mt-8 text-sm text-(--text-muted)">
          HTTP latency, server CPU/memory, database provider metrics, and delivery metrics are
          unavailable until a telemetry provider is connected.
        </p>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5">
      <p className="text-3xl font-bold">{value}</p>
      <p className="mt-2 text-xs capitalize text-(--text-secondary)">{label}</p>
    </div>
  );
}
