'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { AdminJobForm } from './AdminJobForm';
import { AdminJobRow } from './AdminJobRow';
import type { AdminJob } from './adminTypes';

const PAGE_SIZE = 20;

export function AdminJobList({ jobs }: { jobs: AdminJob[] }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [editingJob, setEditingJob] = useState<AdminJob | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const filtered = jobs.filter((job) =>
    `${job.company} ${job.role}`.toLowerCase().includes(query.toLowerCase())
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  async function remove(job: AdminJob) {
    if (!window.confirm(`Remove ${job.role} at ${job.company} from the public feed?`)) return;
    setDeletingId(job.id);
    setError('');
    try {
      const response = await fetch(`/api/admin/jobs/${job.id}`, { method: 'DELETE' });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Could not remove job');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not remove job');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="mt-6 flex min-h-[calc(100dvh-14rem)] flex-col overflow-hidden rounded-md border border-(--border-subtle) bg-(--bg-surface) shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--border-subtle) px-5 py-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-(--accent-primary)">
            Public feed
          </p>
          <h2 className="mt-1 text-base font-bold">Opportunities</h2>
        </div>
        <span className="text-xs text-(--text-muted)">{jobs.length} listed</span>
      </div>
      {editingJob && (
        <div className="px-4 pb-4">
          <AdminJobForm key={editingJob.id} job={editingJob} onClose={() => setEditingJob(null)} />
        </div>
      )}
      <label className="m-4 flex items-center gap-2 rounded-sm border border-(--border-subtle) bg-(--bg-app) px-3 focus-within:border-(--accent-primary)">
        <Search className="h-4 w-4 text-(--text-muted)" />
        <span className="sr-only">Search jobs</span>
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
          placeholder="Search company or role"
          className="h-9 w-full bg-transparent text-xs outline-none"
        />
      </label>
      {error && (
        <p role="alert" className="px-5 pb-3 text-xs text-red-500">
          {error}
        </p>
      )}
      <div className="flex-1 divide-y divide-(--border-subtle)">
        {visible.map((job) => (
          <AdminJobRow
            key={job.id}
            job={job}
            deleting={deletingId === job.id}
            onEdit={setEditingJob}
            onRemove={(item) => void remove(item)}
          />
        ))}
        {filtered.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-(--text-muted)">
            No public jobs match your search.
          </p>
        )}
      </div>
      {filtered.length > PAGE_SIZE && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--border-subtle) px-5 py-3 text-xs text-(--text-secondary)">
          <span>
            Showing {(currentPage - 1) * PAGE_SIZE + 1}–
            {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="cursor-pointer rounded-sm border border-(--border-subtle) px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <span>
              Page {currentPage} of {pageCount}
            </span>
            <button
              type="button"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage === pageCount}
              className="cursor-pointer rounded-sm border border-(--border-subtle) px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
