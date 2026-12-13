import { Activity, Database, ShieldCheck, Users } from 'lucide-react';
import { ObservabilityData } from '@/components/dashboard/superadmin/useObservability';
import { SuperAdminActivityChart } from './SuperAdminActivityChart';
import { SuperAdminRoleChart } from './SuperAdminRoleChart';
import { SuperAdminDeviceSummary } from './SuperAdminDeviceSummary';

interface SuperAdminOverviewProps {
  metrics: ObservabilityData['metrics'];
}

const formatter = new Intl.NumberFormat('en-US');

export function SuperAdminOverview({ metrics }: SuperAdminOverviewProps) {
  const cards = [
    { label: 'Accounts', value: metrics.totalUsers, icon: Users },
    { label: 'Tracked jobs', value: metrics.totalJobs, icon: Database },
    { label: 'Sign-ins today', value: metrics.signInsLast24Hours, icon: Activity },
    { label: 'New accounts', value: metrics.newUsersLast7Days, icon: ShieldCheck },
  ];

  return (
    <section id="overview">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {cards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="min-h-28 border border-(--border-subtle) bg-(--bg-surface) p-4 rounded-md shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-(--text-secondary)">{label}</p>
              <Icon className="w-4 h-4 text-(--accent-primary)" />
            </div>
            <p className="mt-4 text-2xl font-bold">{formatter.format(value)}</p>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <SuperAdminActivityChart
          activity={metrics.activityLast7Days}
          auditAvailable={metrics.health.auditAvailable}
        />
      </div>
      <SuperAdminDeviceSummary
        devices={metrics.deviceTypes}
        auditAvailable={metrics.health.auditAvailable}
      />
      <div className="mt-6 grid grid-cols-1 xl:grid-cols-2 gap-6">
        <SuperAdminRoleChart roles={metrics.roles} />
        <section className="p-5 border border-(--border-subtle) bg-(--bg-surface) rounded-md">
          <h2 className="text-sm font-semibold">Application health</h2>
          <div className="mt-6 space-y-4 text-sm">
            <HealthRow label="Shared opportunities" value={metrics.sharedJobs} />
            <HealthRow label="Workspaces" value={metrics.totalWorkspaces} />
            <HealthRow label="Memberships" value={metrics.totalMembers} />
            <HealthRow label="Data refresh" value={`${metrics.health.queryDurationMs} ms`} />
          </div>
          <p className="mt-6 pt-4 border-t border-(--border-subtle) text-xs text-(--text-muted)">
            Snapshot generated {new Date(metrics.health.serverTime).toLocaleString()}.
          </p>
        </section>
      </div>
    </section>
  );
}

function HealthRow({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-(--text-secondary)">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
