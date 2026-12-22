import { diagrams, type Anchor, type GraphSpec } from './diagrams';

// Draws a hand-placed block diagram as one SVG: groups, then edges, then nodes.
type Point = [number, number];

function anchor(spec: GraphSpec, [id, side, shift = 0]: Anchor): { p: Point; out: Point } {
  const n = spec.nodes.find((node) => node.id === id);
  if (!n) throw new Error(`Diagram edge points at a missing node: ${id}`);
  const h = n.h ?? 56;
  if (side === 'l') return { p: [n.x, n.y + h / 2 + shift], out: [-1, 0] };
  if (side === 'r') return { p: [n.x + n.w, n.y + h / 2 + shift], out: [1, 0] };
  if (side === 't') return { p: [n.x + n.w / 2 + shift, n.y], out: [0, -1] };
  return { p: [n.x + n.w / 2 + shift, n.y + h], out: [0, 1] };
}

// Right-angle route. `bend` moves the middle leg, or how far a same-side loop reaches out.
function route(a: { p: Point; out: Point }, b: { p: Point; out: Point }, bend?: number): Point[] {
  const [ax, ay] = a.p;
  const [bx, by] = b.p;
  const aH = a.out[0] !== 0;
  const bH = b.out[0] !== 0;
  if (aH && bH) {
    const x = a.out[0] === b.out[0] ? (a.out[0] > 0 ? Math.max(ax, bx) : Math.min(ax, bx)) + a.out[0] * (bend ?? 24) : (ax + bx) / 2 + (bend ?? 0);
    return ay === by ? [a.p, b.p] : [a.p, [x, ay], [x, by], b.p];
  }
  if (!aH && !bH) {
    const y = a.out[1] === b.out[1] ? (a.out[1] > 0 ? Math.max(ay, by) : Math.min(ay, by)) + a.out[1] * (bend ?? 24) : (ay + by) / 2 + (bend ?? 0);
    return ax === bx ? [a.p, b.p] : [a.p, [ax, y], [bx, y], b.p];
  }
  return aH ? [a.p, [bx, ay], b.p] : [a.p, [ax, by], b.p];
}

export default function Graph({ name }: { name: string }) {
  const spec = diagrams[name];
  if (!spec) throw new Error(`No diagram named ${name}`);
  const arrow = `arrow-${name}`;
  return (
    <figure className="graph">
      <div className="graph-scroll" tabIndex={0} role="group" aria-label={`${spec.label}. Scrolls sideways on small screens.`}>
        <svg viewBox={`-3 -3 ${(spec.w ?? 740) + 6} ${spec.h + 6}`} role="img" aria-label={spec.alt}>
          <defs>
            {['data', 'power', 'fault'].map((kind) => (
              <marker key={kind} id={`${arrow}-${kind}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0L10 5L0 10z" className={`edge-tip ${kind}`} />
              </marker>
            ))}
          </defs>
          {spec.groups?.map((g) => (
            <g key={g.title} className="graph-group">
              <rect x={g.x} y={g.y} width={g.w} height={g.h} rx="10" />
              <text x={g.x + 14} y={g.y + 22}>
                {g.title}
              </text>
            </g>
          ))}
          {spec.edges.map((e, i) => {
            const points = route(anchor(spec, e.from), anchor(spec, e.to), e.bend);
            const kind = e.kind ?? 'data';
            return (
              <path
                key={i}
                className={`edge ${kind}`}
                d={'M' + points.map((p) => p.join(' ')).join('L')}
                markerEnd={`url(#${arrow}-${kind})`}
                markerStart={e.both ? `url(#${arrow}-${kind})` : undefined}
              />
            );
          })}
          {spec.nodes.map((n) => {
            const h = n.h ?? 56;
            const lines = n.lines ?? [];
            const top = n.y + h / 2 - (lines.length * 15) / 2 + 5;
            return (
              <g key={n.id} className={`graph-node ${n.kind ?? 'logic'}`}>
                <rect x={n.x} y={n.y} width={n.w} height={h} rx={n.kind === 'state' ? h / 2 : 6} />
                <text x={n.x + n.w / 2} y={top} className="node-title">
                  {n.title}
                </text>
                {lines.map((line, i) => (
                  <text key={line} x={n.x + n.w / 2} y={top + 16 + i * 15}>
                    {line}
                  </text>
                ))}
              </g>
            );
          })}
          {spec.edges.map((e, i) => {
            if (!e.label) return null;
            const points = route(anchor(spec, e.from), anchor(spec, e.to), e.bend);
            // Label the longest leg unless a position is given.
            let best = 0;
            for (let k = 1; k < points.length - 1; k++) {
              const len = (j: number) => Math.abs(points[j + 1][0] - points[j][0]) + Math.abs(points[j + 1][1] - points[j][1]);
              if (len(k) > len(best)) best = k;
            }
            const [x, y] = e.at ?? [(points[best][0] + points[best + 1][0]) / 2, (points[best][1] + points[best + 1][1]) / 2];
            const lines = e.label.split('\n');
            const w = Math.max(...lines.map((l) => l.length)) * 6.6 + 14;
            const lh = 14;
            return (
              <g key={i} className={`edge-label ${e.kind ?? 'data'}`}>
                <rect x={x - w / 2} y={y - (lines.length * lh) / 2 - 2} width={w} height={lines.length * lh + 4} rx="3" />
                {lines.map((line, j) => (
                  <text key={line} x={x} y={y - ((lines.length - 1) * lh) / 2 + j * lh + 4}>
                    {line}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption>
        <b>{spec.label}.</b> {spec.caption}
      </figcaption>
    </figure>
  );
}
