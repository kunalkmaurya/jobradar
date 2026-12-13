'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { AdminJobForm } from './AdminJobForm';
import { AdminJobList } from './AdminJobList';
import type { AdminJob } from './adminTypes';

export function AdminOpportunitiesPage({ jobs }: { jobs: AdminJob[] }) {
  const [showForm, setShowForm] = useState(false);
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-7">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-(--border-subtle) pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-(--accent-primary)">
            Public feed
          </p>
          <h1 className="mt-2 text-2xl font-bold">Opportunities</h1>
          <p className="mt-2 text-sm text-(--text-secondary)">Curate jobs shown to members.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((value) => !value)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-(--accent-primary) px-4 py-2 text-xs font-semibold text-(--accent-primary-text)"
        >
          <Plus className="h-4 w-4" /> Add public job
        </button>
      </div>
      {showForm && <AdminJobForm onClose={() => setShowForm(false)} />}
      <AdminJobList jobs={jobs} />
    </div>
  );
}
