'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AdminJob } from '@/components/admin/adminTypes';
import { JobCleanupFilters } from './JobCleanupFilters';
import { JobCleanupHeader, JobCleanupRows } from './JobCleanupList';
import type { Cleanup } from './jobCleanupDates';
const PAGE_SIZE = 25;
export function SuperAdminJobs({ jobs }: { jobs: AdminJob[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const filtered = jobs.filter((job) =>
    `${job.company} ${job.role}`.toLowerCase().includes(query.toLowerCase())
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const allVisibleSelected =
    visible.length > 0 && visible.every((job) => selected.includes(job.id));

  async function remove(input: Cleanup, count: number, description: string) {
    if (
      !count ||
      !window.confirm(
        `Delete ${count} public ${count === 1 ? 'job' : 'jobs'} ${description}? Linked applications will also be deleted. This cannot be undone.`
      )
    )
      return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/superadmin/jobs', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Could not delete jobs');
      setMessage(`Deleted ${result.deleted} ${result.deleted === 1 ? 'job' : 'jobs'}.`);
      setSelected([]);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete jobs');
    } finally {
      setBusy(false);
    }
  }
  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-7 sm:py-10">
      <div className="border-b border-(--border-subtle) pb-7">
        <p className="text-xs font-semibold tracking-widest uppercase text-(--accent-primary)">
          Public feed
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Job cleanup</h1>
        <p className="mt-3 max-w-2xl text-sm text-(--text-secondary)">
          Review and remove outdated opportunities. Select individual jobs below or clean up a date
          range.
        </p>
      </div>
      <JobCleanupFilters jobs={jobs} busy={busy} onRemove={remove} />
      <section className="mt-7 overflow-hidden rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
        <JobCleanupHeader
          count={jobs.length}
          query={query}
          onQuery={(value) => {
            setQuery(value);
            setPage(1);
          }}
        />
        <div className="flex flex-wrap items-center gap-3 border-b border-(--border-subtle) bg-(--bg-app) px-5 py-3 text-xs sm:px-6">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={allVisibleSelected}
              onChange={() =>
                setSelected((current) =>
                  allVisibleSelected
                    ? current.filter((id) => !visible.some((job) => job.id === id))
                    : [...new Set([...current, ...visible.map((job) => job.id)])]
                )
              }
            />
            Select visible
          </label>
          <span className="text-(--text-muted)">{selected.length} selected</span>
          <button
            type="button"
            disabled={busy || selected.length === 0}
            onClick={() =>
              void remove({ mode: 'selected', ids: selected }, selected.length, 'you selected')
            }
            className="ml-auto inline-flex h-8 items-center rounded-md border border-red-500/30 px-3 font-semibold text-red-600 hover:bg-red-500/10 disabled:opacity-40"
          >
            Delete selected jobs
          </button>
        </div>
        {error && (
          <p role="alert" className="p-3 text-sm text-red-600">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="p-3 text-sm text-(--accent-primary)">
            {message}
          </p>
        )}
        <JobCleanupRows
          visible={visible}
          selected={selected}
          busy={busy}
          toggle={toggle}
          remove={remove}
        />
        {pageCount > 1 && (
          <div className="flex items-center justify-between border-t border-(--border-subtle) px-5 py-3 text-xs text-(--text-secondary) sm:px-6">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              Previous
            </button>
            <span>
              Page {currentPage} of {pageCount}
            </span>
            <button
              type="button"
              disabled={currentPage === pageCount}
              onClick={() => setPage(currentPage + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
