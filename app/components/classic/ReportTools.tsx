'use client';

import { useEffect, useState } from 'react';
import { Printer, ArrowLeft } from 'lucide-react';
import ShellDemoModal from '../ShellDemoModal';

export function ProjectReturn({ slug }: { slug: string }) {
  const [url, setUrl] = useState('/#work');
  useEffect(() => {
    const from = document.referrer && new URL(document.referrer);
    if (from && from.origin === location.origin && ['/', '/classic'].includes(from.pathname)) {
      setUrl(from.pathname + from.search + `#card-${slug}`);
    }
  }, [slug]);
  return (
    <a href={url}>
      <ArrowLeft size={16} aria-hidden="true" />
      Back to projects
    </a>
  );
}

export function PrintReport() {
  return (
    <button type="button" onClick={() => window.print()}>
      <Printer size={16} aria-hidden="true" />
      Print
    </button>
  );
}

export function ShellButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Try the shell
      </button>
      {open && <ShellDemoModal isOpen onClose={() => setOpen(false)} />}
    </>
  );
}

export function ScopePlot({ samples }: { samples: number[][] }) {
  const [zoom, setZoom] = useState(false);
  const [cursor, setCursor] = useState(0);
  const points = zoom ? samples.slice(0, 501) : samples;
  const active = Math.min(cursor, points.length - 1);
  const x = (i: number) => 48 + (i * 592) / (points.length - 1);
  const y = (v: number) => 164 - v * 38;
  const label = points[active][0].toFixed(2) + ' µs, ' + points[active][1].toFixed(3) + ' V';
  return (
    <figure className="scope">
      <div className="scope-head">
        <b>Battery TX · PA12</b>
        <output>{label}</output>
      </div>
      <svg
        viewBox="0 0 668 207"
        role="img"
        aria-label="Channel 1 of the 25 megasample per second capture. Logic levels switch between approximately zero and 3.3 volts."
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setCursor(
            Math.max(
              0,
              Math.min(
                points.length - 1,
                Math.round(((((e.clientX - r.left) / r.width) * 668 - 48) / 592) * (points.length - 1)),
              ),
            ),
          );
        }}
      >
        {[0, 1, 2, 3].map((v) => (
          <g key={v}>
            <path d={`M48 ${y(v)}H640`} stroke="var(--rule)" />
            <text x="7" y={y(v) + 5}>
              {v} V
            </text>
          </g>
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <text key={i} textAnchor="middle" x={48 + i * 148} y="192">
            {i * (zoom ? 5 : 40)} µs
          </text>
        ))}
        <polyline
          points={points.map(([, v], i) => x(i).toFixed(2) + ',' + y(v).toFixed(2)).join(' ')}
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
        />
        <path d={`M${x(active)} 14V164`} stroke="var(--ink)" strokeDasharray="4 4" />
        <circle cx={x(active)} cy={y(points[active][1])} r="4" fill="var(--ink)" />
      </svg>
      <div className="scope-controls">
        <input
          aria-label="Inspect sample"
          aria-valuetext={label}
          type="range"
          min="0"
          max={points.length - 1}
          value={active}
          onChange={(e) => setCursor(Number(e.target.value))}
        />
        <button
          type="button"
          onClick={() => {
            setCursor(0);
            setZoom(!zoom);
          }}
        >
          {zoom ? 'Full frame' : 'Zoom to 20 µs'}
        </button>
      </div>
      <figcaption>
        CAN bit timing, 25 MS/s. A separate capture from the heartbeat test.{' '}
        <a href="/ink/fleetbus/can-tx.csv" download>
          Raw CSV
        </a>
      </figcaption>
    </figure>
  );
}
