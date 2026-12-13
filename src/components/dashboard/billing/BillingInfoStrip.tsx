import { Clock, ShieldCheck } from 'lucide-react';

export function BillingInfoStrip({ enabled }: { enabled: boolean }) {
  const items = [
    {
      icon: Clock,
      title: 'No credits for manual work',
      description: 'Manual job entry and tracking jobs from the feed do not use AI captures.',
    },
    {
      icon: ShieldCheck,
      title: enabled ? 'Test checkout' : 'Pilot access',
      description: enabled
        ? 'Checkout is currently in test mode. No real card or charge is required.'
        : 'Billing is being configured. AI capture is available during the pilot.',
    },
  ];
  return (
    <section
      aria-label="Billing notes"
      className="grid gap-4 border-t border-(--border-subtle) pt-6 sm:grid-cols-2"
    >
      {items.map(({ icon: Icon, title, description }) => (
        <div key={title} className="flex items-start gap-3">
          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-(--text-muted)" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-(--text-primary)">{title}</p>
            <p className="mt-1 text-sm leading-5 text-(--text-secondary)">{description}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
