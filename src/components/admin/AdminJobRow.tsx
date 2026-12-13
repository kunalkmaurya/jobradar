import { ExternalLink, Pencil, Trash2 } from 'lucide-react';
import type { AdminJob } from './adminTypes';

interface AdminJobRowProps {
  job: AdminJob;
  deleting: boolean;
  onEdit: (job: AdminJob) => void;
  onRemove: (job: AdminJob) => void;
}

export function AdminJobRow({ job, deleting, onEdit, onRemove }: AdminJobRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 hover:bg-(--bg-surface-hover)">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{job.role}</p>
        <p className="mt-0.5 truncate text-xs text-(--text-secondary)">
          {job.company} · {job.location || 'Location not specified'} ·{' '}
          {new Date(job.createdAt).toLocaleDateString()}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onEdit(job)}
          aria-label={`Edit ${job.role}`}
          className="cursor-pointer rounded-sm border border-(--border-subtle) p-2 text-(--text-secondary) hover:text-(--accent-primary)"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <a
          href={job.link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${job.role} posting`}
          className="rounded-sm border border-(--border-subtle) p-2 text-(--text-secondary) hover:text-(--accent-primary)"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
        <button
          type="button"
          onClick={() => onRemove(job)}
          disabled={deleting}
          aria-label={`Remove ${job.role}`}
          className="cursor-pointer rounded-sm border border-(--border-subtle) p-2 text-(--text-secondary) hover:text-red-500 disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
