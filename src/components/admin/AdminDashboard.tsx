import Link from 'next/link';
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, Globe2, Users } from 'lucide-react';

interface AdminStats {
  jobs: number;
  recent: number;
  applications: number;
  newApplications: number;
  adminJobs: number;
}

export function AdminDashboard({ stats }: { stats: AdminStats }) {
  const cards = [
    {
      label: 'Public opportunities',
      value: stats.jobs,
      detail: `${stats.adminJobs} added by admins`,
      href: '/admin/opportunities',
      icon: Globe2,
    },
    {
      label: 'Added in 7 days',
      value: stats.recent,
      detail: 'Recent public listings',
      href: '/admin/opportunities',
      icon: CalendarDays,
    },
    {
      label: 'Applications',
      value: stats.applications,
      detail: `${stats.newApplications} awaiting review`,
      href: '/admin/applicants',
      icon: Users,
    },
  ];
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-7">
      <div className="border-b border-(--border-subtle) pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-(--accent-primary)">
          Content management
        </p>
        <h1 className="mt-2 text-2xl font-bold">Admin overview</h1>
        <p className="mt-2 text-sm text-(--text-secondary)">
          Manage public opportunities and review applications from one place.
        </p>
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {cards.map(({ label, value, detail, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5 shadow-xs transition-colors hover:border-(--accent-primary)"
          >
            <div className="flex items-center justify-between text-xs text-(--text-secondary)">
              <span>{label}</span>
              <Icon className="h-4 w-4 text-(--accent-primary)" />
            </div>
            <p className="mt-4 text-3xl font-bold">{value.toLocaleString()}</p>
            <p className="mt-2 text-xs text-(--text-muted)">{detail}</p>
          </Link>
        ))}
      </div>
      <h2 className="mt-9 text-base font-bold">Manage</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Link
          href="/admin/opportunities"
          className="flex items-center justify-between rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5 text-sm font-semibold hover:border-(--accent-primary)"
        >
          <span className="flex items-center gap-2">
            <BriefcaseBusiness className="h-4 w-4 text-(--accent-primary)" /> Opportunities
          </span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
        <Link
          href="/admin/companies"
          className="flex items-center justify-between rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5 text-sm font-semibold hover:border-(--accent-primary)"
        >
          Companies
          <ArrowUpRight className="h-4 w-4" />
        </Link>
        <Link
          href="/admin/applicants"
          className="flex items-center justify-between rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5 text-sm font-semibold hover:border-(--accent-primary)"
        >
          Applicants
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
