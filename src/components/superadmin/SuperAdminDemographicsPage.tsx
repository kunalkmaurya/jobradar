'use client';

import { useCallback, useEffect, useState } from 'react';
import { Globe2, Users } from 'lucide-react';
import { useSuperAdminSync } from './SuperAdminToolbar';

interface Demographics {
  source: string;
  updatedAt: string;
  windowDays: number;
  totalUsers: number;
  countries: Array<{ code: string; users: number }>;
}

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });

function countryLabel(code: string) {
  return code === 'Unknown' ? code : countryNames.of(code) || code;
}

export function SuperAdminDemographicsPage() {
  const [data, setData] = useState<Demographics | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/superadmin/demographics', { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not load demographics');
      setData(result);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : 'Could not load demographics'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useSuperAdminSync(refresh);
  useEffect(() => {
    void Promise.resolve().then(refresh);
  }, [refresh]);

  const known = data?.countries.filter((country) => country.code !== 'Unknown') || [];
  const unknown = data?.countries.find((country) => country.code === 'Unknown')?.users || 0;
  const peak = Math.max(1, ...known.map((country) => country.users));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-7 sm:py-10">
      <div className="border-b border-(--border-subtle) pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-(--accent-primary)">
          Audience insights
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Demographics</h1>
        <p className="mt-3 max-w-2xl text-sm text-(--text-secondary)">
          Approximate countries from recent sign-ins. Each account is counted once using its latest
          sign-in in the last 30 days.
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-8 text-sm text-red-500">
          {error}
        </p>
      )}
      {loading && !data && (
        <p className="mt-8 text-sm text-(--text-muted)">Loading demographics…</p>
      )}
      {data && (
        <>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5">
              <Users className="h-5 w-5 text-(--accent-primary)" />
              <p className="mt-5 text-3xl font-bold">{data.totalUsers}</p>
              <p className="mt-1 text-xs text-(--text-secondary)">Users with a recent sign-in</p>
            </div>
            <div className="rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5">
              <Globe2 className="h-5 w-5 text-(--accent-primary)" />
              <p className="mt-5 text-3xl font-bold">{known.length}</p>
              <p className="mt-1 text-xs text-(--text-secondary)">Countries identified</p>
            </div>
          </div>

          <section className="mt-6 rounded-md border border-(--border-subtle) bg-(--bg-surface) p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold">Users by country</h2>
              <span className="text-xs text-(--text-muted)">Last 30 days</span>
            </div>
            {known.length === 0 && (
              <p className="mt-6 text-sm text-(--text-muted)">
                No country data yet. Country data begins with new sign-ins on Vercel.
              </p>
            )}
            <div className="mt-6 space-y-5">
              {known.map((country) => (
                <div key={country.code}>
                  <div className="mb-2 flex justify-between gap-4 text-sm">
                    <span>{countryLabel(country.code)}</span>
                    <strong>{country.users}</strong>
                  </div>
                  <div className="h-2 rounded-full bg-(--bg-surface-hover)">
                    <div
                      className="h-full rounded-full bg-(--accent-primary)"
                      style={{ width: `${(country.users / peak) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-7 border-t border-(--border-subtle) pt-4 text-xs text-(--text-muted)">
              Unknown location: {unknown} users. Source: {data.source}. Updated{' '}
              {new Date(data.updatedAt).toLocaleString()}. IP location is approximate; VPNs and
              mobile networks can affect it. No device location permission is used.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
