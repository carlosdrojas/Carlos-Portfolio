'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { projects, type Project } from '../../data/projects';
import Technologies from './Technologies';
import ProjectLinks from './ProjectLinks';

const categories = {
  all: 'All categories',
  hardware: 'Hardware',
  systems: 'Systems',
  apps: 'Apps',
  ml: 'AI / ML',
  reports: 'Reports',
} as const;

type Category = keyof typeof categories;
const catalog = [...projects].sort(
  (a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.title.localeCompare(b.title),
);
const total = catalog.filter((p) => !p.partOf).length;
const featured = catalog.filter((p) => p.featured).sort((a, b) => a.featured!.order - b.featured!.order);

function Links({ project }: { project: Project }) {
  return (
    <div className="work-links">
      <a className="ink-link" href={`/projects/${project.slug}`}>
        {project.report ? 'Read report' : 'View project'} <span aria-hidden="true">→</span>
      </a>
      <ProjectLinks project={project} compact />
    </div>
  );
}

export default function Work() {
  const heading = useRef<HTMLHeadingElement>(null);
  const [category, setCategory] = useState<Category>('all');
  const [archive, setArchive] = useState(false);
  const [query, setQuery] = useState('');
  const [returnTo, setReturnTo] = useState('');

  useEffect(() => {
    function restore() {
      const legacy = projects.find((p) => location.hash === `#project-${p.id}`);
      if (legacy) {
        location.replace(`/projects/${legacy.slug}`);
        return;
      }
      const params = new URLSearchParams(location.search);
      const group = params.get('category');
      const selected = group && Object.hasOwn(categories, group) ? (group as Category) : 'all';
      const term = params.get('q') ?? '';
      setCategory(selected);
      setQuery(term);
      setArchive(params.get('view') === 'list' || selected !== 'all' || !!term);
      if (location.hash.startsWith('#card-')) setReturnTo(location.hash.slice(1));
    }
    restore();
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('hashchange', restore);
    };
  }, []);

  // The report's return link can target an archive row rendered only after URL restoration.
  useEffect(() => {
    if (!returnTo) return;
    const card = document.getElementById(returnTo);
    if (card instanceof HTMLDetailsElement) card.open = true;
    card?.scrollIntoView({ block: 'center', behavior: 'instant' });
    card?.querySelector<HTMLElement>('summary, h3 a')?.focus({ preventScroll: true });
    setReturnTo('');
  }, [returnTo]);

  function update(list: boolean, group: Category, term: string) {
    if (archive !== list) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ behavior: 'instant' });
    }
    setCategory(group);
    setArchive(list);
    setQuery(term);
    const url = new URL(location.href);
    for (const [key, value] of Object.entries({
      category: group === 'all' ? '' : group,
      view: list ? 'list' : '',
      q: term,
    })) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    url.hash = 'work';
    history.replaceState(null, '', url);
  }

  const term = query.trim().toLowerCase();
  const results = catalog.filter(
    (p) =>
      (!p.partOf || category === 'reports' || term) &&
      (category === 'all' || (category === 'reports' ? p.report : p.categories.includes(category))) &&
      [p.title, p.summary, p.description, ...p.tags].join(' ').toLowerCase().includes(term),
  );

  return (
    <section id="work" aria-labelledby="projects-heading">
      <div id="catalog">
        <div className="catalog-heading">
          <h2 ref={heading} tabIndex={-1} id="projects-heading">
            {archive ? 'All Projects' : 'Featured Projects'}
          </h2>
          <button type="button" className="ink-link" onClick={() => update(!archive, 'all', '')}>
            {archive ? '← Featured projects' : `All ${total} projects →`}
          </button>
        </div>
        {archive ? (
          <>
            <div className="project-toolbar">
              <input
                type="search"
                aria-label="Search by project or technology"
                placeholder="Search by name or technology"
                value={query}
                onChange={(e) => update(true, category, e.target.value)}
              />
              <select
                aria-label="Project category"
                value={category}
                onChange={(e) => update(true, e.target.value as Category, query)}
              >
                {Object.entries(categories).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <span className="sr-only" role="status">
              {results.length} projects
            </span>
            {results.map((p) => (
              <details name="projects" id={`card-${p.slug}`} key={p.id}>
                <summary>
                  {p.title}
                  <small>{p.tags.slice(0, 2).join(' · ')}</small>
                </summary>
                <p>{p.summary}</p>
                <Links project={p} />
              </details>
            ))}
            {!results.length && (
              <p>
                No matches.{' '}
                <button type="button" className="ink-link" onClick={() => update(true, 'all', '')}>
                  Clear filters
                </button>
              </p>
            )}
          </>
        ) : (
          <>
            {featured.map((p) => {
              const image = p.featured?.image ?? p.image;
              return (
                <article id={`card-${p.slug}`} key={p.id} className="featured-work">
                  {image && (
                    <a className="work-photo" href={`/projects/${p.slug}`} aria-label={p.fullTitle ?? p.title}>
                      <Image
                        src={image}
                        fill
                        sizes="(max-width: 650px) 88vw, (max-width: 1260px) 37vw, 470px"
                        alt=""
                      />
                    </a>
                  )}
                  <div>
                    <h3>
                      <a href={`/projects/${p.slug}`}>{p.fullTitle ?? p.title}</a>
                    </h3>
                    <Technologies items={p.tags} />
                    <p>{p.featured?.story}</p>
                    <Links project={p} />
                  </div>
                </article>
              );
            })}
            <button type="button" className="ink-link browse-work" onClick={() => update(true, 'all', '')}>
              Browse all {total} projects →
            </button>
          </>
        )}
      </div>
    </section>
  );
}
