'use client';

import Link from 'next/link';
import { Check, Sparkles, X } from 'lucide-react';
import { CheckoutButton } from './CheckoutButton';

type PlanCardsProps = {
  status: string;
  enabled: boolean;
  justReturned: boolean;
};

const FREE_FEATURES = [
  { included: true, label: 'Public feed browsing' },
  { included: true, label: 'Tracking shared jobs' },
  { included: true, label: 'Manual job entry' },
  { included: false, label: 'AI extraction of job pages' },
];

const PRO_FEATURES = [
  { included: true, label: '3-day trial with 20 AI captures total' },
  { included: true, label: '60 AI captures per subscription month' },
  { included: true, label: '20 AI job captures per UTC day' },
  { included: true, label: 'Everything in Free' },
];

export function PlanCards({ status, enabled, justReturned }: PlanCardsProps) {
  const canStartTrial = enabled && status === 'none';

  return (
    <section aria-label="Plans" className="mt-10">
      {justReturned && (
        <p
          role="status"
          className="rounded-md border border-(--accent-border) bg-(--accent-primary-bg) p-4 text-sm text-(--text-primary)"
        >
          Thanks. You will see your plan and credits here as soon as Dodo confirms the payment
          webhook. The page updates automatically.
        </p>
      )}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <article className="flex flex-col rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-7">
          <p className="text-xs font-semibold uppercase tracking-widest text-(--text-muted)">
            Free
          </p>
          <h2 className="mt-2 text-2xl font-bold text-(--text-primary)">Keep exploring</h2>
          <p className="mt-2 text-sm leading-relaxed text-(--text-secondary)">
            No card, no cost. Browse the public feed, track shared jobs, and add jobs by hand.
          </p>
          <ul className="mt-5 flex-1 space-y-3">
            {FREE_FEATURES.map(({ included, label }) => (
              <li key={label} className="flex items-start gap-2.5 text-sm text-(--text-secondary)">
                {included ? (
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-(--accent-primary)"
                    aria-hidden="true"
                  />
                ) : (
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-(--text-muted)" aria-hidden="true" />
                )}
                {label}
              </li>
            ))}
          </ul>
        </article>
        <article className="flex flex-col rounded-lg border border-(--accent-border) bg-(--accent-primary-bg)/40 p-7 shadow-sm">
          <div className="flex items-center gap-2 text-(--accent-primary)">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <p className="text-xs font-semibold uppercase tracking-widest">Pro</p>
          </div>
          <h2 className="mt-2 text-2xl font-bold text-(--text-primary)">
            {enabled ? 'AI extraction allowance' : 'AI extraction pilot'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-(--text-secondary)">
            One successful AI extraction uses one credit. Trial first, then the monthly allowance.
          </p>
          <ul className="mt-5 flex-1 space-y-3">
            {PRO_FEATURES.map(({ label }) => (
              <li key={label} className="flex items-start gap-2.5 text-sm text-(--text-secondary)">
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-(--accent-primary)"
                  aria-hidden="true"
                />
                {label}
              </li>
            ))}
          </ul>
          {canStartTrial && <CheckoutButton />}
          {enabled && status !== 'none' && (
            <p className="mt-6 text-xs text-(--text-muted)">
              Your plan is active.{' '}
              <Link
                href="/dashboard?tab=billing"
                className="font-medium text-(--accent-primary) hover:underline"
              >
                Manage it under billing
              </Link>
              .
            </p>
          )}
          {!enabled && (
            <p className="mt-6 text-xs text-(--text-muted)">
              Billing enforcement is off while the test checkout is configured. AI extraction is
              available without limits for now.
            </p>
          )}
        </article>
      </div>
    </section>
  );
}
