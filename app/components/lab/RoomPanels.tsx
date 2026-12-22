'use client';

import Link from 'next/link';
import { projects } from '../../data/projects';

const link = 'text-sm font-semibold text-[#2F6470] underline underline-offset-4 hover:text-[#1D2127]';
const button =
  'inline-block px-4 py-2.5 font-pixel border-2 border-[#1D2127] bg-[#E8C547] shadow-[3px_3px_0_#1D2127] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#1D2127] transition-transform';

const pingPong = projects.find((p) => p.slug === 'ping-pong-machine');

export function PingPongPanel() {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-[15px] leading-relaxed">
        {pingPong?.description ??
          'A ping-pong ball launcher built by a team of four. Flywheels from a hobby drone, printed brackets, and a custom board.'}
      </p>
      <p className="text-sm text-[#5B6270] leading-relaxed">
        The one on the table is the work in progress. When it’s finished it goes in the middle of the room, and the video of it running will play here.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/projects/ping-pong-machine" className={button}>
          Read the report
        </Link>
        <a href="/reports/ping-pong-machine.pdf" target="_blank" rel="noopener noreferrer" className={`${link} self-center`}>
          Download the PDF
        </a>
      </div>
    </div>
  );
}

const NOW = [
  { label: 'Ping-pong launcher', href: '/projects/ping-pong-machine', note: 'Mechanical build, board bring-up and control firmware.' },
  { label: 'FleetBus bench tests', href: '/projects/fleetbus', note: 'Two boards on a CAN bus, with measured fault behavior.' },
  { label: 'Project writeups', href: '/?category=reports#work', note: 'Test reports with the measurements, schematics and debugging notes.' },
];

export function WhiteboardPanel() {
  return (
    <div className="flex flex-col gap-4">
      {NOW.map((n) => (
        <a key={n.label} href={n.href} className="flex flex-col gap-0.5 px-4 py-3 border-2 border-[#1D2127] bg-white shadow-[3px_3px_0_#1D2127] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#1D2127] transition-transform">
          <span className="font-pixel text-lg">{n.label}</span>
          <span className="text-sm text-[#5B6270]">{n.note}</span>
        </a>
      ))}
    </div>
  );
}
