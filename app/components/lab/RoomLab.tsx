'use client';

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { RotateCcw, RotateCw } from 'lucide-react';
import { ROOM_SPOTS, ROOM_SPOT_ORDER, type RoomSpotId } from './roomSpots';
import { AboutMePanel, ContactPanel, ExperiencePanel, GamePanel, ProjectsPanel, ShellPanel } from './Panels';
import { PingPongPanel, WhiteboardPanel } from './RoomPanels';
import type { RoomView } from './RoomScene';
import type { Look } from './toon';

// Starting angle around the room. Dragging or the turn buttons change it.
const HOME_YAW = -0.5;

const RoomScene = dynamic(() => import('./RoomScene'), {
  ssr: false,
  loading: () => <p className="absolute inset-0 flex items-center justify-center font-pixel text-[#E8E4DA]">Setting up the room…</p>,
});

const card = 'bg-[#F7F5F0] text-[#1D2127] border-2 border-[#1D2127] shadow-[4px_4px_0_#1D2127]';

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function RoomLab() {
  const [sceneFailed, setSceneFailed] = useState(false);
  const [active, setActive] = useState<RoomSpotId | null>(null);
  const [hovered, setHovered] = useState<RoomSpotId | null>(null);
  const [view, setView] = useState<RoomView>('room');
  const [look, setLook] = useState<Look>('pixel');
  const [visited, setVisited] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [pointerOnScene, setPointerOnScene] = useState(false);
  const [touch, setTouch] = useState(false);
  const yaw = useRef(HOME_YAW);
  const dragging = useRef(false);
  const tipRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mq.matches);
    setTouch(window.matchMedia('(pointer: coarse)').matches);
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const select = useCallback((id: RoomSpotId | null) => {
    setActive((prev) => {
      if (id && !prev) returnFocus.current = document.activeElement as HTMLElement | null;
      return id;
    });
    if (id) {
      setVisited(true);
      setHovered(null);
      document.body.style.cursor = '';
    }
  }, []);

  // Deep link to an object, e.g. /room?spot=pingpong
  useEffect(() => {
    const id = new URLSearchParams(location.search).get('spot');
    if (id && (ROOM_SPOT_ORDER as string[]).includes(id)) select(id as RoomSpotId);
  }, [select]);

  const close = useCallback(() => {
    setActive(null);
    returnFocus.current?.focus?.({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  useEffect(() => {
    if (active && active !== 'laptop') {
      const t = setTimeout(() => backRef.current?.focus({ preventScroll: true }), reduceMotion ? 0 : 400);
      return () => clearTimeout(t);
    }
  }, [active, reduceMotion]);

  const onPointerMove = (e: React.PointerEvent) => {
    if (tipRef.current) tipRef.current.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 16}px)`;
    if (!pointerOnScene && e.pointerType === 'mouse') setPointerOnScene(true);
  };

  const canTurn = view === 'room' && !active && !sceneFailed;

  // Drag anywhere on the scene to turn the room.
  const startDrag = (e: React.PointerEvent) => {
    if (!canTurn || dragging.current || e.button !== 0) return;
    dragging.current = true;
    const id = e.pointerId;
    let x = e.clientX;
    const move = (m: PointerEvent) => {
      if (m.pointerId !== id) return;
      yaw.current -= (m.clientX - x) * 0.006;
      x = m.clientX;
    };
    const end = (u: PointerEvent) => {
      if (u.pointerId !== id) return;
      dragging.current = false;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  const showTip = hovered && !active && pointerOnScene;
  const spot = active ? ROOM_SPOTS[active] : null;
  const where = view === 'bench' ? 'bench' : 'room';

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#2A2E35] font-sans" onPointerMove={onPointerMove} onPointerLeave={() => setPointerOnScene(false)}>
      <div className={`absolute inset-0 touch-none ${canTurn ? 'cursor-grab active:cursor-grabbing' : ''}`} aria-hidden="true" onPointerDown={startDrag}>
        <SceneBoundary onError={() => setSceneFailed(true)}>
          <RoomScene
            active={active}
            hovered={hovered}
            view={view}
            yaw={yaw}
            look={look}
            onHover={setHovered}
            onSelect={select}
            reduceMotion={reduceMotion}
          />
        </SceneBoundary>
      </div>

      {sceneFailed && !active && (
        <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-[#E8E4DA]">
          This browser can’t show the 3D room. Use the buttons below to open each part.
        </p>
      )}

      <header className={`${card} absolute left-4 top-[calc(16px+env(safe-area-inset-top,0px))] max-w-[calc(100%-32px)] px-4 py-3 ${active ? 'max-sm:hidden' : ''}`}>
        <h1 className="font-pixel text-xl sm:text-2xl leading-none">Carlos Rojas</h1>
        <p className="mt-1.5 text-xs sm:text-sm text-[#5B6270]">ECE at UT Austin. Previously Amazon and Debatable.</p>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs sm:text-sm font-semibold text-[#2F6470]">
          <Link href="/" className="underline underline-offset-4">
            View the classic site
          </Link>
        </div>
        <p className="mt-1.5 text-xs text-[#5B6270]">I’m still building this room.</p>
      </header>

      {!visited && !sceneFailed && (
        <p className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[calc(96px+env(safe-area-inset-bottom,0px))] whitespace-nowrap bg-[#151A21]/80 px-3 py-1.5 font-pixel text-sm text-[#F2EFE8]">
          {touch ? 'Tap' : 'Click'} anything{view === 'room' ? ', drag to turn' : ' on the bench'}
        </p>
      )}

      {!active && !sceneFailed && (
        <div className="absolute right-4 flex gap-2 max-sm:bottom-[calc(140px+env(safe-area-inset-bottom,0px))] sm:top-[calc(16px+env(safe-area-inset-top,0px))]">
          <button type="button" onClick={() => setLook(look === 'pixel' ? 'soft' : 'pixel')} className={`${card} px-4 py-2.5 font-pixel text-sm hover:bg-[#EDE9E0] max-sm:hidden`}>
            {look === 'pixel' ? 'Try soft 3D' : 'Try pixel'}
          </button>
          {canTurn && (
            <>
              <button type="button" aria-label="Turn the room left" onClick={() => (yaw.current -= Math.PI / 4)} className={`${card} p-3 hover:bg-[#EDE9E0]`}>
                <RotateCw size={18} aria-hidden="true" />
              </button>
              <button type="button" aria-label="Turn the room right" onClick={() => (yaw.current += Math.PI / 4)} className={`${card} p-3 hover:bg-[#EDE9E0]`}>
                <RotateCcw size={18} aria-hidden="true" />
              </button>
            </>
          )}
          <button type="button" onClick={() => setView(view === 'bench' ? 'room' : 'bench')} className={`${card} px-4 py-2.5 font-pixel text-sm hover:bg-[#EDE9E0]`}>
            {view === 'bench' ? 'Zoom out to the room' : 'Zoom in to the bench'}
          </button>
        </div>
      )}

      <div
        ref={tipRef}
        className={`pointer-events-none fixed left-0 top-0 bg-[#1D2127] px-3 py-2 text-[#F7F5F0] border-2 border-[#F7F5F0] ${showTip ? '' : 'hidden'}`}
      >
        {hovered && (
          <>
            <b className="block font-pixel text-sm">{ROOM_SPOTS[hovered].name}</b>
            <span className="text-xs">{ROOM_SPOTS[hovered].role}</span>
          </>
        )}
      </div>

      <nav
        aria-label="Things in the room"
        className={`${card} absolute bottom-[calc(16px+env(safe-area-inset-bottom,0px))] left-4 right-4 sm:right-auto flex flex-col ${active ? 'max-sm:hidden' : 'sm:left-1/2 sm:-translate-x-1/2'}`}
      >
        <div className="flex gap-1 p-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {ROOM_SPOT_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => select(id)}
              onMouseEnter={() => setHovered(id)}
              onMouseLeave={() => setHovered(null)}
              aria-current={active === id}
              className={`flex flex-col items-start gap-0.5 whitespace-nowrap px-2.5 sm:px-3 py-2 text-left ${active === id ? 'bg-[#1D2127] text-[#F7F5F0]' : 'hover:bg-[#EDE9E0]'}`}
            >
              <b className="font-pixel text-sm">{ROOM_SPOTS[id].name}</b>
              <span className={`text-xs ${active === id ? 'text-[#C9CED6]' : 'text-[#5B6270]'}`}>{ROOM_SPOTS[id].role}</span>
            </button>
          ))}
        </div>
      </nav>

      <aside
        role="dialog"
        aria-modal="false"
        aria-labelledby="room-panel-title"
        aria-hidden={!active}
        className={`${card} absolute flex flex-col overflow-hidden transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none
          left-4 right-4 bottom-[calc(16px+env(safe-area-inset-bottom,0px))] h-[64%]
          sm:left-auto sm:right-4 sm:top-[calc(16px+env(safe-area-inset-top,0px))] sm:h-auto sm:w-[min(480px,calc(100%-32px))]
          ${active ? 'translate-y-0 sm:translate-x-0' : 'translate-y-[calc(100%+40px)] sm:translate-y-0 sm:translate-x-[calc(100%+40px)] invisible'}`}
      >
        <div className="flex items-start justify-between gap-4 bg-[#2F6470] px-4 py-3 text-[#F7F5F0]">
          <div>
            <h2 id="room-panel-title" className="font-pixel text-2xl leading-tight">{spot?.title}</h2>
            <p className="mt-1 text-sm text-[#D9E6E8]">{spot?.sub}</p>
          </div>
          <button
            ref={backRef}
            type="button"
            onClick={close}
            className="shrink-0 border-2 border-[#F7F5F0] px-3 py-1.5 font-pixel text-sm hover:bg-[#F7F5F0] hover:text-[#2F6470]"
          >
            Back to the {where}
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {active === 'pegboard' && <ProjectsPanel onOpen={select} />}
          {active === 'laptop' && <ShellPanel />}
          {active === 'scope' && <ExperiencePanel />}
          {active === 'launchpad' && <GamePanel />}
          {active === 'phone' && <AboutMePanel onOpen={select} />}
          {active === 'clipboard' && <ContactPanel />}
          {active === 'pingpong' && <PingPongPanel />}
          {active === 'whiteboard' && <WhiteboardPanel />}
        </div>
      </aside>
    </div>
  );
}
