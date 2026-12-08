import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export function Hero({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <section className="landing-hero">
      <div className="landing-hero-copy">
        <h1>
          Keep your job search
          <br />
          in one place.
        </h1>
        <p className="landing-hero-description">
          Save jobs you like, see where each application stands, and get back to people at the right
          time.
        </p>
        <div className="landing-hero-actions">
          <Link href={isLoggedIn ? '/dashboard' : '/login'} className="landing-primary-link">
            {isLoggedIn ? 'Open your workspace' : 'Get started'}
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <a href="#how-it-works" className="landing-secondary-link">
            See how it works
          </a>
        </div>
        <p className="landing-hero-assurances">
          Jobs, applications, notes, and follow-ups. All together.
        </p>
      </div>
    </section>
  );
}
