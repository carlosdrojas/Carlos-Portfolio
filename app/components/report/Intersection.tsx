'use client';

import { useState } from 'react';
import { Results } from '../classic/Evidence';

const phases = [
  ['South green', 1000], ['South yellow', 500], ['All red after south', 750],
  ['Walk', 1000], ['Red LED on', 250], ['Red LED off', 250],
  ['Red LED on', 250], ['Red LED off', 250], ['All red after walk', 750],
  ['West green', 1000], ['West yellow', 500], ['All red after west', 750],
] as const;

// With requests held constant, the only branches are at green, walk and all red.
function nextPhase(phase: number, south: boolean, west: boolean, walk: boolean) {
  switch (phase) {
    case 0: return west || walk ? 1 : 0;
    case 2: return walk ? 3 : west ? 9 : 0;
    case 3: return walk && !south && !west ? 3 : 4;
    case 8: return west ? 9 : south ? 0 : walk ? 3 : 0;
    case 9: return west && !south && !walk ? 9 : 10;
    case 11: return south ? 0 : walk ? 3 : west ? 9 : 0;
    default: return phase + 1;
  }
}

export default function Intersection() {
  const [requests, setRequests] = useState([true, true, true]);
  const seen = new Map<number, number>();
  const rows: [string, string, string][] = [];
  let phase = 0;
  let time = 0;
  while (!seen.has(phase)) {
    seen.set(phase, time);
    const [name, duration] = phases[phase];
    rows.push([(time / 1000).toFixed(2) + ' s', name, duration + ' ms']);
    time += duration;
    phase = nextPhase(phase, requests[0], requests[1], requests[2]);
  }
  const cycleStart = seen.get(phase)!;
  return (
    <fieldset className="intersection">
      <legend>Hold these requests active</legend>
      {['South car', 'West car', 'Pedestrian'].map((label, i) => (
        <label key={label}>
          <input type="checkbox" checked={requests[i]} onChange={() =>
            setRequests(current => current.map((value, j) => i === j ? !value : value))
          } />
          {label}
        </label>
      ))}
      <p aria-live="polite">
        At {(time / 1000).toFixed(2)} s the controller returns to {phases[phase][0].toLowerCase()}.
        The repeating part lasts {((time - cycleStart) / 1000).toFixed(2)} s.
      </p>
      <Results columns={['Start', 'Signal', 'Duration']} rows={rows}
        caption="Calculated from the firmware delays. Both roads stay red throughout the crossing." />
    </fieldset>
  );
}
