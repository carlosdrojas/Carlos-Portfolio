import { CirclePlay, ExternalLink, Github } from 'lucide-react';
import type { Project } from '../../data/projects';

// Places to see the project outside its own page. The portfolio doesn't link to itself.
export default function ProjectLinks({
  project: p,
  compact = false,
}: {
  project: Project;
  compact?: boolean;
}) {
  const links = [
    p.githubUrl && { href: p.githubUrl, text: 'GitHub', Icon: Github },
    p.liveUrl && p.slug !== 'portfolio' && { href: p.liveUrl, text: 'Live site', Icon: ExternalLink },
    p.videoUrl && { href: p.videoUrl, text: 'Video', Icon: CirclePlay },
  ].filter((l) => !!l);
  return (
    <>
      {links.map(({ href, text, Icon }) => (
        <a key={href} className="project-link" href={href} aria-label={`${text} for ${p.title}`}>
          {!compact && <Icon size={16} aria-hidden="true" />}
          {text}
          {compact && <span aria-hidden="true">↗</span>}
        </a>
      ))}
    </>
  );
}
