import Link from 'next/link';
import { ArrowUpRight, BellRing, ChartNoAxesCombined, Link2, Send, UsersRound } from 'lucide-react';

const features = [
  {
    icon: Send,
    title: 'Capture without copying details',
    description:
      'Send a job link to the Telegram bot. Job Radar extracts the role, company, and location for your review.',
  },
  {
    icon: UsersRound,
    title: 'Share leads, keep your process private',
    description:
      'A pod gives your peers one place to share openings. Only you see your application stages, notes, and follow-ups.',
  },
  {
    icon: Link2,
    title: 'Keep context with every role',
    description:
      'Store referral contacts, priority, notes, and the original posting beside each opportunity.',
  },
  {
    icon: BellRing,
    title: 'Know when to follow up',
    description:
      'Set a next action so an application or promising conversation never slips out of view.',
  },
  {
    icon: ChartNoAxesCombined,
    title: 'See the whole search',
    description: 'Switch between list, board, and analytics views as your pipeline grows.',
  },
];

export function FeatureGrid({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <section id="features" className="landing-section landing-features">
      <div className="landing-container landing-feature-layout">
        <div className="landing-feature-aside">
          <p className="landing-section-intro">The workspace</p>
          <h2>Everything useful stays connected.</h2>
          <p>
            Discovery, decisions, and follow-through belong in the same view. Job Radar makes the
            next action easy to find.
          </p>
          <Link href={isLoggedIn ? '/dashboard' : '/login'} className="landing-text-link">
            Open your workspace <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <div className="landing-feature-list">
          {features.map(({ icon: Icon, title, description }) => (
            <article className="landing-feature-row" key={title}>
              <div className="landing-feature-icon">
                <Icon size={21} aria-hidden="true" />
              </div>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
