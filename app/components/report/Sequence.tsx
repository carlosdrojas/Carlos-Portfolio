import { sequences } from './sequences';

const ROW = 40;

// Who tells whom what, in order, with the time of each step down the left side.
export default function Sequence({ name }: { name: string }) {
  const s = sequences[name];
  if (!s) throw new Error(`No sequence named ${name}`);
  const W = 740;
  const left = 92;
  const gap = (W - left) / s.actors.length;
  const x = (actor: string) => {
    const i = s.actors.findIndex(([id]) => id === actor);
    if (i < 0) throw new Error(`Unknown actor ${actor} in ${name}`);
    return left + gap * (i + 0.5);
  };
  const H = 62 + s.steps.length * ROW + 14;
  return (
    <figure className="graph sequence">
      <div className="graph-scroll" tabIndex={0} role="group" aria-label={`${s.label}. Scrolls sideways on small screens.`}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={s.steps.map((step) => `${step.t ?? ''} ${step.text}`).join('. ')}>
          <defs>
            {['data', 'fault'].map((kind) => (
              <marker key={kind} id={`seq-${name}-${kind}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0L10 5L0 10z" className={`edge-tip ${kind}`} />
              </marker>
            ))}
          </defs>
          {s.actors.map(([id, title]) => (
            <g key={id} className="graph-node logic">
              <path className="lifeline" d={`M${x(id)} 42V${H - 6}`} />
              <rect x={x(id) - Math.min(gap - 16, 190) / 2} y="6" width={Math.min(gap - 16, 190)} height="36" rx="6" />
              <text x={x(id)} y="29" className="node-title">
                {title}
              </text>
            </g>
          ))}
          {s.steps.map((step, i) => {
            const y = 74 + i * ROW;
            const kind = step.kind ?? 'data';
            const time = step.t && (
              <text className="seq-time" x="0" y={y + 4}>
                {step.t}
              </text>
            );
            if (step.to) {
              const a = x(step.from);
              const b = x(step.to);
              const end = step.lost ? a + (b - a) * 0.55 : b;
              return (
                <g key={i}>
                  {time}
                  <path className={`edge ${kind}`} d={`M${a} ${y}H${end}`} markerEnd={step.lost ? undefined : `url(#seq-${name}-${kind})`} />
                  {step.lost && <path className="edge fault" d={`M${end - 6} ${y - 6}l12 12m0 -12l-12 12`} />}
                  <text className="seq-text" x={(a + b) / 2} y={y - 7}>
                    {step.text}
                  </text>
                </g>
              );
            }
            const w = step.text.length * 6.5 + 22;
            const cx = Math.max(left + w / 2, Math.min(W - w / 2 - 2, x(step.from)));
            return (
              <g key={i} className={`seq-note ${kind}`}>
                {time}
                <rect x={cx - w / 2} y={y - 14} width={w} height="26" rx="13" />
                <text x={cx} y={y + 4}>
                  {step.text}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption>
        <b>{s.label}.</b> {s.caption}
      </figcaption>
    </figure>
  );
}
