'use client';

import { useState } from 'react';

type Series = { name: string; values: number[] };

// Lines that share one time base, with a crosshair and a table of the same numbers.
export function LineChart({ title, series, step, xUnit, yUnit, xTicks, yTicks, target, caption, csv }: {
  title: string;
  series: Series[];
  step: number;
  xUnit: string;
  yUnit: string;
  xTicks: number[];
  yTicks: number[];
  target?: { value: number; label: string };
  caption: string;
  csv?: string;
}) {
  const [cursor, setCursor] = useState<number | null>(null);
  const n = series[0].values.length;
  const X = [50, 714];
  const Y = [16, 252];
  const x = (i: number) => X[0] + ((i * step - xTicks[0]) / (xTicks[xTicks.length - 1] - xTicks[0])) * (X[1] - X[0]);
  const y = (v: number) => Y[1] - ((v - yTicks[0]) / (yTicks[yTicks.length - 1] - yTicks[0])) * (Y[1] - Y[0]);
  const every = Math.ceil(n / 12);
  return (
    <figure className="chart line-chart">
      <div className="chart-head">
        <b>{title}</b>
        <output>{cursor === null ? 'Hover or drag to read values' : `${(cursor * step).toLocaleString('en-US')} ${xUnit}`}</output>
      </div>
      <ul className="chart-legend">
        {series.map((s, i) => (
          <li key={s.name}>
            <i className={`series-${i + 1}`} />
            {s.name}
            {cursor !== null && <b>{s.values[cursor].toFixed(1)}</b>}
          </li>
        ))}
      </ul>
      <div className="chart-scroll">
      <svg
        viewBox="0 0 740 282"
        role="img"
        aria-label={`${title}. The numbers are in the table below the chart.`}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const at = (((e.clientX - r.left) / r.width) * 740 - X[0]) / (X[1] - X[0]);
          setCursor(Math.max(0, Math.min(n - 1, Math.round((at * (xTicks[xTicks.length - 1] - xTicks[0]) + xTicks[0]) / step))));
        }}
        onPointerLeave={() => setCursor(null)}
      >
        {yTicks.map((v) => (
          <g key={v}>
            <path className="grid" d={`M${X[0]} ${y(v)}H${X[1]}`} />
            <text x={X[0] - 9} y={y(v) + 4} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        {xTicks.map((v) => (
          <text key={v} x={X[0] + ((v - xTicks[0]) / (xTicks[xTicks.length - 1] - xTicks[0])) * (X[1] - X[0])} y={Y[1] + 20} textAnchor="middle">
            {v.toLocaleString('en-US')}
          </text>
        ))}
        <text x={X[0] - 9} y={Y[1] + 20} textAnchor="end">
          {xUnit}
        </text>
        {series.map((s, i) => (
          <polyline key={s.name} className={`line series-${i + 1}`} points={s.values.map((v, k) => `${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(' ')} />
        ))}
        {target && (
          <>
            <path className="reference" d={`M${X[0]} ${y(target.value)}H${X[1]}`} />
            <text x={X[1]} y={y(target.value) - 14} textAnchor="end">
              {target.label}
            </text>
          </>
        )}
        {cursor !== null && (
          <>
            <path className="crosshair" d={`M${x(cursor)} ${Y[0]}V${Y[1]}`} />
            {series.map((s, i) => (
              <circle key={s.name} className={`dot series-${i + 1}`} cx={x(cursor)} cy={y(s.values[cursor])} r="5" />
            ))}
          </>
        )}
      </svg>
      </div>
      <figcaption>
        {caption} Values in {yUnit}.{' '}
        {csv && (
          <a href={csv} download>
            Raw CSV
          </a>
        )}
      </figcaption>
      <details className="chart-table">
        <summary>Show as a table</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">{xUnit}</th>
              {series.map((s) => (
                <th scope="col" key={s.name}>
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: Math.ceil(n / every) }, (_, k) => k * every).map((k) => (
              <tr key={k}>
                <th scope="row">{k * step}</th>
                {series.map((s) => (
                  <td key={s.name}>{s.values[k].toFixed(1)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

// Horizontal bars for one measure. Every bar carries its value, so it needs no legend or tooltip.
export function BarChart({ title, rows, unit, max, limit, caption }: {
  title: string;
  rows: [string, number][];
  unit: string;
  max: number;
  limit?: { value: number; label: string };
  caption: string;
}) {
  const X = [168, 664];
  const x = (v: number) => X[0] + (v / max) * (X[1] - X[0]);
  const top = limit ? 30 : 6;
  const H = top + rows.length * 32 + 4;
  return (
    <figure className="chart">
      <div className="chart-head">
        <b>{title}</b>
      </div>
      <div className="chart-scroll">
      <svg viewBox={`0 0 740 ${H}`} role="img" aria-label={`${title}: ${rows.map(([k, v]) => `${k} ${v} ${unit}`).join(', ')}`}>
        <path className="grid" d={`M${X[0]} ${top}V${H - 4}`} />
        {rows.map(([name, v], i) => {
          const y = top + i * 32 + 6;
          const w = Math.max(2, x(v) - X[0]);
          const r = Math.min(4, w);
          return (
            <g key={name}>
              <text x={X[0] - 12} y={y + 15} textAnchor="end">
                {name}
              </text>
              <path className="bar" d={`M${X[0]} ${y}h${w - r}a${r} ${r} 0 0 1 ${r} ${r}v${20 - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${r - w}z`} />
              <text className="bar-value" x={x(v) + 9} y={y + 15}>
                {v.toLocaleString('en-US')} {unit}
              </text>
            </g>
          );
        })}
        {limit && (
          <>
            <path className="reference" d={`M${x(limit.value)} ${top - 4}V${H - 4}`} />
            <text x={x(limit.value)} y="18" textAnchor="middle">
              {limit.label}
            </text>
          </>
        )}
      </svg>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
