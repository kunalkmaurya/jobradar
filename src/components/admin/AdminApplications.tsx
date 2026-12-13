'use client';

import { useState } from 'react';
import type { AdminApplication } from './applicationTypes';
import { AdminApplicationRow } from './AdminApplicationRow';

export function AdminApplications({ applications }: { applications: AdminApplication[] }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const filtered = applications.filter(
    (application) =>
      (status === 'all' || application.status === status) &&
      `${application.candidateName || ''} ${application.candidateEmail} ${application.role} ${application.company}`
        .toLowerCase()
        .includes(query.toLowerCase())
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10));
  const currentPage = Math.min(page, pageCount);
  return (
    <section className="overflow-hidden rounded-md border border-(--border-subtle) bg-(--bg-surface) shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--border-subtle) px-5 py-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-(--accent-primary)">
            Hiring inbox
          </p>
          <h2 className="mt-1 text-base font-bold">Applicants</h2>
        </div>
        <span className="text-xs text-(--text-muted)">
          {applications.length} applications ·{' '}
          {applications.filter((item) => item.status === 'new').length} new
        </span>
      </div>
      <div className="grid gap-3 border-b border-(--border-subtle) p-4 sm:grid-cols-[1fr_180px]">
        <label className="text-xs font-medium">
          Search applicants
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Name, email, role, or company"
            className="mt-1 block w-full rounded-sm border border-(--border-subtle) bg-(--bg-app) px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs font-medium">
          Status
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="mt-1 block w-full rounded-sm border border-(--border-subtle) bg-(--bg-app) px-3 py-2 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="reviewing">Reviewing</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="rejected">Rejected</option>
          </select>
        </label>
      </div>
      <div className="divide-y divide-(--border-subtle)">
        {filtered.slice((currentPage - 1) * 10, currentPage * 10).map((application) => (
          <AdminApplicationRow key={application.id} application={application} />
        ))}
        {filtered.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-(--text-muted)">
            No applications match your filters.
          </p>
        )}
      </div>
      {pageCount > 1 && (
        <div className="flex items-center justify-between border-t border-(--border-subtle) px-5 py-3 text-xs">
          <span>
            Page {currentPage} of {pageCount}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="rounded-sm border border-(--border-subtle) px-3 py-1.5 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={currentPage === pageCount}
              onClick={() => setPage(currentPage + 1)}
              className="rounded-sm border border-(--border-subtle) px-3 py-1.5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
