'use client';

import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';

const included = [
  '3-day trial with 20 AI captures total',
  '20 AI captures per UTC day and 60 per subscription month after the first successful paid renewal',
  'Public feed browsing, tracking, and manual entry without using credits',
];

export function PlanSection({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <section id="plans" className="landing-section landing-plans">
      <div className="landing-container landing-plan-layout">
        <div className="landing-plan-copy">
          <p className="landing-section-intro">Plans and credits</p>
          <h2>Start with the workspace. Add AI capture when you need it.</h2>
          <p>
            Save and track roles without spending AI credits. One successful AI extraction uses one
            credit, with your allowance visible in the dashboard.
          </p>
          <p className="landing-plan-note">
            AI extraction is currently available without credit enforcement while the subscription
            flow is tested. Checkout remains in test mode; final pricing and live subscriptions are
            not available yet.
          </p>
        </div>
        <div className="landing-plan-panel">
          <div className="landing-plan-panel-head">
            <span>Pro plan preview</span>
            <span>AI captures</span>
          </div>
          <h3>A clear allowance for faster capture.</h3>
          <ul>
            {included.map((item) => (
              <li key={item}>
                <Check size={17} aria-hidden="true" /> <span>{item}</span>
              </li>
            ))}
          </ul>
          <Link href={isLoggedIn ? '/pay' : '/login?next=/pay'} className="landing-text-link">
            {isLoggedIn ? 'View billing' : 'Explore the workspace'}{' '}
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
