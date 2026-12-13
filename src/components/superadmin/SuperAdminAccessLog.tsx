'use client';

import { useState } from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import type { ObservabilityData } from '@/components/dashboard/superadmin/useObservability';

interface SuperAdminAccessLogProps {
  data: ObservabilityData;
}

export function SuperAdminAccessLog({ data }: SuperAdminAccessLogProps) {
  const [query, setQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState('all');
  const methods = Object.entries(data.metrics.signInsByMethod);
  const maxMethodCount = Math.max(1, ...methods.map(([, count]) => count));
  const filteredEvents = data.recentSignIns.filter(
    (event) =>
      (methodFilter === 'all' || event.method === methodFilter) &&
      `${event.email} ${event.device || ''} ${event.ipAddress || ''}`
        .toLowerCase()
        .includes(query.toLowerCase())
  );

  return (
    <section id="access" className="mt-6 space-y-6">
      {!data.metrics.health.auditAvailable && (
        <div className="rounded-sm border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
          Sign-in auditing will be available after the auth_events migration is applied.
        </div>
      )}

      {methods.length > 0 && (
        <div className="rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Sign-in methods</h2>
            <span className="text-xs text-(--text-muted)">All recorded sign-ins</span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {methods.map(([method, count]) => (
              <div key={method}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium capitalize text-(--text-secondary)">{method}</span>
                  <strong className="text-(--text-primary)">{count.toLocaleString()}</strong>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-(--bg-app)">
                  <div
                    className="h-full rounded-full bg-(--accent-primary)"
                    style={{ width: `${(count / maxMethodCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-md border border-(--border-subtle) bg-(--bg-surface) shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--border-subtle) px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-(--accent-primary)">
              Security activity
            </p>
            <h2 className="mt-1 text-base font-bold">Sign-in audit trail</h2>
          </div>
          <span className="rounded-sm border border-(--border-subtle) bg-(--bg-app) px-2.5 py-1 text-xs text-(--text-secondary)">
            Latest {data.recentSignIns.length} events
          </span>
        </div>
        <div className="flex flex-wrap gap-2 border-b border-(--border-subtle) p-4">
          <label className="flex min-w-48 flex-1 items-center gap-2 rounded-sm border border-(--border-subtle) bg-(--bg-app) px-3 focus-within:border-(--accent-primary)">
            <Search className="h-4 w-4 shrink-0 text-(--text-muted)" />
            <span className="sr-only">Search recent sign-ins</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search account, device, or IP"
              className="h-9 w-full bg-transparent text-xs text-(--text-primary) outline-none placeholder:text-(--text-muted)"
            />
          </label>
          <label className="flex items-center gap-2 rounded-sm border border-(--border-subtle) bg-(--bg-app) px-3 text-xs text-(--text-secondary)">
            <span>Method</span>
            <select
              value={methodFilter}
              onChange={(event) => setMethodFilter(event.target.value)}
              className="h-9 bg-transparent text-xs text-(--text-primary) outline-none"
            >
              <option value="all">All methods</option>
              {methods.map(([method]) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="bg-(--bg-app) text-[11px] font-bold uppercase tracking-wider text-(--text-muted)">
              <tr>
                <th className="px-5 py-3">Account</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Device</th>
                <th className="px-5 py-3">IP address</th>
                <th className="px-5 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--border-subtle)">
              {filteredEvents.map((event) => (
                <tr
                  key={event.id}
                  className="text-(--text-secondary) hover:bg-(--bg-surface-hover)"
                >
                  <td className="px-5 py-3.5 font-semibold text-(--text-primary)">{event.email}</td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-sm bg-(--accent-primary-bg) px-2 py-1 font-semibold capitalize text-(--accent-primary)">
                      {event.method}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">{event.device || 'Unknown device'}</td>
                  <td className="px-5 py-3.5 font-mono">{event.ipAddress || 'Unavailable'}</td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    {new Date(event.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredEvents.length === 0 && (
            <div className="flex flex-col items-center gap-2 px-5 py-12 text-center text-(--text-muted)">
              <ShieldCheck className="h-5 w-5" />
              <p className="text-sm font-medium">No recent sign-ins match these filters.</p>
              {(query || methodFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setMethodFilter('all');
                  }}
                  className="cursor-pointer text-xs text-(--accent-primary) hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
