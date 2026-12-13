'use client';

import { useObservability } from '@/components/dashboard/superadmin/useObservability';
import { SuperAdminAccounts } from './SuperAdminAccounts';
import { SuperAdminAccountSummary } from './SuperAdminAccountSummary';
import { SuperAdminPageState } from './SuperAdminPageState';

export function SuperAdminAccountsPage() {
  const { data, error, refresh } = useObservability();

  return (
    <SuperAdminPageState error={error} onRefresh={refresh}>
      {data && (
        <>
          <div className="pb-6 border-b border-(--border-subtle)">
            <p className="text-xs font-semibold tracking-widest uppercase text-(--accent-primary)">
              Membership
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight">Accounts</h1>
            <p className="mt-3 max-w-xl text-sm text-(--text-secondary)">
              Review membership, access roles, and recent account activity.
            </p>
          </div>
          <SuperAdminAccountSummary metrics={data.metrics} />
          <SuperAdminAccounts users={data.accounts} />
        </>
      )}
    </SuperAdminPageState>
  );
}
