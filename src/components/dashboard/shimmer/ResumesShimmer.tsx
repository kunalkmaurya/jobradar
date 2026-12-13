export function ResumesShimmer() {
  return (
    <div
      role="status"
      aria-label="Loading resumes"
      className="flex min-h-[calc(100vh-15rem)] flex-1 flex-col gap-4"
    >
      <span className="sr-only">Loading resumes…</span>
      <div aria-hidden="true" className="flex gap-2 border-b border-(--border-subtle) pb-3">
        <div className="shimmer-block h-9 w-28 rounded-md bg-(--border-subtle)" />
        <div className="shimmer-block h-9 w-24 rounded-md bg-(--border-subtle)" />
        <div className="shimmer-block h-9 w-24 rounded-md bg-(--border-subtle)" />
      </div>
      <div
        aria-hidden="true"
        className="flex min-h-[calc(100vh-19rem)] flex-1 flex-col overflow-hidden rounded-lg border border-(--border-subtle) bg-(--bg-surface)"
      >
        <div className="flex items-center justify-between gap-4 border-b border-(--border-subtle) px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="shimmer-block h-5 w-5 rounded bg-(--border-subtle)" />
            <div className="space-y-2">
              <div className="shimmer-block h-3.5 w-36 rounded bg-(--border-subtle)" />
              <div className="shimmer-block h-3 w-24 rounded bg-(--border-subtle)" />
            </div>
          </div>
          <div className="hidden gap-2 sm:flex">
            <div className="shimmer-block h-8 w-28 rounded bg-(--border-subtle)" />
            <div className="shimmer-block h-8 w-28 rounded bg-(--border-subtle)" />
          </div>
        </div>
        <div className="flex flex-1 justify-center bg-(--bg-app) px-4 py-6">
          <div className="w-full max-w-[780px] space-y-6 rounded-sm border border-(--border-subtle) bg-(--bg-surface) px-8 py-12 shadow-xs sm:px-12">
            <div className="shimmer-block h-6 w-48 max-w-full rounded bg-(--border-subtle)" />
            <div className="shimmer-block h-3 w-32 rounded bg-(--border-subtle)" />
            <div className="space-y-3 pt-5">
              {Array.from({ length: 8 }, (_, index) => (
                <div
                  key={index}
                  className={`shimmer-block h-3 rounded bg-(--border-subtle) ${index % 3 === 2 ? 'w-3/4' : 'w-full'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
