'use client';

import { useEffect, useState } from 'react';
import { Search, ChevronRight, LayoutGrid, List } from 'lucide-react';
import { LEAD_COUNT, projects, type Project } from '../../data/projects';
import Technologies from './Technologies';
import ProjectLinks from './ProjectLinks';
import { ProjectVisual, hasVisual } from './Writeups';

const categories = {
  all: 'All',
  hardware: 'Hardware',
  systems: 'Systems',
  apps: 'Apps',
  ml: 'AI / ML',
  reports: 'Reports',
} as const;

const previews: Record<number, string> = {
  18: 'Our team of four needed motor drivers for a ping-pong launcher and had no time to order them. I suggested taking apart a hobby drone from Walmart. Its parts drove the flywheels. We placed fourth out of 20 teams.',
  19: 'I pulled the battery controller offline and timed the other board’s response. It entered limp-home mode in 519.6 ms and recovered in just over a second.',
  11: 'When a home battery fails, someone has to decide between a restart and a truck. In 48 hours our team of three built software that decides. On simulated data it matched 40 of 47 faults and never called for replacing good hardware. I built the response engine.',
  12: 'Battery parts can each pass their own tests and still fail together. FleetFlight tries every order of faults and messages, 1.29 million states in 38 seconds, then replays the shortest failure in 3D.',
  16: 'It reads an ESPN league and answers the questions I used to guess at. It picks the best legal lineup, searches every trade up to 2-for-2 and re-runs 5,000 seasons to show what a trade does to your playoff odds. You can try the demo league now.',
  17: 'I built a browser extension and a TypeScript solver to find conflict-free schedules across 11,473 UT course sections.',
};
const catalog = [...projects].sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.title.localeCompare(b.title));
const isLead = (p: Project) => (p.order ?? Infinity) <= LEAD_COUNT;

export default function Work() {
  const [category, setCategory] = useState<keyof typeof categories>('all');
  const [gallery, setGallery] = useState(true);
  const [query, setQuery] = useState('');
  useEffect(() => {
    function restore() {
      const legacy = projects.find((p) => location.hash === `#project-${p.id}`);
      if (legacy) {
        location.replace(`/projects/${legacy.slug}`);
        return;
      }
      const params = new URLSearchParams(location.search);
      const group = params.get('category');
      setCategory(group && Object.hasOwn(categories, group) ? (group as keyof typeof categories) : 'all');
      setGallery(params.get('view') !== 'list');
      setQuery(params.get('q') ?? '');
    }
    restore();
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('hashchange', restore);
    };
  }, []);
  function update(group: keyof typeof categories, cards: boolean, term: string) {
    setCategory(group);
    setGallery(cards);
    setQuery(term);
    const url = new URL(location.href);
    for (const [key, value] of Object.entries({
      category: group === 'all' ? '' : group,
      view: cards ? '' : 'list',
      q: term,
    })) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    url.hash = 'work';
    history.replaceState(null, '', url);
  }
  const searching = query.trim() !== '';
  const results = catalog.filter(
    (p) =>
      (!p.partOf || category === 'reports' || searching) &&
      (category === 'all' || (category === 'reports' ? p.report : p.categories.includes(category))) &&
      [p.title, p.summary, p.description, ...p.tags]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const leads = gallery ? results.filter(isLead) : [];
  const pictures = gallery ? results.filter((p) => !isLead(p) && hasVisual(p)) : [];
  const rows = gallery ? results.filter((p) => !isLead(p) && !hasVisual(p)) : results;

  return (
    <section id="work">
      <div id="catalog">
        <div className="ink-row">
          <h2>Projects</h2>
          <div className="view-options" role="group" aria-label="Project view">
            <button type="button" aria-pressed={gallery} onClick={() => update(category, true, query)}>
              <LayoutGrid size={16} />
              Gallery
            </button>
            <button type="button" aria-pressed={!gallery} onClick={() => update(category, false, query)}>
              <List size={17} />
              List
            </button>
          </div>
          <label className="ink-search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              name="q"
              autoComplete="off"
              spellCheck={false}
              aria-label="Search by project or technology"
              placeholder="Search name or tech…"
              value={query}
              onChange={(e) => update(category, gallery, e.target.value)}
            />
          </label>
        </div>
        <div className="filters">
          {(Object.keys(categories) as (keyof typeof categories)[]).map((key) => (
            <button
              type="button"
              key={key}
              aria-pressed={key === category}
              onClick={() => update(key, gallery, query)}
            >
              {categories[key]}
            </button>
          ))}
          <small aria-live="polite">
            {results.length} {results.length === 1 ? 'project' : 'projects'}
          </small>
        </div>
        {leads.map((p) => (
          <article className="feature-project" key={p.id}>
            <a href={`/projects/${p.slug}`} aria-label={`Read about ${p.title}`}>
              <ProjectVisual project={p} />
            </a>
            <div>
              <Technologies items={p.tags} />
              <h3>{p.title}</h3>
              <p>{previews[p.id] ?? p.summary}</p>
              <div className="card-links">
                <a className="ink-link" href={`/projects/${p.slug}`}>
                  Read the report
                </a>
                <ProjectLinks project={p} />
              </div>
            </div>
          </article>
        ))}
        {pictures.length > 0 && (
          <div className="project-gallery">
            {pictures.map((p) => (
              <article key={p.id}>
                <a href={`/projects/${p.slug}`}>
                  <ProjectVisual project={p} />
                  <h3>
                    {p.title}
                    <ChevronRight size={18} aria-hidden="true" />
                  </h3>
                  <p>{p.summary}</p>
                </a>
                <Technologies items={p.tags} />
                <div className="card-links">
                  {p.report && (
                    <a className="ink-link" href={`/projects/${p.slug}`}>
                      Read the report
                    </a>
                  )}
                  <ProjectLinks project={p} />
                </div>
              </article>
            ))}
          </div>
        )}
        {rows.length > 0 && gallery && leads.length + pictures.length > 0 && (
          <h3 className="more-projects">More projects</h3>
        )}
        {rows.map((p) => (
          <article className="project-row" key={p.id}>
            <a href={`/projects/${p.slug}`}>
              <strong>{p.title}</strong>
            </a>
            <div>
              <p>{p.summary}</p>
              <Technologies items={p.tags} />
              <div className="card-links">
                {p.report && (
                  <a className="ink-link" href={`/projects/${p.slug}`}>
                    Read the report
                  </a>
                )}
                <ProjectLinks project={p} />
              </div>
            </div>
            <ChevronRight size={17} aria-hidden="true" />
          </article>
        ))}
        {!results.length && (
          <p>
            No matching projects.{' '}
            <button
              type="button"
              className="ink-link"
              onClick={() => {
                update('all', gallery, '');
              }}
            >
              Clear filters
            </button>
          </p>
        )}
      </div>
    </section>
  );
}
