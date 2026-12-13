import type { AdminJob } from './adminTypes';
import type { AdminApplication } from './applicationTypes';

export function AdminCompanyOverview({
  jobs,
  applications,
}: {
  jobs: AdminJob[];
  applications: AdminApplication[];
}) {
  const companies = [...new Set(jobs.map((job) => job.company))]
    .map((company) => ({
      name: company,
      jobs: jobs.filter((job) => job.company === company).length,
      applications: applications.filter((application) => application.company === company).length,
    }))
    .sort((a, b) => b.jobs - a.jobs || a.name.localeCompare(b.name));
  return (
    <section className="rounded-md border border-(--border-subtle) bg-(--bg-surface) shadow-xs">
      <div className="border-b border-(--border-subtle) px-5 py-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-(--accent-primary)">
          Posting portfolio
        </p>
        <h2 className="mt-1 text-base font-bold">Companies</h2>
        <p className="mt-1 text-xs text-(--text-muted)">
          Companies represented in the public opportunities you curate.
        </p>
      </div>
      <div className="grid gap-px bg-(--border-subtle) sm:grid-cols-2 lg:grid-cols-3">
        {companies.map((company) => (
          <div key={company.name} className="bg-(--bg-surface) px-5 py-4">
            <p className="truncate text-sm font-semibold">{company.name}</p>
            <p className="mt-1 text-xs text-(--text-secondary)">
              {company.jobs} {company.jobs === 1 ? 'job' : 'jobs'} · {company.applications}{' '}
              {company.applications === 1 ? 'application' : 'applications'}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
