import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth';
import { getBillingStatus } from '@/lib/billing';
import { PlanCards } from '@/components/billing/PlanCards';

export const instant = false;

export default async function PayPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await getSessionFromCookies();
  if (!session?.sub) redirect('/login');
  const billing = await getBillingStatus(session.sub);
  const justReturned = (await searchParams).checkout === 'returned';

  return (
    <main className="min-h-screen bg-(--bg-app) px-5 py-10 text-(--text-primary)">
      <div className="mx-auto max-w-3xl">
        <Link href="/dashboard" className="text-sm text-(--accent-primary) hover:underline">
          Back to dashboard
        </Link>
        <p className="mt-12 text-xs font-semibold uppercase tracking-widest text-(--accent-primary)">
          Pay
        </p>
        <h1 className="mt-3 text-4xl font-bold">
          {justReturned ? 'Payment received' : 'Plans and payment'}
        </h1>
        <p className="mt-4 text-(--text-secondary)">
          {justReturned
            ? 'Your trial or plan is confirmed as soon as Dodo posts its webhook to our server. This page updates automatically.'
            : 'Start with the 3-day free trial, then continue on Pro with a monthly AI extraction allowance.'}
        </p>
        <PlanCards status={billing.status} enabled={billing.enabled} justReturned={justReturned} />
      </div>
    </main>
  );
}
