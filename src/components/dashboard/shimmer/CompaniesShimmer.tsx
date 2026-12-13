export function CompaniesShimmer() {
  return (
    <div
      role="status"
      aria-label="Loading companies"
      className="overflow-hidden rounded-lg border border-(--border-subtle) bg-(--bg-surface)"
    >
      <span className="sr-only">Loading companies…</span>
      <div aria-hidden="true">
        <div className="flex items-center justify-between border-b border-(--border-subtle) px-5 py-3">
          <div className="shimmer-block h-3 w-28 rounded bg-(--border-subtle)" />
          <div className="shimmer-block h-3 w-20 rounded bg-(--border-subtle)" />
        </div>
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="grid gap-4 border-b border-(--border-subtle) px-5 py-5 last:border-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:gap-8"
          >
            <div className="flex gap-3">
              <div className="shimmer-block h-10 w-10 shrink-0 rounded-lg bg-(--border-subtle)" />
              <div className="flex-1 space-y-2">
                <div className="shimmer-block h-3.5 w-36 max-w-full rounded bg-(--border-subtle)" />
                <div className="shimmer-block h-3 w-20 rounded bg-(--border-subtle)" />
                <div className="shimmer-block h-5 w-24 rounded bg-(--border-subtle)" />
              </div>
            </div>
            <div className="space-y-3">
              <div className="shimmer-block h-3 w-36 max-w-full rounded bg-(--border-subtle)" />
              <div className="flex gap-3">
                <div className="shimmer-block h-3 w-32 rounded bg-(--border-subtle)" />
                <div className="shimmer-block h-3 w-24 rounded bg-(--border-subtle)" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
