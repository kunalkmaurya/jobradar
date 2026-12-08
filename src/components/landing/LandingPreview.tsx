import Image from 'next/image';
import dashboardTableDark from '../../../docs/screenshots/dashboard-table-sanitized.png';
import dashboardTableLight from '../../../docs/screenshots/dashboard-table-light.png';

export function LandingPreview() {
  return (
    <section className="landing-preview-wrap px-6" aria-label="Job Radar workspace preview">
      <div className="landing-preview mx-auto max-w-6xl">
        <div className="landing-preview-topline">
          <div className="landing-preview-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <span>Your workspace</span>
          <span className="landing-preview-live">
            <i /> A clear view of what is next
          </span>
        </div>
        <div className="landing-preview-image">
          <Image
            src={dashboardTableLight}
            alt="Job Radar dashboard showing saved jobs and application progress"
            priority
            className="w-full h-auto dark:hidden"
            sizes="(max-width: 1200px) 100vw, 1152px"
          />
          <Image
            src={dashboardTableDark}
            alt="Job Radar dashboard showing saved jobs and application progress"
            priority
            className="hidden w-full h-auto dark:block"
            sizes="(max-width: 1200px) 100vw, 1152px"
          />
        </div>
      </div>
      <p className="landing-preview-caption mx-auto max-w-6xl">
        A working view of your search, from saved roles to the next follow-up.
      </p>
    </section>
  );
}
