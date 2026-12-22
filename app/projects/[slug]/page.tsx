import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { evaluate } from '@mdx-js/mdx';
import * as runtime from 'react/jsx-runtime';
import { notFound } from 'next/navigation';
import { Download } from 'lucide-react';
import { projects } from '../../data/projects';
import Nav from '../../components/classic/Nav';
import Contact from '../../components/classic/Contact';
import Technologies from '../../components/classic/Technologies';
import { ProjectVisual } from '../../components/classic/Writeups';
import { Diagram, Photo, Video, Results } from '../../components/classic/Evidence';
import { PrintReport, ProjectReturn, ScopePlot, ShellButton } from '../../components/classic/ReportTools';
import '../../classic/ink.css';
import './report.css';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

async function findProject({ params }: Props) {
  const { slug } = await params;
  return projects.find((p) => p.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const p = await findProject(props);
  return {
    title: p.title + ' | Carlos Rojas',
    description: p.summary,
    alternates: { canonical: 'https://carlosrojas.me/projects/' + p.slug },
  };
}

async function Capture() {
  const csv = await readFile(path.join(process.cwd(), 'public/ink/fleetbus/can-tx.csv'), 'utf8');
  const samples = csv
    .trim()
    .split('\n')
    .slice(1)
    .map((row) => row.split(',').slice(0, 2).map(Number))
    .filter(([t]) => t >= 0 && t <= 160);
  return <ScopePlot samples={samples} />;
}

function anchor(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export default async function Report(props: Props) {
  const project = await findProject(props);
  // Only reviewed, local MDX files from the static project catalog are executable.
  const source = await readFile(path.join(process.cwd(), 'content/projects', project.slug + '.mdx'), 'utf8');
  const sections = Array.from(source.matchAll(/^## (.+)$/gm), (m) => m[1]);
  const { default: Content } = await evaluate(source, runtime);
  return (
    <div className="classic" id="home">
      <div className="ink-page">
        <a href="#report" className="skip-link">
          Skip to writeup
        </a>
        <Nav project />
        <main className="report" id="report">
          <div className="report-links">
            <ProjectReturn />
            <PrintReport />
          </div>
          <header className="report-header">
            <div className="print-credit">Carlos Rojas · carlosrojas.me/projects/{project.slug}</div>
            <h1>{project.title}</h1>
            <div className="report-author">
              Carlos Rojas ·{' '}
              {project.slug === 'fleetbus'
                ? 'Hardware test report · November 2026'
                : project.slug === 'ping-pong-machine'
                  ? 'Team build & validation · December 2026'
                  : project.report
                    ? 'Engineering writeup'
                    : 'Project notes'}
            </div>
            <p>{project.summary}</p>
            <Technologies items={project.tags} />
            <div className="resources">
              {project.report && (
                <a className="download" href={`/reports/${project.slug}.pdf`} download>
                  <Download size={17} aria-hidden="true" />
                  Download PDF
                </a>
              )}
              {project.slug === 'fleetbus' && (
                <>
                  <a href="/ink/fleetbus/bench.pdf">Schematic</a>
                  <a href="#bench-files">Test data</a>
                </>
              )}
              {project.liveUrl && <a href={project.liveUrl}>Live site</a>}
              {project.githubUrl && <a href={project.githubUrl}>GitHub</a>}
              {project.videoUrl && <a href={project.videoUrl}>Video</a>}
              {project.hasDemo && <ShellButton />}
            </div>
          </header>
          <div className="report-layout">
            <aside>
              {sections.length > 1 && (
                <nav aria-label="On this page">
                  <strong>On this page</strong>
                  {sections.map((t) => (
                    <a key={t} href={'#' + anchor(t)}>
                      {t}
                    </a>
                  ))}
                </nav>
              )}
            </aside>
            <article className="report-body">
              {!project.report && (
                <>
                  <p>{project.description}</p>
                  <ProjectVisual project={project} />
                </>
              )}
              <Content
                components={{
                  Diagram,
                  Results,
                  Video,
                  Photo,
                  Capture,
                  h2: ({ children }) => <h2 id={anchor(String(children))}>{children}</h2>,
                }}
              />
              {project.note && <p className="project-note">{project.note}</p>}
            </article>
          </div>
        </main>
        <Contact />
      </div>
    </div>
  );
}
