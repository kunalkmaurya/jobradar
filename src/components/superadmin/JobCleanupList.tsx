import { Search, Trash2 } from 'lucide-react';
import type { AdminJob } from '@/components/admin/adminTypes';

type Remove = (
  input: { mode: 'selected'; ids: string[] },
  count: number,
  description: string
) => void;

export function JobCleanupHeader({
  count,
  query,
  onQuery,
}: {
  count: number;
  query: string;
  onQuery: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--border-subtle) px-5 py-4 sm:px-6">
      <div>
        <h2 className="text-sm font-semibold">Browse public jobs</h2>
        <p className="mt-1 text-xs text-(--text-muted)">
          {count.toLocaleString()} jobs in the feed
        </p>
      </div>
      <label className="relative w-full sm:w-72">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
        <span className="sr-only">Search jobs</span>
        <input
          placeholder="Search company or role"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          className="h-9 w-full rounded-md border border-(--border-subtle) bg-(--bg-app) pl-9 pr-3 text-sm focus:border-(--accent-primary) focus:outline-none"
        />
      </label>
    </div>
  );
}

export function JobCleanupRows({
  visible,
  selected,
  busy,
  toggle,
  remove,
}: {
  visible: AdminJob[];
  selected: string[];
  busy: boolean;
  toggle: (id: string) => void;
  remove: Remove;
}) {
  return (
    <div>
      <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)_110px_42px] gap-4 border-b border-(--border-subtle) bg-(--bg-app) px-5 py-2.5 text-[11px] font-semibold text-(--text-muted) sm:grid sm:px-6">
        <span>Role</span>
        <span>Company</span>
        <span>Added</span>
        <span className="sr-only">Action</span>
      </div>
      <div className="divide-y divide-(--border-subtle)">
        {visible.map((job) => (
          <div
            key={job.id}
            className={`flex items-center gap-3 px-5 py-3.5 text-sm sm:px-6 ${selected.includes(job.id) ? 'bg-(--accent-primary-bg)' : 'hover:bg-(--bg-surface-hover)'}`}
          >
            <input
              type="checkbox"
              aria-label={`Select ${job.role} at ${job.company}`}
              checked={selected.includes(job.id)}
              onChange={() => toggle(job.id)}
              className="h-4 w-4 shrink-0 accent-(--accent-primary)"
            />
            <div className="grid min-w-0 flex-1 items-center gap-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)_110px_42px] sm:gap-4">
              <p className="truncate font-medium">{job.role}</p>
              <p className="truncate text-xs text-(--text-secondary) sm:text-sm">{job.company}</p>
              <time dateTime={job.createdAt} className="text-xs tabular-nums text-(--text-muted)">
                {new Date(job.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </time>
              <button
                type="button"
                aria-label={`Delete ${job.role} at ${job.company}`}
                title="Delete job"
                disabled={busy}
                onClick={() =>
                  void remove(
                    { mode: 'selected', ids: [job.id] },
                    1,
                    `(${job.role} at ${job.company})`
                  )
                }
                className="absolute right-0 top-0 hidden h-8 w-8 items-center justify-center rounded-md text-(--text-muted) hover:bg-red-500/10 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-red-600 disabled:opacity-50 sm:static sm:flex"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void remove(
                  { mode: 'selected', ids: [job.id] },
                  1,
                  `(${job.role} at ${job.company})`
                )
              }
              className="ml-auto text-xs font-medium text-red-600 disabled:opacity-50 sm:hidden"
            >
              Delete
            </button>
          </div>
        ))}
        {visible.length === 0 && (
          <p className="px-6 py-12 text-center text-sm text-(--text-muted)">
            No public jobs match this search.
          </p>
        )}
      </div>
    </div>
  );
}
