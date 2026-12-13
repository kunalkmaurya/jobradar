'use client';

import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { useBillingStatus } from './useBillingStatus';

export function CreditHeaderLink() {
  const billing = useBillingStatus();
  const label = billing?.enabled
    ? billing.plan !== 'free'
      ? `${billing.creditsRemaining}/${billing.creditsTotal} credits`
      : 'Get AI credits'
    : 'Billing';

  return (
    <Link
      href="/dashboard?tab=billing"
      title={
        billing?.enabled && billing.plan !== 'free'
          ? `${billing.dailyRemaining} AI captures left today`
          : 'View billing and AI credits'
      }
      className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-(--accent-border) bg-(--accent-primary-bg) px-2.5 text-xs font-semibold text-(--accent-blue-bright) hover:opacity-80"
    >
      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
      <span className="sr-only sm:hidden">{label}</span>
    </Link>
  );
}
