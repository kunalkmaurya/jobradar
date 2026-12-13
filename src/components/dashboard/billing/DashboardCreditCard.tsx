'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useBillingStatus } from './useBillingStatus';

export function DashboardCreditCard() {
  const billing = useBillingStatus();
  if (!billing) return null;

  return (
    <section
      className="flex flex-col gap-4 rounded-md border border-(--accent-border) bg-(--accent-primary-bg)/50 p-4 sm:flex-row sm:items-center sm:justify-between"
      aria-label="AI credits"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-(--accent-border) bg-(--bg-surface) text-(--accent-primary)">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-(--accent-blue-bright)">
            {billing.enabled && billing.plan === 'trial'
              ? '3-day trial credits'
              : `AI extraction ${billing.enabled ? 'credits' : 'pilot'}`}
          </p>
          <p className="mt-1 text-sm font-semibold text-(--text-primary)">
            {billing.enabled
              ? billing.plan !== 'free'
                ? `${billing.creditsRemaining} of ${billing.creditsTotal} left ${billing.plan === 'trial' ? 'in your trial' : 'this billing period'}`
                : 'Subscribe to use AI extraction'
              : 'AI extraction is currently available without credit limits'}
          </p>
          <p className="mt-1 text-xs text-(--text-secondary)">
            {billing.enabled && billing.plan !== 'free'
              ? `${billing.dailyRemaining} of ${billing.dailyTotal} left today (UTC). Manual entry and public feed tracking use no credits.`
              : 'The 3-day trial includes 20 AI captures total. Pro includes 60 per billing period. Manual entry uses no credits.'}
          </p>
        </div>
      </div>
      <Link
        href="/dashboard?tab=billing"
        className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-(--accent-primary) hover:underline"
      >
        View billing <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </section>
  );
}
