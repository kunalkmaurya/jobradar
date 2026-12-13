'use client';

import { BillingOverview } from '../billing/BillingOverview';
import { BillingPlanComparison } from '../billing/BillingPlanComparison';
import { BillingInfoStrip } from '../billing/BillingInfoStrip';
import { useBillingStatus } from '../billing/useBillingStatus';

export function BillingView() {
  const billing = useBillingStatus();

  return (
    <div className="w-full max-w-5xl space-y-8 pb-10">
      <header className="border-b border-(--border-subtle) pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-(--text-primary)">Billing</h1>
        <p className="mt-1.5 text-sm text-(--text-secondary)">
          Your plan, AI capture usage, and what is included.
        </p>
      </header>

      {!billing ? (
        <div
          role="status"
          className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-8 text-sm text-(--text-secondary)"
        >
          Loading billing details…
        </div>
      ) : (
        <>
          <BillingOverview billing={billing} />
          <section aria-labelledby="plans-heading" className="space-y-4">
            <div>
              <h2 id="plans-heading" className="text-base font-semibold text-(--text-primary)">
                Plans and benefits
              </h2>
              <p className="mt-1 text-sm text-(--text-secondary)">
                Compare what is available with each plan.
              </p>
            </div>
            <BillingPlanComparison currentPlan={billing.plan} />
          </section>
          <BillingInfoStrip enabled={billing.enabled} />
        </>
      )}
    </div>
  );
}
