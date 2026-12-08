import { CalendarDays, Link2, UsersRound } from 'lucide-react';

const steps = [
  {
    icon: Link2,
    title: 'Bring in the opportunity',
    description:
      'Save a link from Telegram or the web, add a role yourself, or choose one from the public feed.',
  },
  {
    icon: UsersRound,
    title: 'Decide what is worth pursuing',
    description:
      'Review roles with your pod, then move the promising ones into your own private pipeline.',
  },
  {
    icon: CalendarDays,
    title: 'Keep the next step visible',
    description:
      'Record applications, referrals, notes, and follow-up dates in the same place as the job.',
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="landing-section landing-workflow">
      <div className="landing-container">
        <div className="landing-section-heading">
          <p className="landing-section-intro">A practical way to stay on top of your search</p>
          <h2>From a found link to a clear next move.</h2>
        </div>
        <div className="landing-steps">
          {steps.map(({ icon: Icon, title, description }, index) => (
            <article className="landing-step" key={title}>
              <div className="landing-step-marker">
                <span>{index + 1}</span>
                <Icon size={20} aria-hidden="true" />
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
