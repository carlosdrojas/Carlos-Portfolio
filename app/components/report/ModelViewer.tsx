'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { Minus, Plus } from 'lucide-react';
import { models } from './models';

const ModelCanvas = dynamic(() => import('./ModelCanvas'), { ssr: false });

export type Camera = 'angle' | 'top' | 'bottom';

class ModelBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const ZOOM = [-3, 5];

// The model loads on its own as it nears the screen. The still picture holds its place until then,
// and stays for print and for browsers that can't draw the model.
export default function ModelViewer({ name }: { name: string }) {
  const model = models[name];
  if (!model) throw new Error(`No 3D model named ${name}`);
  const stage = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [camera, setCamera] = useState<{ view: Camera; n: number }>({ view: 'angle', n: 0 });
  const [zoom, setZoom] = useState(0);
  const [variant, setVariant] = useState(0);
  const [picked, setPicked] = useState<{ ref: string; value?: string } | null>(null);
  useEffect(() => {
    if (!stage.current) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        watcher.disconnect();
      },
      { rootMargin: '600px' },
    );
    watcher.observe(stage.current);
    return () => watcher.disconnect();
  }, []);
  const views: [Camera, string][] = model.board ? [['angle', 'Angle'], ['top', 'Top'], ['bottom', 'Bottom']] : [['angle', 'Angle'], ['top', 'Top']];
  const note = picked && (model.notes?.[picked.ref] ?? picked.value);
  return (
    <figure className="model">
      <div className="model-stage" data-ready={ready} ref={stage}>
        <Image src={`/models/pcb/${name}.webp`} alt={model.alt} width={1480} height={900} sizes="(max-width: 840px) 90vw, 740px" />
        {near && (
          <ModelBoundary>
            <div className="model-canvas">
              <ModelCanvas
                url={`/models/pcb/${name}.glb`}
                camera={camera}
                zoom={zoom}
                picked={picked?.ref ?? null}
                onPick={setPicked}
                onReady={() => setReady(true)}
                hidden={model.variants?.[variant].hidden}
              />
            </div>
          </ModelBoundary>
        )}
        {ready && (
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
      <div className="model-controls" data-ready={ready}>
        <div role="group" aria-label="Camera">
          {views.map(([view, label]) => (
            <button
              key={view}
              type="button"
              aria-pressed={camera.view === view}
              onClick={() => {
                setCamera({ view, n: camera.n + 1 });
                setZoom(0);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Zoom">
          <button type="button" aria-label="Zoom out" disabled={zoom <= ZOOM[0]} onClick={() => setZoom(zoom - 1)}>
            <Minus size={16} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Zoom in" disabled={zoom >= ZOOM[1]} onClick={() => setZoom(zoom + 1)}>
            <Plus size={16} aria-hidden="true" />
          </button>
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
      </div>
      <figcaption>{model.caption}</figcaption>
    </figure>
  );
}
