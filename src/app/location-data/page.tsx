import Link from 'next/link';

export default function LocationDataPage() {
  return (
    <main className="min-h-screen bg-(--bg-app) px-5 py-16 text-(--text-primary)">
      <article className="mx-auto max-w-2xl space-y-6">
        <Link href="/" className="text-sm text-(--accent-primary) hover:underline">
          Back to Job Radar
        </Link>
        <h1 className="text-3xl font-bold">Location and sign-in data</h1>
        <p className="text-sm leading-7 text-(--text-secondary)">
          When you sign in, Job Radar records the time, sign-in method, device description, and IP
          address for account security. On Vercel-hosted deployments, we also record the country
          estimated from your IP address. We do not request your device location or GPS position.
        </p>
        <p className="text-sm leading-7 text-(--text-secondary)">
          Super administrators can review individual sign-in records for security and see country
          totals for users who signed in during the last 30 days. The totals count each account once
          using its most recent sign-in. Country estimates can be wrong when you use a VPN, mobile
          network, or corporate connection. Unknown locations remain labeled as unknown.
        </p>
        <p className="text-sm leading-7 text-(--text-secondary)">
          Historical sign-ins are not assigned a country retroactively. Sign-in records are kept in
          the application database; an automatic deletion schedule has not yet been configured.
        </p>
      </article>
    </main>
  );
}
