'use client';

import { Activity, Database, RefreshCw, ShieldCheck, Users } from 'lucide-react';
import { useObservability } from './useObservability';

const numberFormat = new Intl.NumberFormat('en-US');

export function SuperAdminView() {
  const { data, error, isLoading, refresh } = useObservability();
  const metrics = data?.metrics;
  const cards = metrics
    ? [
        { label: 'All accounts', value: metrics.totalUsers, icon: Users },
        { label: 'Tracked jobs', value: metrics.totalJobs, icon: Database },
        { label: 'Shared opportunities', value: metrics.sharedJobs, icon: Activity },
        { label: 'New this week', value: metrics.newUsersLast7Days, icon: ShieldCheck },
      ]
    : [];

  return (
    <div className="max-w-6xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-(--accent-primary)">
            Platform control
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-(--text-primary)">
            Super admin observability
          </h1>
          <p className="mt-1 text-sm text-(--text-secondary)">
            Account roles, growth, and workspace activity across Job Radar.
          </p>
        </div>
        <button
          onClick={() => void refresh()}
          disabled={isLoading}
          className="h-9 px-3 inline-flex items-center justify-center gap-2 border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-surface-hover) disabled:opacity-60 text-xs font-semibold rounded-sm cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh data
        </button>
      </div>

      {error ? (
        <div className="p-4 border border-red-500/30 bg-red-500/10 text-sm text-red-600 dark:text-red-400 rounded-sm">
          {error}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {cards.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="border border-(--border-subtle) bg-(--bg-surface) p-4 rounded-md"
              >
                <Icon className="w-4 h-4 text-(--accent-primary)" />
                <p className="mt-5 text-2xl font-bold text-(--text-primary)">
                  {numberFormat.format(value)}
                </p>
                <p className="mt-1 text-xs text-(--text-secondary)">{label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="border border-(--border-subtle) bg-(--bg-surface) p-5 rounded-md">
              <h2 className="text-sm font-semibold text-(--text-primary)">Role distribution</h2>
              <div className="mt-5 space-y-4">
                {[
                  ['Super admins', metrics?.roles.superadmin || 0],
                  ['Admins', metrics?.roles.admin || 0],
                  ['Users', metrics?.roles.user || 0],
                ].map(([label, value]) => (
                  <div key={String(label)} className="flex items-center justify-between text-sm">
                    <span className="text-(--text-secondary)">{label}</span>
                    <span className="font-semibold text-(--text-primary)">{value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-(--border-subtle) text-xs text-(--text-muted)">
                {metrics?.totalWorkspaces || 0} workspaces · {metrics?.totalMembers || 0}{' '}
                memberships
              </div>
            </section>

            <section className="lg:col-span-2 border border-(--border-subtle) bg-(--bg-surface) rounded-md overflow-hidden">
              <div className="px-5 py-4 border-b border-(--border-subtle)">
                <h2 className="text-sm font-semibold text-(--text-primary)">Recent accounts</h2>
              </div>
              <div className="divide-y divide-(--border-subtle)">
                {data?.recentUsers.map((user) => (
                  <div
                    key={user.id}
                    className="px-5 py-3 flex items-center justify-between gap-4 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-(--text-primary) truncate">
                        {user.name || 'Unnamed user'}
                      </p>
                      <p className="text-xs text-(--text-muted) truncate">{user.email}</p>
                    </div>
                    <span className="capitalize text-xs font-semibold px-2 py-1 rounded-sm bg-(--accent-primary-bg) text-(--accent-primary)">
                      {user.role}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
