'use client';

import { useObservability } from '@/components/dashboard/superadmin/useObservability';
import { SuperAdminOverview } from './SuperAdminOverview';
import { SuperAdminPageState } from './SuperAdminPageState';

export function SuperAdminOverviewPage() {
  const { data, error, refresh } = useObservability();

  return (
    <SuperAdminPageState error={error} onRefresh={refresh}>
      {data && (
        <>
          <div className="pb-6 border-b border-(--border-subtle)">
            <p className="text-xs font-semibold tracking-widest uppercase text-(--accent-primary)">
              Platform observability
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">Overview</h1>
            <p className="mt-3 max-w-xl text-sm text-(--text-secondary)">
              Monitor membership, opportunity data, and the health of the platform from one place.
            </p>
          </div>
          <div className="mt-6">
            <SuperAdminOverview metrics={data.metrics} />
          </div>
        </>
      )}
    </SuperAdminPageState>
  );
}
