'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Component, useState, type ReactNode } from 'react';
import { Box, X } from 'lucide-react';
import { models } from './models';

const ModelCanvas = dynamic(() => import('./ModelCanvas'), {
  ssr: false,
  loading: () => <p className="model-status">Loading the 3D model…</p>,
});

export type Camera = 'angle' | 'top' | 'bottom';

class ModelBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <p className="model-status">This browser couldn’t show the 3D model.</p> : this.props.children;
  }
}

// Shows a still first. The model and three.js only download when someone opens it.
export default function ModelViewer({ name }: { name: string }) {
  const model = models[name];
  if (!model) throw new Error(`No 3D model named ${name}`);
  const [open, setOpen] = useState(false);
  const [camera, setCamera] = useState<{ view: Camera; n: number }>({ view: 'angle', n: 0 });
  const [variant, setVariant] = useState(0);
  const [picked, setPicked] = useState<{ ref: string; value?: string } | null>(null);
  const views: [Camera, string][] = model.board ? [['angle', 'Angle'], ['top', 'Top'], ['bottom', 'Bottom']] : [['angle', 'Angle'], ['top', 'Top']];
  const note = picked && (model.notes?.[picked.ref] ?? picked.value);
  return (
    <figure className="model">
      <div className="model-stage">
        {open ? (
          <ModelBoundary>
            <ModelCanvas url={`/models/pcb/${name}.glb`} camera={camera} picked={picked?.ref ?? null} onPick={setPicked} hidden={model.variants?.[variant].hidden} />
          </ModelBoundary>
        ) : (
          <Image src={`/models/pcb/${name}.webp`} alt={model.alt} width={1480} height={900} sizes="(max-width: 840px) 90vw, 740px" />
        )}
        {!open && (
          <button type="button" className="model-open" onClick={() => setOpen(true)}>
            <Box size={18} aria-hidden="true" />
            Explore in 3D
          </button>
        )}
        {open && (
          <p className="model-pick" aria-live="polite">
            {picked ? (
              <>
                <b>{picked.ref}</b> {note}
              </>
            ) : (
              'Drag to turn. Click a part to see what it is.'
            )}
          </p>
        )}
      </div>
      {open && (
        <div className="model-controls">
          <div role="group" aria-label="Camera">
            {views.map(([view, label]) => (
              <button key={view} type="button" aria-pressed={camera.view === view} onClick={() => setCamera({ view, n: camera.n + 1 })}>
                {label}
              </button>
            ))}
          </div>
          {model.variants && (
            <div role="group" aria-label="Which board">
              {model.variants.map((v, i) => (
                <button
                  key={v.label}
                  type="button"
                  aria-pressed={variant === i}
                  onClick={() => {
                    setVariant(i);
                    setPicked(null);
                  }}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setPicked(null);
            }}
          >
            <X size={16} aria-hidden="true" />
            Close
          </button>
        </div>
      )}
      <figcaption>{model.caption}</figcaption>
    </figure>
  );
}
