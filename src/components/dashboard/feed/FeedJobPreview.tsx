'use client';

import { useEffect, useRef } from 'react';
import { ExternalLink, Send, X } from 'lucide-react';
import { FeedJobItem } from './useFeedJobs';

interface FeedJobPreviewProps {
  job: FeedJobItem | null;
  onClose: () => void;
  onApply?: (job: FeedJobItem) => void;
  applied?: boolean;
}

export function FeedJobPreview({ job, onClose, onApply, applied }: FeedJobPreviewProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (job && !dialog.open) dialog.showModal();
    if (!job && dialog.open) dialog.close();
  }, [job]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current.close();
      }}
      className="m-auto w-[min(92vw,520px)] rounded-md border border-(--border-subtle) bg-(--bg-surface) p-0 text-(--text-primary) shadow-xl backdrop:bg-black/60"
    >
      {job && (
        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-(--accent-blue-bright)">
                {job.company}
              </p>
              <h2 className="mt-1 text-xl font-semibold">{job.role}</h2>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close job preview"
              className="text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-(--text-muted)">Location</dt>
              <dd>{job.location && job.location !== 'N/A' ? job.location : 'Not specified'}</dd>
            </div>
            <div>
              <dt className="text-(--text-muted)">Experience</dt>
              <dd>{job.exp && job.exp !== 'N/A' ? job.exp : 'Not specified'}</dd>
            </div>
            <div>
              <dt className="text-(--text-muted)">Posted</dt>
              <dd>{new Date(job.createdAt).toLocaleDateString()}</dd>
            </div>
            <div>
              <dt className="text-(--text-muted)">Source</dt>
              <dd>{job.submittedByName || job.source}</dd>
            </div>
          </dl>
          <p className="text-sm text-(--text-secondary)">
            Open the original posting for the full description and application steps.
          </p>
          <div className="flex flex-wrap gap-2">
            {onApply && (
              <button
                type="button"
                disabled={applied}
                onClick={() => {
                  onClose();
                  onApply(job);
                }}
                className="inline-flex items-center gap-2 rounded-sm bg-(--accent-primary) px-4 py-2 text-sm font-semibold text-(--accent-primary-text) disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {applied ? 'Application sent' : 'Apply in Job Radar'}
              </button>
            )}
            <a
              href={job.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-sm border border-(--border-subtle) px-4 py-2 text-sm font-semibold text-(--text-primary)"
            >
              Continue to apply <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </dialog>
  );
}
