'use client';

import { Mail, BriefcaseBusiness, UserRound } from 'lucide-react';

interface ProfileHeroCardProps {
  currentUser: { email?: string; name?: string; role?: string } | null;
  totalJobs: number;
}

export function ProfileHeroCard({ currentUser, totalJobs }: ProfileHeroCardProps) {
  const displayName = currentUser?.name || currentUser?.email?.split('@')[0] || 'Your profile';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <section
      aria-label="Account overview"
      className="overflow-hidden rounded-xl border border-(--border-subtle) bg-(--bg-surface) shadow-xs"
    >
      <div className="h-1 bg-(--accent-primary)" />
      <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex min-w-0 items-center gap-4">
          <div
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-(--accent-border) bg-(--accent-primary-bg) text-xl font-semibold text-(--accent-primary)"
          >
            {initials}
          </div>
          <div className="min-w-0">
            <h2 className="break-words text-xl font-semibold tracking-tight text-(--text-primary)">
              {displayName}
            </h2>
            <p className="mt-1.5 flex items-center gap-2 text-sm text-(--text-secondary)">
              <Mail aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span className="break-all">{currentUser?.email || 'Email unavailable'}</span>
            </p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-(--bg-app) px-2.5 py-1 text-xs font-medium text-(--text-secondary)">
              <UserRound aria-hidden="true" className="h-3 w-3" />
              {currentUser?.role === 'admin' ? 'Administrator' : 'Member'}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3 border-t border-(--border-subtle) pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
          <BriefcaseBusiness aria-hidden="true" className="h-5 w-5 text-(--accent-primary)" />
          <div>
            <p className="text-2xl font-semibold tabular-nums text-(--text-primary)">{totalJobs}</p>
            <p className="text-xs text-(--text-secondary)">Jobs in your workspace</p>
          </div>
        </div>
      </div>
    </section>
  );
}
