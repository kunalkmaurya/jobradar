import { Check } from 'lucide-react';

const plans = [
  {
    name: 'Free',
    description: 'For tracking your search.',
    features: [
      'Unlimited manual job entry',
      'Public feed and shared jobs',
      'Pipeline, referrals, and analytics',
    ],
  },
  {
    name: 'Pro',
    description: 'For faster job capture.',
    features: [
      'Everything in Free',
      '20 AI captures in the 3-day trial',
      '60 AI captures each subscription month',
      'Up to 20 AI captures per UTC day',
    ],
  },
];

export function BillingPlanComparison({ currentPlan }: { currentPlan: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {plans.map((plan) => {
        const current = plan.name === 'Free' ? currentPlan === 'free' : currentPlan !== 'free';
        return (
          <article
            key={plan.name}
            className={`rounded-xl border bg-(--bg-surface) p-6 ${current ? 'border-(--accent-border)' : 'border-(--border-subtle)'}`}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-(--text-primary)">{plan.name}</h3>
              {current && (
                <span className="rounded-full bg-(--accent-primary-bg) px-2.5 py-1 text-xs font-medium text-(--accent-primary)">
                  Current plan
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-(--text-secondary)">{plan.description}</p>
            <ul className="mt-6 space-y-3 border-t border-(--border-subtle) pt-5">
              {plan.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 text-sm leading-5 text-(--text-secondary)"
                >
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-(--accent-primary)"
                    aria-hidden="true"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </div>
  );
}
