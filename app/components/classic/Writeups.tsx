import Image from 'next/image';
import type { Project } from '../../data/projects';

export function hasVisual(project: Project) {
  return !!project.image && !project.image.startsWith('/placeholder');
}

export function ProjectVisual({ project }: { project: Project }) {
  if (!project.image || !hasVisual(project)) return null;
  return (
    <div className={`project-art art-${project.id}`}>
      <Image
        src={project.image}
        width={1000}
        height={750}
        sizes="(max-width: 650px) 88vw, (max-width: 1170px) 43vw, 525px"
        alt={project.title}
      />
    </div>
  );
}
