import type { ObservabilityData } from '@/components/dashboard/superadmin/useObservability';

interface SuperAdminRoleChartProps {
  roles: ObservabilityData['metrics']['roles'];
}

export function SuperAdminRoleChart({ roles }: SuperAdminRoleChartProps) {
  const items = [
    { label: 'Users', value: roles.user, color: 'bg-(--accent-primary)' },
    { label: 'Admins', value: roles.admin, color: 'bg-sky-400' },
    { label: 'Super admins', value: roles.superadmin, color: 'bg-violet-500' },
  ];
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5 shadow-xs">
      <h2 className="text-sm font-semibold">Access roles</h2>
      <p className="mt-1 text-xs text-(--text-muted)">Distribution across all accounts.</p>
      <div className="mt-6 flex items-end gap-2">
        <strong className="text-3xl font-bold">{total}</strong>
        <span className="pb-1 text-xs text-(--text-muted)">total accounts</span>
      </div>
      <div
        className="mt-5 flex h-3 overflow-hidden rounded-full bg-(--bg-app)"
        role="img"
        aria-label={items.map((item) => `${item.label}: ${item.value}`).join(', ')}
      >
        {items.map(
          (item) =>
            item.value > 0 && (
              <div
                key={item.label}
                className={item.color}
                style={{ width: `${(item.value / total) * 100}%` }}
              />
            )
        )}
      </div>
      <div className="mt-6 space-y-3">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-(--text-secondary)">
              <span className={`h-2.5 w-2.5 rounded-sm ${item.color}`} />
              {item.label}
            </span>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
