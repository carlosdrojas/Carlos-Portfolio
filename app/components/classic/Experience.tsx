import Technologies from './Technologies';
import Image from 'next/image';
import { experiences } from '../../data/experience';

const highlights: Record<number, React.ReactNode> = {
  4: (
    <>
      I moved a debate platform with <strong>5,000+ users</strong> to AWS. Monthly hosting dropped from{' '}
      <strong>$340 to $120</strong> and deployments went from 12 minutes to 4.
    </>
  ),
  3: (
    <>
      At Amazon Photos I built a way to turn photos of loved ones into birthday and Valentine’s Day videos. We
      deployed it for internal testing.
    </>
  ),
  2: (
    <>
      I automated parts of incident triage with Python and Bash, helping analysts investigate security events
      across the university network.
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
              <h3>{job.id === 2 ? 'UT Austin' : job.company}</h3>
              <small>{job.duration}</small>
            </div>
            <div className="job-role">
              {job.title}
              {job.id === 2 ? ', Regional Security Operations Center' : job.location && ', ' + job.location}
            </div>
            <p>{highlights[job.id] ?? job.description}</p>
            {job.technologies && <Technologies items={job.technologies} />}
          </div>
        </article>
      ))}
    </section>
  );
}
