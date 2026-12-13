import type { ResumeItem } from './useResumes';

export function ResumeVersionTabs({
  items,
  selectedId,
  onSelect,
}: {
  items: ResumeItem[];
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  if (items.length < 2) return null;
  return (
    <nav aria-label="Resume versions" className="flex items-center gap-2 overflow-x-auto pb-1">
      <span className="shrink-0 pr-2 text-xs font-medium text-(--text-muted)">Versions</span>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item.id)}
          aria-current={selectedId === item.id ? 'true' : undefined}
          className={`max-w-56 shrink-0 truncate rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer ${selectedId === item.id ? 'border-(--accent-border) bg-(--accent-primary-bg) text-(--accent-primary)' : 'border-(--border-subtle) bg-(--bg-surface) text-(--text-secondary) hover:bg-(--bg-surface-hover)'}`}
        >
          {item.title}
        </button>
      ))}
    </nav>
  );
}
