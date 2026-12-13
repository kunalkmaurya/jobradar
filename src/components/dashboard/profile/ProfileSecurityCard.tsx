'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, Download, LogOut } from 'lucide-react';

interface ProfileSecurityCardProps {
  currentUser: { email?: string; name?: string; role?: string } | null;
  onExportCSV: () => void;
}

export function ProfileSecurityCard({ currentUser, onExportCSV }: ProfileSecurityCardProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState('');

  const handleLogout = async () => {
    setLoggingOut(true);
    setError('');
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Sign out failed');
      router.push('/login');
    } catch {
      setError('Unable to sign out. Please try again.');
      setLoggingOut(false);
    }
  };

  return (
    <section className="space-y-5 rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-6 shadow-xs">
      <div className="flex items-center gap-2">
        <KeyRound aria-hidden="true" className="h-4 w-4 text-(--accent-primary)" />
        <h3 className="text-sm font-semibold text-(--text-primary)">Account & data</h3>
      </div>
      <div className="rounded-lg border border-(--border-subtle) bg-(--bg-app) p-4">
        <p className="text-xs text-(--text-secondary)">Account email</p>
        <p className="mt-1 break-all text-sm font-medium text-(--text-primary)">
          {currentUser?.email || 'Email unavailable'}
        </p>
      </div>
      <div className="flex flex-col gap-3 border-b border-(--border-subtle) pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-(--text-primary)">Export your jobs</p>
          <p className="mt-1 text-xs text-(--text-secondary)">
            Download your current job list as a CSV file.
          </p>
        </div>
        <button
          onClick={onExportCSV}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-(--border-subtle) px-3 text-xs font-medium text-(--text-primary) transition-colors hover:bg-(--bg-surface-hover)"
        >
          <Download aria-hidden="true" className="h-4 w-4" />
          Export CSV
        </button>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-(--text-secondary)">Sign out on this device.</p>
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-red-500/25 px-3 text-xs font-medium text-red-600 transition-colors hover:bg-red-500/10 disabled:opacity-50 dark:text-red-400"
        >
          <LogOut aria-hidden="true" className="h-4 w-4" />
          {loggingOut ? 'Signing out...' : 'Sign out'}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </section>
  );
}
