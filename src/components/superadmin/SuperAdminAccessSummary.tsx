import { Activity, Clock3, KeyRound } from 'lucide-react';
import type { ObservabilityData } from '@/components/dashboard/superadmin/useObservability';

interface SuperAdminAccessSummaryProps {
  metrics: ObservabilityData['metrics'];
}

export function SuperAdminAccessSummary({ metrics }: SuperAdminAccessSummaryProps) {
  const total = Object.values(metrics.signInsByMethod).reduce((sum, count) => sum + count, 0);
  const cards = [
    { label: 'Recorded sign-ins', value: total, detail: 'All time', icon: Activity },
    {
      label: 'Last 24 hours',
      value: metrics.signInsLast24Hours,
      detail: 'Recent activity',
      icon: Clock3,
    },
    {
      label: 'Sign-in methods',
      value: Object.keys(metrics.signInsByMethod).length,
      detail: 'Methods in use',
      icon: KeyRound,
    },
  ];

  return (
    <div className="mt-6 grid gap-3 sm:grid-cols-3">
      {cards.map(({ label, value, detail, icon: Icon }) => (
        <div
          key={label}
          className="rounded-md border border-(--border-subtle) bg-(--bg-surface) p-4 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-(--text-secondary)">{label}</span>
            <Icon className="h-4 w-4 text-(--accent-primary)" />
          </div>
          <p className="mt-3 text-2xl font-bold text-(--text-primary)">{value.toLocaleString()}</p>
          <p className="mt-1 text-[11px] text-(--text-muted)">{detail}</p>
        </div>
      ))}
    </div>
  );
}
