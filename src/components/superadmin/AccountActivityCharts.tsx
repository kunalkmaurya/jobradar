interface ActivityPoint {
  name: string;
  occurredAt: Date;
  properties: Record<string, string | number | boolean>;
}

export function AccountActivityCharts({ activity }: { activity: ActivityPoint[] }) {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const days = Array.from({ length: 14 }, (_, index) => {
    const date = new Date(today.getTime() - (13 - index) * 86400000);
    return {
      key: date.toISOString().slice(0, 10),
      label: date.toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      count: 0,
    };
  });
  const dayMap = new Map(days.map((day) => [day.key, day]));
  const routeCounts = new Map<string, number>();

  for (const event of activity) {
    const day = dayMap.get(event.occurredAt.toISOString().slice(0, 10));
    if (day) day.count += 1;
    if (event.name === 'route_viewed' && typeof event.properties.route === 'string') {
      const route = event.properties.route;
      routeCounts.set(route, (routeCounts.get(route) || 0) + 1);
    }
  }
  const peak = Math.max(1, ...days.map((day) => day.count));
  const routes = [...routeCounts].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const routePeak = Math.max(1, ...routes.map(([, count]) => count));

  return (
    <div className="mt-8 grid gap-4 xl:grid-cols-2">
      <section
        className="rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5"
        aria-label="Activity by day"
      >
        <h2 className="text-lg font-semibold">Activity over time</h2>
        <p className="mt-1 text-xs text-(--text-muted)">
          Last 14 days · based on the latest 100 recorded actions
        </p>
        <div className="mt-7 flex h-44 items-end gap-1.5 border-b border-(--border-subtle) pb-1">
          {days.map((day) => (
            <div
              key={day.key}
              className="flex h-full min-w-0 flex-1 flex-col justify-end"
              title={`${day.label}: ${day.count} actions`}
            >
              <div
                className="w-full rounded-t-sm bg-(--accent-primary)"
                style={{ height: `${day.count ? Math.max(5, (day.count / peak) * 100) : 0}%` }}
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-(--text-muted)">
          <span>{days[0].label}</span>
          <span>{days[6].label}</span>
          <span>{days[13].label}</span>
        </div>
        {days.every((day) => day.count === 0) && (
          <p className="mt-4 text-xs text-(--text-muted)">No activity in this period.</p>
        )}
      </section>
      <section
        className="rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5"
        aria-label="Most opened routes"
      >
        <h2 className="text-lg font-semibold">Most opened routes</h2>
        <p className="mt-1 text-xs text-(--text-muted)">Based on the latest 100 recorded actions</p>
        <div className="mt-6 space-y-4">
          {routes.map(([route, count]) => (
            <div key={route}>
              <div className="flex justify-between gap-3 text-xs">
                <span className="truncate">{route}</span>
                <span className="text-(--text-muted)">{count}</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-(--bg-surface-hover)">
                <div
                  className="h-full rounded-full bg-(--accent-primary)"
                  style={{ width: `${(count / routePeak) * 100}%` }}
                />
              </div>
            </div>
          ))}
          {routes.length === 0 && (
            <p className="text-sm text-(--text-muted)">No route visits recorded yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
