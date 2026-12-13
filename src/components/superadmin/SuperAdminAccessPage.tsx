'use client';

import { useObservability } from '@/components/dashboard/superadmin/useObservability';
import { SuperAdminAccessLog } from './SuperAdminAccessLog';
import { SuperAdminAccessSummary } from './SuperAdminAccessSummary';
import { SuperAdminPageState } from './SuperAdminPageState';

export function SuperAdminAccessPage() {
  const { data, error, refresh } = useObservability();

  return (
    <SuperAdminPageState error={error} onRefresh={refresh}>
      {data && (
        <>
          <div className="pb-6 border-b border-(--border-subtle)">
            <p className="text-xs font-semibold tracking-widest uppercase text-(--accent-primary)">
              Security activity
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">Access activity</h1>
            <p className="mt-3 max-w-xl text-sm text-(--text-secondary)">
              Inspect successful sign-ins by method, device, IP address, and time.
            </p>
          </div>
          <SuperAdminAccessSummary metrics={data.metrics} />
          <SuperAdminAccessLog data={data} />
        </>
      )}
    </SuperAdminPageState>
  );
}
