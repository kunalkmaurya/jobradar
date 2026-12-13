import { UserPlus, Users, ShieldCheck } from 'lucide-react';
import type { ObservabilityData } from '@/components/dashboard/superadmin/useObservability';

interface SuperAdminAccountSummaryProps {
  metrics: ObservabilityData['metrics'];
}

export function SuperAdminAccountSummary({ metrics }: SuperAdminAccountSummaryProps) {
  const cards = [
    { label: 'Total accounts', value: metrics.totalUsers, icon: Users },
    { label: 'New in 7 days', value: metrics.newUsersLast7Days, icon: UserPlus },
    {
      label: 'Privileged accounts',
      value: metrics.roles.admin + metrics.roles.superadmin,
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="mt-6 grid gap-3 sm:grid-cols-3">
      {cards.map(({ label, value, icon: Icon }) => (
        <div
          key={label}
          className="rounded-md border border-(--border-subtle) bg-(--bg-surface) p-4 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-(--text-secondary)">{label}</span>
            <Icon className="h-4 w-4 text-(--accent-primary)" />
          </div>
          <p className="mt-3 text-2xl font-bold text-(--text-primary)">{value.toLocaleString()}</p>
        </div>
      ))}
    </div>
  );
}
