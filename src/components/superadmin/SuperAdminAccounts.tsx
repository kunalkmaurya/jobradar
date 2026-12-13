'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search, Users } from 'lucide-react';
import type { ObservabilityData } from '@/components/dashboard/superadmin/useObservability';

interface SuperAdminAccountsProps {
  users: ObservabilityData['recentUsers'];
}

export function SuperAdminAccounts({ users }: SuperAdminAccountsProps) {
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('all');
  const filteredUsers = users.filter((user) => {
    const matchesQuery =
      `${user.name || ''} ${user.email} ${user.firstRecordedDevice || ''} ${user.lastSignInDevice || ''}`
        .toLowerCase()
        .includes(query.toLowerCase());
    return matchesQuery && (role === 'all' || user.role === role);
  });

  return (
    <section
      id="accounts"
      className="mt-6 overflow-hidden rounded-md border border-(--border-subtle) bg-(--bg-surface) shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--border-subtle) px-5 py-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-(--accent-primary)">
            Account directory
          </p>
          <h2 className="mt-1 text-base font-bold">All members</h2>
        </div>
        <span className="rounded-sm border border-(--border-subtle) bg-(--bg-app) px-2.5 py-1 text-xs text-(--text-secondary)">
          {users.length} accounts
        </span>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-(--border-subtle) p-4">
        <label className="flex min-w-48 flex-1 items-center gap-2 rounded-sm border border-(--border-subtle) bg-(--bg-app) px-3 focus-within:border-(--accent-primary)">
          <Search className="h-4 w-4 shrink-0 text-(--text-muted)" />
          <span className="sr-only">Search accounts</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search accounts"
            className="h-9 w-full bg-transparent text-xs text-(--text-primary) outline-none placeholder:text-(--text-muted)"
          />
        </label>
        <label className="flex items-center gap-2 rounded-sm border border-(--border-subtle) bg-(--bg-app) px-3 text-xs text-(--text-secondary)">
          <span>Role</span>
          <select
            value={role}
            onChange={(event) => setRole(event.target.value)}
            className="h-9 bg-transparent text-xs text-(--text-primary) outline-none"
          >
            <option value="all">All roles</option>
            <option value="user">Users</option>
            <option value="admin">Admins</option>
            <option value="superadmin">Superadmins</option>
          </select>
        </label>
      </div>

      <div className="hidden grid-cols-[minmax(0,1fr)_110px_110px_24px] gap-4 border-b border-(--border-subtle) bg-(--bg-app) px-5 py-2.5 text-[11px] font-bold uppercase tracking-wider text-(--text-muted) sm:grid lg:grid-cols-[minmax(0,1fr)_100px_110px_minmax(170px,1fr)_24px]">
        <span>Member</span>
        <span>Role</span>
        <span>Joined</span>
        <span className="hidden lg:block">Devices</span>
        <span className="sr-only">Details</span>
      </div>
      <div className="divide-y divide-(--border-subtle)">
        {filteredUsers.map((user) => (
          <Link
            key={user.id}
            href={`/superadmin/accounts/${user.id}`}
            className="group grid items-center gap-3 px-5 py-3 transition-colors hover:bg-(--bg-surface-hover) focus-visible:outline-2 focus-visible:outline-(--accent-primary) sm:grid-cols-[minmax(0,1fr)_110px_110px_24px] sm:gap-4 lg:grid-cols-[minmax(0,1fr)_100px_110px_minmax(170px,1fr)_24px]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-(--accent-border) bg-(--accent-primary-bg) text-xs font-bold text-(--accent-primary)">
                {(user.name || user.email).charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-(--text-primary) group-hover:text-(--accent-primary)">
                  {user.name || 'Unnamed user'}
                </span>
                <span className="block truncate text-xs text-(--text-muted)">{user.email}</span>
                <span className="mt-1 block truncate text-xs text-(--text-muted) lg:hidden">
                  Latest device: {user.lastSignInDevice || 'Not recorded'}
                </span>
              </span>
            </div>
            <span
              className={`w-fit rounded-sm px-2 py-1 text-[11px] font-semibold capitalize ${user.role === 'superadmin' ? 'bg-violet-500/10 text-violet-500' : user.role === 'admin' ? 'bg-amber-500/10 text-amber-600' : 'bg-(--accent-primary-bg) text-(--accent-primary)'}`}
            >
              {user.role}
            </span>
            <span className="text-xs text-(--text-secondary)">
              {new Date(user.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </span>
            <span className="hidden min-w-0 space-y-1 text-xs text-(--text-secondary) lg:block">
              <span className="block truncate">
                First: {user.firstRecordedDevice || 'Not recorded'}
              </span>
              <span className="block truncate">
                Latest: {user.lastSignInDevice || 'Not recorded'}
              </span>
            </span>
            <ArrowUpRight className="hidden h-4 w-4 text-(--text-muted) group-hover:text-(--accent-primary) sm:block" />
          </Link>
        ))}
        {filteredUsers.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-5 py-12 text-center text-(--text-muted)">
            <Users className="h-5 w-5" />
            <p className="text-sm font-medium">No accounts match these filters.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setRole('all');
              }}
              className="cursor-pointer text-xs text-(--accent-primary) hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
