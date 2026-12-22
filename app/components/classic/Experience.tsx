import Technologies from './Technologies';
import Image from 'next/image';
import { experiences } from '../../data/experience';

const highlights: Record<number, React.ReactNode> = {
  4: (
    <>
      I designed and built the AWS platform for Debatable 2.0, the next version of a live video-debate app. In a
      release drill, I rolled back to the previous version in <strong>201 seconds</strong> with the site still up.
    </>
  ),
  3: (
    <>
      I built a system for Amazon Photos that turns pictures of a customer’s loved ones into birthday and
      Valentine’s Day videos. It reached <strong>production</strong> behind a feature flag, turned on for internal
      test accounts.
    </>
  ),
  2: (
    <>
      I wrote Python and Linux tools for log analysis that cut investigation prep time by <strong>40%</strong>, and
      worked through more than 10 simulated security incidents.
    </>
  ),
  1: (
    <>
      I ran more than 90 training configurations to study when a robot controller should communicate. Our
      Half-Cheetah experiments skipped about 20% of updates while staying within 10% of the baseline reward.
    </>
  ),
};

export default function Experience() {
  return (
    <section id="experience">
      <h2>Experience</h2>
      {experiences.map((job) => (
        <article key={job.id} className="ink-job" id={job.id === 3 ? 'amazon' : undefined}>
          <div className="job-logo" data-company={job.company}>
            {job.logo && <Image src={job.logo} alt="" width={64} height={64} />}
          </div>
          <div>
            <div className="ink-row">
              <h3>{job.company}</h3>
              <small>{job.duration}</small>
            </div>
            <div className="job-role">
              {job.title}
              {job.location && ', ' + job.location}
            </div>
            <p>{highlights[job.id] ?? job.description}</p>
            {job.technologies && <Technologies items={job.technologies} />}
          </div>
        </article>
      ))}
    </section>
  );
}
