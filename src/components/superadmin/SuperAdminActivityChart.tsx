import type { ObservabilityData } from '@/components/dashboard/superadmin/useObservability';

interface SuperAdminActivityChartProps {
  activity: ObservabilityData['metrics']['activityLast7Days'];
  auditAvailable: boolean;
}

export function SuperAdminActivityChart({
  activity,
  auditAvailable,
}: SuperAdminActivityChartProps) {
  const max = Math.max(1, ...activity.flatMap((day) => [day.accounts, day.signIns]));
  const totalAccounts = activity.reduce((sum, day) => sum + day.accounts, 0);
  const totalSignIns = activity.reduce((sum, day) => sum + day.signIns, 0);

  return (
    <section className="rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">Activity over the last 7 days</h2>
          <p className="mt-1 text-xs text-(--text-muted)">
            Daily account creation and sign-ins, shown in UTC.
          </p>
        </div>
        <div className="flex gap-4 text-xs text-(--text-secondary)">
          <span>
            <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-(--accent-primary)" />
            Accounts {totalAccounts}
          </span>
          {auditAvailable && (
            <span>
              <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-sky-400" />
              Sign-ins {totalSignIns}
            </span>
          )}
        </div>
      </div>
      <div className="mt-6 grid h-44 grid-cols-7 gap-2 border-b border-(--border-subtle) sm:gap-4">
        {activity.map((day) => (
          <div
            key={day.date}
            className="flex h-full items-end justify-center gap-1"
            title={`${day.date}: ${day.accounts} new accounts${auditAvailable ? `, ${day.signIns} sign-ins` : ''}`}
          >
            <div
              className="w-3 min-h-0 rounded-t-sm bg-(--accent-primary) sm:w-5"
              style={{
                height: `${day.accounts === 0 ? 0 : Math.max(5, (day.accounts / max) * 100)}%`,
              }}
            />
            {auditAvailable && (
              <div
                className="w-3 min-h-0 rounded-t-sm bg-sky-400 sm:w-5"
                style={{
                  height: `${day.signIns === 0 ? 0 : Math.max(5, (day.signIns / max) * 100)}%`,
                }}
              />
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-7 gap-2 text-center text-[10px] text-(--text-muted) sm:gap-4">
        {activity.map((day) => (
          <span key={day.date}>
            {new Date(`${day.date}T00:00:00Z`).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              timeZone: 'UTC',
            })}
          </span>
        ))}
      </div>
      {!auditAvailable && (
        <p className="mt-4 text-xs text-(--text-muted)">
          Sign-in history is currently unavailable.
        </p>
      )}
    </section>
  );
}
