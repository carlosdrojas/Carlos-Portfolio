import type { ReactNode } from 'react';
import Image from 'next/image';
import { ArrowRight, ArrowDown } from 'lucide-react';

export function Diagram({ caption, nodes }: { caption: string; nodes: string[][] }) {
  return (
    <figure className="diagram">
      <ol>
        {nodes.map(([name, detail, signal], index) => (
          <li key={name}>
            <div>
              <b>{name}</b>
              <span>{detail}</span>
            </div>
            {index < nodes.length - 1 && (
              <span className="wire">
                {signal}
                <ArrowRight aria-hidden="true" />
                <ArrowDown aria-hidden="true" />
              </span>
            )}
          </li>
        ))}
      </ol>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

const VERDICTS: Record<string, string> = { Pass: 'pass', Fail: 'fail', Differs: 'open', Open: 'open', 'Not timed': 'none', 'Not tested': 'none' };

export function Results({
  columns,
  rows,
  caption,
}: {
  columns: string[];
  rows: [string, ...ReactNode[]][];
  caption: string;
}) {
  return (
    <div className="measurements">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((col) => (
              <th scope="col" key={col}>
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([key, ...values]) => (
            <tr key={key}>
              <th scope="row">{key}</th>
              {values.map((v, i) => (
                <td key={i}>{typeof v === 'string' && VERDICTS[v] ? <span className={`verdict ${VERDICTS[v]}`}>{v}</span> : v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Photo({
  src,
  alt,
  caption,
  points = [],
}: {
  src: string;
  alt: string;
  caption: string;
  points?: [number, number, string][];
}) {
  return (
    <figure className="evidence-photo">
      <div>
        <Image src={src} alt={alt} width={1100} height={800} sizes="(max-width: 840px) 90vw, 740px" />
        {points.map(([x, y, label], i) => (
          <span aria-hidden="true" key={label} style={{ left: x + '%', top: y + '%' }}>
            {i + 1}
          </span>
        ))}
      </div>
      <figcaption>{caption}</figcaption>
      {points.length > 0 && (
        <ol>
          {points.map(([, , label]) => (
            <li key={label}>{label}</li>
          ))}
        </ol>
      )}
    </figure>
  );
}

export function Video({
  src,
  caption,
  poster,
  track,
}: {
  src: string;
  caption: string;
  poster?: string;
  track?: string;
}) {
  return (
    <figure>
      <video controls preload="metadata" playsInline poster={poster} src={src} aria-label={caption}>
        {track && <track default src={track} kind="captions" srcLang="en" label="English" />}
      </video>
      <figcaption>
        {caption} <a href={src}>Open video</a>
      </figcaption>
    </figure>
  );
}
