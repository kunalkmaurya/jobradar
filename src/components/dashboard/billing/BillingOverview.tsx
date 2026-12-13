import { CheckoutButton } from '@/components/billing/CheckoutButton';
import type { BillingStatus } from './useBillingStatus';

function UsageRow({
  label,
  remaining,
  total,
}: {
  label: string;
  remaining: number;
  total: number;
}) {
  const used = Math.max(0, total - remaining);
  const percent = total > 0 ? Math.min(100, (used / total) * 100) : 0;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className="font-medium text-(--text-primary)">{label}</span>
        <span className="tabular-nums text-(--text-secondary)">
          {used} of {total} used
        </span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-(--bg-surface-sunken)"
        role="progressbar"
        aria-label={label}
        aria-valuenow={used}
        aria-valuemin={0}
        aria-valuemax={total}
      >
        <div
          className="h-full rounded-full bg-(--accent-primary)"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-xs tabular-nums text-(--text-muted)">{remaining} remaining</p>
    </div>
  );
}

export function BillingOverview({ billing }: { billing: BillingStatus }) {
  const plan = billing.plan === 'trial' ? 'Pro trial' : billing.plan === 'pro' ? 'Pro' : 'Free';
  const status =
    billing.plan === 'free' && billing.status === 'trial'
      ? 'Trial ended'
      : billing.plan === 'free'
        ? 'Active'
        : billing.status === 'trial'
          ? 'Trial active'
          : billing.status === 'active'
            ? 'Active'
            : billing.status;
  const periodEnd = billing.periodEnd
    ? new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(billing.periodEnd))
    : null;

  return (
    <section
      aria-labelledby="current-plan-heading"
      className="overflow-hidden rounded-xl border border-(--border-subtle) bg-(--bg-surface) shadow-xs"
    >
      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="p-6 sm:p-8 md:border-r border-(--border-subtle)">
          <p className="text-sm font-medium text-(--text-secondary)">Current plan</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h2
              id="current-plan-heading"
              className="text-3xl font-semibold tracking-tight text-(--text-primary)"
            >
              {billing.enabled ? plan : 'Pilot access'}
            </h2>
            <span className="rounded-full border border-(--accent-border) bg-(--accent-primary-bg) px-2.5 py-1 text-xs font-medium text-(--accent-primary)">
              {billing.enabled ? status : 'Active'}
            </span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-6 text-(--text-secondary)">
            {billing.enabled
              ? billing.plan === 'free'
                ? 'Track jobs and applications for free. Add AI capture when you need it.'
                : 'Your AI captures are available alongside all free workspace features.'
              : 'AI capture is available during the pilot while billing is being configured.'}
          </p>
          {periodEnd && billing.enabled && billing.plan !== 'free' && (
            <div className="mt-6 border-t border-(--border-subtle) pt-5 text-sm">
              <span className="text-(--text-secondary)">
                {billing.plan === 'trial' ? 'Trial ends' : 'Current period ends'}
              </span>
              <span className="ml-3 font-medium tabular-nums text-(--text-primary)">
                {periodEnd}
              </span>
            </div>
          )}
          {billing.enabled && billing.status === 'none' && <CheckoutButton />}
        </div>
        <div className="border-t border-(--border-subtle) p-6 sm:p-8 md:border-t-0">
          <h3 className="text-base font-semibold text-(--text-primary)">AI capture usage</h3>
          <p className="mt-1 text-sm text-(--text-secondary)">
            One successful AI extraction uses one capture.
          </p>
          {billing.enabled && billing.plan !== 'free' ? (
            <div className="mt-7 space-y-7">
              <UsageRow
                label="This billing period"
                remaining={billing.creditsRemaining}
                total={billing.creditsTotal}
              />
              <UsageRow
                label="Today (UTC)"
                remaining={billing.dailyRemaining}
                total={billing.dailyTotal}
              />
            </div>
          ) : (
            <div className="mt-7 rounded-lg bg-(--bg-app) p-5">
              <p className="text-lg font-semibold text-(--text-primary)">
                {billing.enabled ? 'Available with Pro' : 'Unlimited during pilot'}
              </p>
              <p className="mt-1 text-sm text-(--text-secondary)">
                {billing.enabled
                  ? 'Start a trial to use AI job page extraction.'
                  : 'Capture job details with AI while pilot access is active.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
