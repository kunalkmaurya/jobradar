import { ExternalLink, MapPin } from 'lucide-react';
import type { CompanyEntry } from './companyDirectory';

export function CompanyRow({ company }: { company: CompanyEntry }) {
  return (
    <article className="grid gap-4 border-b border-(--border-subtle) px-5 py-5 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:gap-8">
      <div className="flex min-w-0 items-start gap-3">
        <div
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-(--border-subtle) bg-(--bg-app) text-sm font-semibold text-(--text-primary)"
        >
          {company.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-(--text-primary)">{company.name}</h3>
          <p className="mt-1 text-xs text-(--text-muted)">
            {company.roles.length} {company.roles.length === 1 ? 'listed role' : 'listed roles'}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {company.categories.map((category) => (
              <span
                key={category}
                className="rounded-md bg-(--bg-app) px-2 py-1 text-xs text-(--text-secondary)"
              >
                {category}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="min-w-0 space-y-3">
        <p className="flex items-start gap-1.5 text-xs text-(--text-secondary)">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {company.locations.length ? company.locations.join(', ') : 'Location not specified'}
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {company.roles.map((job) => (
            <a
              key={job.id}
              href={job.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-center gap-1 text-xs font-medium text-(--accent-primary) hover:underline focus-visible:underline"
            >
              <span className="truncate">{job.role}</span>
              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}
