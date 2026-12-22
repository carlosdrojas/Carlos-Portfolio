'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sun, Moon } from 'lucide-react';

export default function Nav({ project = false }: { project?: boolean }) {
  const home = project ? '/' : '';
  const [light, setLight] = useState(false);
  useEffect(() => {
    try {
      setLight(localStorage.getItem('ink-theme') === 'light');
    } catch {
      /* use the default in private mode */
    }
  }, []);
  function toggle() {
    setLight(!light);
    try {
      localStorage.setItem('ink-theme', light ? 'dark' : 'light');
    } catch {
      /* storage is optional */
    }
  }
  return (
    <header className="ink-nav">
      <a href={home + '#home'} className="signature" aria-label="Carlos Rojas, home" />
      <a href={home + '#experience'}>Experience</a>
      <a href={home + '#work'}>Projects</a>
      <a href={home + '#about'}>About</a>
      <a className="ink-link" href="/resume.pdf" target="_blank" rel="noopener">
        Résumé
      </a>
      <Link className="bench-link" href="/room" prefetch={false}>
        3D room
      </Link>
      <button
        type="button"
        aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
        className="theme-switch"
        data-light={light}
        onClick={toggle}
      >
        {light ? <Moon size={20} /> : <Sun size={20} />}
      </button>
    </header>
  );
}
