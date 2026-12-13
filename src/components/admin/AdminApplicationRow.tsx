'use client';

import { useState } from 'react';
import type { AdminApplication } from './applicationTypes';

const statuses = ['new', 'reviewing', 'shortlisted', 'rejected'] as const;

export function AdminApplicationRow({ application }: { application: AdminApplication }) {
  const [status, setStatus] = useState(application.status);
  const [reviewerNotes, setReviewerNotes] = useState(application.reviewerNotes);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function save() {
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const response = await fetch(`/api/admin/applications/${application.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, reviewerNotes }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save review');
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save review');
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">
            {application.candidateName || application.candidateEmail}
          </h3>
          <p className="text-xs text-(--text-secondary)">{application.candidateEmail}</p>
          <p className="mt-2 text-xs">
            {application.role} · {application.company}
          </p>
          <p className="mt-1 text-xs text-(--text-muted)">
            Applied {new Date(application.createdAt).toLocaleDateString()}
          </p>
        </div>
        <a
          href={`/api/admin/applications/${application.id}/file`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-sm border border-(--border-subtle) px-3 py-2 text-xs font-semibold text-(--accent-primary)"
        >
          View PDF resume
        </a>
      </div>
      {application.coverNote && (
        <div className="mt-4 rounded-sm bg-(--bg-app) p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)">
            Candidate note
          </p>
          <p className="mt-1 whitespace-pre-wrap text-sm">{application.coverNote}</p>
        </div>
      )}
      <div className="mt-4 grid gap-3 sm:grid-cols-[180px_1fr_auto] sm:items-end">
        <label className="text-xs font-medium">
          Status
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="mt-1 block w-full rounded-sm border border-(--border-subtle) bg-(--bg-app) px-3 py-2 text-sm"
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium">
          Internal review note
          <input
            value={reviewerNotes}
            onChange={(event) => setReviewerNotes(event.target.value)}
            maxLength={5000}
            placeholder="Add notes for the review team"
            className="mt-1 block w-full rounded-sm border border-(--border-subtle) bg-(--bg-app) px-3 py-2 text-sm"
          />
        </label>
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving}
          className="rounded-sm bg-(--accent-primary) px-4 py-2 text-xs font-semibold text-(--accent-primary-text) disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save review'}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-red-500">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="mt-2 text-xs text-(--accent-primary)">
          Review saved
        </p>
      )}
    </article>
  );
}
