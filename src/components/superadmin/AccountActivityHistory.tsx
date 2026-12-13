'use client';

import { useState } from 'react';

interface ActivityEntry {
  id: string;
  name: string;
  outcome: string;
  occurredAt: string;
  route?: string;
}

type Filter = 'all' | 'pages' | 'actions';
const pageSize = 10;

export function AccountActivityHistory({ entries }: { entries: ActivityEntry[] }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [visible, setVisible] = useState(pageSize);
  const filtered = entries.filter((entry) => {
    if (filter === 'pages') return entry.name === 'route_viewed';
    if (filter === 'actions') return entry.name !== 'route_viewed';
    return true;
  });
  const shown = filtered.slice(0, visible);

  return (
    <section className="mt-8 rounded-md border border-(--border-subtle) bg-(--bg-surface) overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--border-subtle) px-5 py-4">
        <div>
          <h2 className="text-lg font-semibold">Activity history</h2>
          <p className="mt-1 text-xs text-(--text-muted)">
            Latest {entries.length} recorded events
          </p>
        </div>
        <div
          className="inline-flex rounded-sm border border-(--border-subtle) p-0.5"
          aria-label="Filter activity"
        >
          {(['all', 'pages', 'actions'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setFilter(option);
                setVisible(pageSize);
              }}
              aria-pressed={filter === option}
              className={`rounded-sm px-3 py-1.5 text-xs font-medium capitalize transition-colors ${filter === option ? 'bg-(--accent-primary-bg) text-(--accent-primary)' : 'text-(--text-secondary) hover:bg-(--bg-surface-hover)'}`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-(--border-subtle)">
        {shown.map((entry) => (
          <div
            key={entry.id}
            className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm"
          >
            <span className="min-w-0 truncate">
              {entry.name === 'route_viewed'
                ? `Opened ${entry.route || 'a page'}`
                : entry.name.replaceAll('_', ' ')}
              <span className="ml-2 text-xs text-(--text-muted)">{entry.outcome}</span>
            </span>
            <time className="shrink-0 text-xs text-(--text-muted)" dateTime={entry.occurredAt}>
              {new Date(entry.occurredAt).toLocaleString()}
            </time>
          </div>
        ))}
        {shown.length === 0 && (
          <p className="px-5 py-8 text-sm text-(--text-muted)">
            No {filter === 'all' ? 'activity' : filter} recorded yet.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--border-subtle) px-5 py-3 text-xs text-(--text-muted)">
        <span>
          Showing {shown.length} of {filtered.length}
        </span>
        {visible < filtered.length && (
          <button
            type="button"
            onClick={() => setVisible((count) => count + pageSize)}
            className="font-semibold text-(--accent-primary) hover:underline"
          >
            Show 10 more
          </button>
        )}
      </div>
    </section>
  );
}
