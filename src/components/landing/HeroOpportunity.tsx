import { CalendarClock, Check, Link2, Send } from 'lucide-react';

export function HeroOpportunity() {
  return (
    <figure className="hero-opportunity">
      <figcaption className="hero-example-label">
        A little less scattered. A lot more clear.
      </figcaption>
      <div className="hero-capture">
        <Send size={18} aria-hidden="true" />
        <div>
          <strong>A lead from your Telegram group</strong>
          <span>That role you wanted to come back to.</span>
        </div>
      </div>
      <div className="hero-capture-connector" aria-hidden="true">
        <Check size={13} /> Saved to your workspace
      </div>
      <div className="hero-job-sheet">
        <div className="hero-job-heading">
          <div className="hero-company-mark" aria-hidden="true">
            N
          </div>
          <div>
            <span>Northstar</span>
            <h2>Frontend Engineer</h2>
          </div>
          <span className="hero-job-status">Applied</span>
        </div>
        <p className="hero-job-location">Remote · Full time</p>
        <div className="hero-job-progress" aria-label="Application stage: Applied">
          <span>Saved</span>
          <span className="hero-progress-active">Applied</span>
          <span>Interview</span>
          <span>Offer</span>
        </div>
        <div className="hero-next-step">
          <CalendarClock size={21} aria-hidden="true" />
          <div>
            <span>Your next step</span>
            <strong>Follow up with the hiring team</strong>
            <p>Thursday, 10:00 AM</p>
          </div>
        </div>
        <div className="hero-job-note">
          <Link2 size={16} aria-hidden="true" />
          <span>Job link, referral, and notes. All right here.</span>
        </div>
      </div>
      <p className="hero-example-caption">Example application. Your search, your next move.</p>
    </figure>
  );
}
