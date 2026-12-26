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
import ProjectLinks from '../../components/classic/ProjectLinks';
import { ProjectVisual } from '../../components/classic/Writeups';
import { Diagram, Photo, Video, Results } from '../../components/classic/Evidence';
import { PrintReport, ProjectReturn, ScopePlot, ShellButton } from '../../components/classic/ReportTools';
import Graph from '../../components/report/Graph';
import Sequence from '../../components/report/Sequence';
import ModelViewer from '../../components/report/ModelViewer';
import { BarChart, LineChart } from '../../components/report/Charts';
import { Facts, Finding } from '../../components/report/Blocks';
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

// Each line is the average of the two wheels, which is how the metrics were computed.
async function StepResponse() {
  const csv = await readFile(path.join(process.cwd(), 'public/ink/motor/step-response.csv'), 'utf8');
  const rows = csv.trim().split('\n').slice(1).map((row) => row.split(',').map(Number));
  const average = (i: number) => rows.map((r) => (r[i] + r[i + 1]) / 2);
  return (
    <LineChart
      title="Speed after a 50 to 100 RPM step"
      series={[
        { name: 'Slow', values: average(1) },
        { name: 'Tuned', values: average(3) },
        { name: 'Fast', values: average(5) },
      ]}
      step={10}
      xUnit="ms"
      yUnit="RPM"
      xTicks={[0, 500, 1000, 1500, 2000]}
      yTicks={[40, 60, 80, 100, 120]}
      target={{ value: 100, label: 'Target, 100 RPM' }}
      caption="Average of both wheels, sampled every 10 ms."
      csv="/ink/motor/step-response.csv"
    />
  );
}

const REPORT_LABELS: Record<string, string> = {
  fleetbus: 'Hardware test report · November 2026',
  'motor-control': 'Motor test report · November 2026',
  'ping-pong-machine': 'Design and bring-up report · December 2026',
  'acoustic-modem': 'Lab test report · November 2026',
  'alarm-clock': 'Design and test report · September 2026',
  'music-player': 'Lab test report · October 2026',
  'signal-generator': 'PCB design report · October 2026',
  'adc-noise': 'Measurement report · September 2026',
  pathsong: 'Pilot study report · April 2026',
  'ece-319k': 'Lab series report · Spring 2025',
};

function anchor(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export default async function Report(props: Props) {
  const project = await findProject(props);
  const group = projects.find((p) => p.slug === project.partOf);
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
            <ProjectReturn slug={project.slug} />
            <PrintReport />
          </div>
          <header className="report-header">
            <div className="print-credit">Carlos Rojas · carlosrojas.me/projects/{project.slug}</div>
            <h1>{project.title}</h1>
            <div className="report-author">
              Carlos Rojas ·{' '}
              {group && (
                <>
                  Part of <a href={`/projects/${group.slug}`}>{group.title}</a> ·{' '}
                </>
              )}
              {REPORT_LABELS[project.slug] ?? (project.report ? 'Engineering report' : 'Project notes')}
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
              {project.slug === 'motor-control' && (
                <a href="/ink/motor/step-response.csv" download>
                  Test data
                </a>
              )}
              <ProjectLinks project={project} />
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
                  {!source.includes('<Model ') && <ProjectVisual project={project} />}
                </>
              )}
              <Content
                components={{
                  Diagram,
                  Results,
                  Video,
                  Photo,
                  Capture,
                  Graph,
                  Sequence,
                  Model: ModelViewer,
                  BarChart,
                  StepResponse,
                  Facts,
                  Finding,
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
