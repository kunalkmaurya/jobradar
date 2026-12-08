import Link from 'next/link';
import Image from 'next/image';

export function Footer() {
  return (
    <footer className="landing-footer">
      <div className="landing-container landing-footer-main">
        <div className="landing-footer-brand">
          <Link href="/">
            <Image src="/logo.png" alt="" width={26} height={26} /> <strong>Job Radar</strong>
          </Link>
          <p>A focused workspace for finding, tracking, and following through on your next role.</p>
        </div>
        <nav aria-label="Footer navigation" className="landing-footer-nav">
          <div>
            <h2>Explore</h2>
            <a href="#how-it-works">How it works</a>
            <a href="#features">Features</a>
            <a href="#plans">Plans</a>
            <a href="#faq">Questions</a>
          </div>
          <div>
            <h2>Workspace</h2>
            <Link href="/login">Sign in</Link>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/location-data">Location and sign-in data</Link>
          </div>
        </nav>
      </div>
      <div className="landing-container landing-footer-bottom">
        <span>© 2026 Job Radar</span>
        <span>Find it. Track it. Follow up.</span>
      </div>
    </footer>
  );
}
