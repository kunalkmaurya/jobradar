import Link from 'next/link';
import { ArrowUpRight, LockKeyhole } from 'lucide-react';

export function CtaSection({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <section className="landing-closing" aria-labelledby="landing-closing-title">
      <div className="landing-container landing-closing-inner">
        <h2 id="landing-closing-title">
          Your next move deserves
          <br />a place to start.
        </h2>
        <p className="landing-closing-description">
          Save the role that caught your eye. Keep the details close.
          <br className="landing-closing-break" /> Take the next step when you’re ready.
        </p>
        <Link href={isLoggedIn ? '/dashboard' : '/login'} className="landing-closing-link">
          {isLoggedIn ? 'Open your workspace' : 'Start your search'}
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
        <p className="landing-closing-reassurance">
          <LockKeyhole size={13} aria-hidden="true" /> Your applications and notes stay private.
        </p>
      </div>
    </section>
  );
}
