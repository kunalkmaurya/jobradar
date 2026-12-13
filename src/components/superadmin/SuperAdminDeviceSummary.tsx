import { Laptop, Smartphone, Tablet, CircleHelp } from 'lucide-react';
import type { ObservabilityData } from '@/components/dashboard/superadmin/useObservability';

const deviceIcons = { Desktop: Laptop, Phone: Smartphone, Tablet, Unknown: CircleHelp };

export function SuperAdminDeviceSummary({
  devices,
  auditAvailable,
}: {
  devices: ObservabilityData['metrics']['deviceTypes'];
  auditAvailable: boolean;
}) {
  const total = Object.values(devices).reduce((sum, count) => sum + count, 0);
  return (
    <section className="mt-6 rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-(--text-primary)">Devices used to sign in</h2>
          <p className="mt-1 text-xs text-(--text-secondary)">
            Latest recorded sign-in for each account. Device types are estimated from the browser
            user agent.
          </p>
        </div>
        <span className="text-xs text-(--text-muted)">
          {total} {total === 1 ? 'account' : 'accounts'} with device data
        </span>
      </div>
      {auditAvailable && total > 0 ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Object.entries(devices).map(([name, count]) => {
            const Icon = deviceIcons[name as keyof typeof deviceIcons];
            return (
              <div
                key={name}
                className="flex items-center gap-3 rounded-md border border-(--border-subtle) bg-(--bg-app) p-3"
              >
                <Icon className="h-5 w-5 text-(--accent-primary)" aria-hidden="true" />
                <div>
                  <p className="text-xs text-(--text-secondary)">{name}</p>
                  <p className="text-lg font-semibold tabular-nums text-(--text-primary)">
                    {count}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mt-5 text-sm text-(--text-muted)">
          {auditAvailable
            ? 'No sign-in devices have been recorded yet.'
            : 'Sign-in device data is unavailable.'}
        </p>
      )}
    </section>
  );
}
