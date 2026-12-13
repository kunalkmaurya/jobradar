'use client';

import React from 'react';
import { Calendar, Gauge, Layers } from 'lucide-react';

const ALLOWANCES = [
  {
    icon: Layers,
    label: '3-Day Test Trial',
    value: '20 captures',
    detail: 'Included when you start the test trial via Dodo checkout.',
  },
  {
    icon: Calendar,
    label: 'Pro Monthly Cycle',
    value: '60 captures',
    detail: 'Resets automatically on each successful paid renewal.',
  },
  {
    icon: Gauge,
    label: 'Daily UTC Cap',
    value: '20 / day',
    detail: 'Protects extraction speed; resets every day at 00:00 UTC.',
  },
];

export function BillingAllowanceGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {ALLOWANCES.map(({ icon: Icon, label, value, detail }) => (
        <div
          key={label}
          className="rounded-md border border-(--border-subtle) bg-(--bg-surface) p-4 flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-(--text-muted)">
              {label}
            </span>
            <Icon className="h-4 w-4 text-(--accent-primary)" aria-hidden="true" />
          </div>
          <p className="text-xl font-bold text-(--text-primary)">{value}</p>
          <p className="text-[11px] leading-relaxed text-(--text-secondary)">{detail}</p>
        </div>
      ))}
    </div>
  );
}
