'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AdminJob } from './adminTypes';

export function AdminJobForm({ onClose, job }: { onClose: () => void; job?: AdminJob }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch(job ? `/api/admin/jobs/${job.id}` : '/api/admin/jobs', {
        method: job ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'Could not add job');
      onClose();
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not add job');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={(event) => void submit(event)}
      className="mt-6 rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5 shadow-xs"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold">
            {job ? 'Edit public opportunity' : 'New public opportunity'}
          </h2>
          <p className="mt-1 text-xs text-(--text-muted)">
            {job
              ? 'Update the details shown in the public feed.'
              : 'This job will be visible in the public feed.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer text-xs text-(--text-secondary) hover:text-(--text-primary)"
        >
          Cancel
        </button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="Company" name="company" defaultValue={job?.company} required />
        <Field label="Role" name="role" defaultValue={job?.role} required />
        <Field label="Job URL" name="link" defaultValue={job?.link} type="url" required wide />
        <Field label="Location" name="location" defaultValue={job?.location} />
        <Field label="Experience" name="exp" defaultValue={job?.exp} />
      </div>
      {error && (
        <p role="alert" className="mt-3 text-xs text-red-500">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={saving}
        className="mt-4 cursor-pointer rounded-sm bg-(--accent-primary) px-4 py-2 text-xs font-semibold text-(--accent-primary-text) disabled:opacity-50"
      >
        {saving ? 'Saving...' : job ? 'Save changes' : 'Publish job'}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  type = 'text',
  required = false,
  wide = false,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  wide?: boolean;
  defaultValue?: string;
}) {
  return (
    <label className={`text-xs font-medium text-(--text-secondary) ${wide ? 'sm:col-span-2' : ''}`}>
      {label}
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        maxLength={name === 'exp' ? 100 : name === 'link' ? undefined : 255}
        className="mt-1 block h-9 w-full rounded-sm border border-(--border-subtle) bg-(--bg-app) px-3 text-xs text-(--text-primary) outline-none focus:border-(--accent-primary)"
      />
    </label>
  );
}
