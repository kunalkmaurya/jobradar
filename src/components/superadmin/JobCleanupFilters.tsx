'use client';

import { useState } from 'react';
import { CalendarDays, Clock3, Trash2 } from 'lucide-react';
import type { AdminJob } from '@/components/admin/adminTypes';
import { getWeekRange, getMonthRange } from './jobCleanupDates';
import type { Cleanup } from './jobCleanupDates';

type Period = 'week' | 'month' | 'older';
const options: { id: Period; label: string; detail: string }[] = [
  { id: 'week', label: 'By week', detail: 'Monday to Sunday' },
  { id: 'month', label: 'By month', detail: 'Calendar month' },
  { id: 'older', label: 'Before a date', detail: 'All earlier jobs' },
];

export function JobCleanupFilters({
  jobs,
  busy,
  onRemove,
}: {
  jobs: AdminJob[];
  busy: boolean;
  onRemove: (input: Cleanup, count: number, description: string) => void;
}) {
  const [period, setPeriod] = useState<Period>('older');
  const [week, setWeek] = useState('');
  const [month, setMonth] = useState('');
  const [older, setOlder] = useState('');
  const weekRange = week ? getWeekRange(week) : null;
  const monthRange = /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? getMonthRange(month) : null;
  const olderDate = /^\d{4}-\d{2}-\d{2}$/.test(older) ? new Date(`${older}T00:00:00.000Z`) : null;
  const range = period === 'week' ? weekRange : monthRange;
  const count =
    period === 'older'
      ? olderDate
        ? jobs.filter((job) => new Date(job.createdAt) < olderDate).length
        : 0
      : range
        ? jobs.filter((job) => {
            const date = new Date(job.createdAt);
            return date >= range[0] && date < range[1];
          }).length
        : 0;
  const valid =
    period === 'older' ? !!olderDate && olderDate <= new Date() : !!range && range[0] <= new Date();

  function submit() {
    if (!valid || !count) return;
    if (period === 'older' && olderDate) {
      onRemove(
        { mode: 'older', before: olderDate.toISOString() },
        count,
        `created before ${older}`
      );
    } else if (range) {
      onRemove(
        { mode: 'range', start: range[0].toISOString(), end: range[1].toISOString() },
        count,
        period === 'week' ? `from week ${week}` : `from ${month}`
      );
    }
  }

  return (
    <section className="mt-7 overflow-hidden rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
      <div className="flex items-start gap-3 border-b border-(--border-subtle) px-5 py-4 sm:px-6">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-(--accent-primary-bg) text-(--accent-primary)">
          <Clock3 className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-semibold">Clean up by date</h2>
          <p className="mt-0.5 text-xs text-(--text-muted)">
            Choose a period to find public jobs for removal.
          </p>
        </div>
      </div>
      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.75fr)]">
        <div>
          <div role="group" aria-label="Cleanup period" className="grid grid-cols-3 gap-2">
            {options.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={period === option.id}
                onClick={() => setPeriod(option.id)}
                className={`rounded-md border px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-(--accent-primary) ${period === option.id ? 'border-(--accent-primary) bg-(--accent-primary-bg) text-(--text-primary)' : 'border-(--border-subtle) text-(--text-secondary) hover:bg-(--bg-surface-hover)'}`}
              >
                <span className="block text-xs font-semibold sm:text-sm">{option.label}</span>
                <span className="mt-1 hidden text-[11px] text-(--text-muted) sm:block">
                  {option.detail}
                </span>
              </button>
            ))}
          </div>
          <label
            className="mt-5 block text-xs font-medium text-(--text-secondary)"
            htmlFor="cleanup-date"
          >
            {period === 'week'
              ? 'Select week'
              : period === 'month'
                ? 'Select month'
                : 'Delete jobs created before'}
          </label>
          <div className="relative mt-2 max-w-sm">
            <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--text-muted)" />
            <input
              id="cleanup-date"
              type={period === 'week' ? 'week' : period === 'month' ? 'month' : 'date'}
              value={period === 'week' ? week : period === 'month' ? month : older}
              onChange={(event) => {
                if (period === 'week') setWeek(event.target.value);
                else if (period === 'month') setMonth(event.target.value);
                else setOlder(event.target.value);
              }}
              className="h-10 w-full rounded-md border border-(--border-subtle) bg-(--bg-app) pl-10 pr-3 text-sm focus:border-(--accent-primary) focus:outline-none"
            />
          </div>
          <p className="mt-2 text-xs text-(--text-muted)">
            Dates use UTC. The cutoff date itself is excluded.
          </p>
        </div>
        <div className="flex flex-col justify-between rounded-md border border-(--border-subtle) bg-(--bg-app) p-5">
          <div>
            <p className="text-xs font-medium text-(--text-muted)">Matching jobs</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">{count}</p>
            <p className="mt-1 text-xs text-(--text-secondary)">
              {valid ? 'Public jobs in this period' : 'Select a valid past period'}
            </p>
          </div>
          <button
            type="button"
            disabled={busy || !valid || !count}
            onClick={submit}
            className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" />
            Delete matching jobs
          </button>
        </div>
      </div>
    </section>
  );
}
