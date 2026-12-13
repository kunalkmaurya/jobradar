'use client';

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { FeedJobItem } from './useFeedJobs';
import { ResumePicker, type SavedResume } from './ResumePicker';

export function ApplyInAppDialog({
  job,
  onClose,
  onSubmitted,
}: {
  job: FeedJobItem | null;
  onClose: () => void;
  onSubmitted: (id: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [resumes, setResumes] = useState<SavedResume[]>([]);
  const [resumeId, setResumeId] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (job && !dialog.open) dialog.showModal();
    if (!job && dialog.open) dialog.close();
    if (!job) return;
    let active = true;
    fetch('/api/resumes')
      .then((response) => response.json())
      .then((data) => {
        if (!active) return;
        if (!Array.isArray(data.resumes)) throw new Error(data.error || 'Could not load resumes');
        setResumes(data.resumes);
        setResumeId(data.resumes[0]?.id || '');
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Could not load resumes');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [job]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!job || !resumeId) return;
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: job.id, resumeId, coverNote }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not send application');
      onSubmitted(job.id);
      setCoverNote('');
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not send application');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
      className="m-auto w-[min(92vw,560px)] rounded-md border border-(--border-subtle) bg-(--bg-surface) p-0 text-(--text-primary) shadow-xl backdrop:bg-black/60"
    >
      {job && (
        <form onSubmit={submit} className="space-y-5 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-(--accent-primary)">
                Apply in Job Radar
              </p>
              <h2 className="mt-1 text-xl font-bold">{job.role}</h2>
              <p className="text-sm text-(--text-secondary)">{job.company}</p>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close application"
              className="cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <ResumePicker
            loading={loading}
            resumes={resumes}
            value={resumeId}
            onChange={setResumeId}
          />
          <label className="block text-sm font-medium">
            Note to reviewer <span className="font-normal text-(--text-muted)">(optional)</span>
            <textarea
              value={coverNote}
              onChange={(event) => setCoverNote(event.target.value)}
              maxLength={2000}
              rows={4}
              placeholder="Why are you interested in this role?"
              className="mt-2 w-full rounded-sm border border-(--border-subtle) bg-(--bg-app) px-3 py-2"
            />
          </label>
          <p className="text-xs text-(--text-muted)">
            Submitting sends a copy of this PDF and your note to Job Radar administrators for
            review. You can also follow the original posting to apply externally.
          </p>
          {error && (
            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={!resumeId || loading || submitting}
            className="w-full rounded-sm bg-(--accent-primary) px-4 py-2.5 text-sm font-semibold text-(--accent-primary-text) disabled:opacity-50"
          >
            {submitting ? 'Sending application...' : 'Send application'}
          </button>
        </form>
      )}
    </dialog>
  );
}
