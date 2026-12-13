'use client';

import { useEffect, useMemo, useState } from 'react';
import { Building2, Search } from 'lucide-react';
import { CompaniesShimmer } from '../shimmer/CompaniesShimmer';
import { CompanyDirectoryList } from '../companies/CompanyDirectoryList';
import { CompanyFilterSelect } from '../companies/CompanyFilterSelect';
import { buildCompanyDirectory, type DirectoryJob } from '../companies/companyDirectory';

type FeedResponse = { success: boolean; data?: { jobs: DirectoryJob[] } };

export function CompaniesView({ refreshTrigger }: { refreshTrigger?: number }) {
  const [jobs, setJobs] = useState<DirectoryJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All categories');
  const [location, setLocation] = useState('All locations');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/feed/jobs?feedType=public', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Feed unavailable');
        const result = (await response.json()) as FeedResponse;
        if (!result.success || !result.data) throw new Error('Feed unavailable');
        setJobs(result.data.jobs);
        setError(false);
      })
      .catch((cause) => {
        if (cause instanceof Error && cause.name !== 'AbortError') setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [refreshTrigger]);

  const companies = useMemo(() => buildCompanyDirectory(jobs), [jobs]);
  const categories = useMemo(
    () => [...new Set(companies.flatMap((company) => company.categories))].sort(),
    [companies]
  );
  const locations = useMemo(
    () => [...new Set(companies.flatMap((company) => company.locations))].sort(),
    [companies]
  );
  const filtered = useMemo(
    () =>
      companies.filter((company) => {
        const query = search.trim().toLowerCase();
        return (
          (!query ||
            company.name.toLowerCase().includes(query) ||
            company.roles.some((job) => job.role.toLowerCase().includes(query))) &&
          (category === 'All categories' || company.categories.includes(category)) &&
          (location === 'All locations' || company.locations.includes(location))
        );
      }),
    [companies, search, category, location]
  );

  const controlClass =
    'h-10 w-full rounded-md border border-(--border-subtle) bg-(--bg-surface) px-3 text-sm text-(--text-primary) outline-none focus-visible:border-(--border-focus)';

  return (
    <section className="w-full flex-1 space-y-6 pb-10">
      <header className="border-b border-(--border-subtle) pb-5">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-(--accent-primary)" aria-hidden="true" />
          <h1 className="text-2xl font-semibold tracking-tight text-(--text-primary)">Companies</h1>
        </div>
        <p className="mt-2 text-sm text-(--text-secondary)">
          Browse companies with roles in the public Explore feed. Categories describe the roles
          listed, and locations come from those job postings.
        </p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_220px_220px]">
        <label className="relative block">
          <span className="sr-only">Search companies or roles</span>
          <Search
            className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-(--text-muted)"
            aria-hidden="true"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search companies or roles"
            className={`${controlClass} pl-9`}
          />
        </label>
        <CompanyFilterSelect
          label="Filter by role category"
          allLabel="All categories"
          value={category}
          options={categories}
          onChange={setCategory}
          className={controlClass}
        />
        <CompanyFilterSelect
          label="Filter by job location"
          allLabel="All locations"
          value={location}
          options={locations}
          onChange={setLocation}
          className={controlClass}
        />
      </div>
      {loading ? (
        <CompaniesShimmer />
      ) : error ? (
        <p
          role="alert"
          className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) px-5 py-12 text-center text-sm text-(--text-secondary)"
        >
          Could not load companies. Try refreshing the page.
        </p>
      ) : (
        <CompanyDirectoryList
          key={`${search}|${category}|${location}`}
          companies={filtered}
          hasListings={companies.length > 0}
        />
      )}
    </section>
  );
}
