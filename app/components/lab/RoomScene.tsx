'use client';

import { Suspense, useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Box, Cyl, HotContext, LookContext, type Look, Toon, ToonModel, Wire } from './toon';
import { Breadboard, Clipboard, LaunchPad, Laptop, MonsterCan, Oscilloscope, Pegboard, Phone, ProbeLead } from './Models';
import { PixelPass } from './BenchScene';
import { DARK, PingPongRig, Poster, Print, STEEL, Whiteboard, WOOD, type Vec3 } from './RoomProps';
import { ROOM_SPOT_ORDER, ROOM_VIEWS, type RoomSpotId } from './roomSpots';

type GroupRefs = Record<RoomSpotId, RefObject<THREE.Group | null>>;

export type RoomView = 'room' | 'bench';

interface RoomSceneProps {
  active: RoomSpotId | null;
  hovered: RoomSpotId | null;
  view: RoomView;
  look: Look;
  // Camera angle around the room in radians. 0 looks at the kitchen wall.
  yaw: RefObject<number>;
  onHover: (id: RoomSpotId | null) => void;
  onSelect: (id: RoomSpotId | null) => void;
  reduceMotion: boolean;
}

// The studio in meters, from the floorplan. Kitchen wall z = -2.1, desk wall z = 2.4,
// window wall x = -3.5, front door x = 3.5. The bathroom block fills the +x +z corner.
const H = 2.7;
const TABLE = { x: -1.85, z: -0.95, w: 2.35, d: 0.86, top: 0.76 };
// The bench objects were modeled for a 7-unit-wide bench. This shrinks them onto the table.
const BENCH_SCALE = 0.27;
const BENCH_X = -2.28;

const WALL = '#E9E2D3';
const TRIM = '#F3EEE2';

export default function RoomScene({ active, hovered, view, look, yaw, onHover, onSelect, reduceMotion }: RoomSceneProps) {
  const refs = useRef(Object.fromEntries(ROOM_SPOT_ORDER.map((id) => [id, { current: null }]))).current as GroupRefs;

  const spot = (id: RoomSpotId, position: Vec3, rotationY: number, children: ReactNode) => (
    <Spot id={id} groupRef={refs[id]} position={position} rotationY={rotationY} hot={hovered === id && active !== id} onHover={onHover} onSelect={onSelect}>
      {children}
    </Spot>
  );

  return (
    <Canvas
      shadows="soft"
      dpr={[1, 2]}
      gl={{ antialias: false }}
      camera={{ fov: 38, near: 0.05, far: 80, position: [-5, 6, 8] }}
      onPointerMissed={() => onSelect(null)}
      fallback={<p className="p-8 text-center text-[#E8E4DA]">This browser can’t show the 3D room. Use the buttons below to open each part.</p>}
    >
      <color attach="background" args={['#2A2E35']} />
      <hemisphereLight args={['#E4ECF7', '#5E4E3C', 1.2]} />
      <KeyLight />
      <pointLight position={[-0.6, 1.5, 2.0]} intensity={2.5} distance={2.6} color="#FFC98A" />
      <LookContext.Provider value={look}>
      <Suspense fallback={null}>
        <Floor />
        <KitchenWall />
        <WindowWall />
        <DeskWall />
        <EntryWalls />
        <Wall position={[-0.3, 0.175]} angle={-Math.PI / 2} length={1.25}>
          <Print size={[0.36, 0.56]} px={170} draw={drawRoster} position={[-0.42, 2.1, 0.01]} rotation={[0, 0, 0.02]} />
          <Cap color="#D94A3D" position={[-0.12, 2.3, 0.02]} />
          <Cap color="#6E7A4A" position={[0.16, 2.3, 0.02]} />
          <Cap color="#23262D" position={[0.44, 2.3, 0.02]} />
          <CowboyHat position={[0.3, 1.82, 0.02]} />
          {spot('whiteboard', [0.12, 1.2, 0.04], 0, <Whiteboard />)}
        </Wall>

        <Kitchen />
        <TvDesk />
        <DeskNook />
        <Bed />
        <Couch />
        <SideTable />
        <EntryFloor />
        <Bathroom />
        <Table />

        {/* the bench, shrunk onto the table */}
        <group position={[BENCH_X, TABLE.top - BENCH_SCALE * 1.005, TABLE.z]} scale={BENCH_SCALE}>
          {spot('laptop', [-1.75, 1.012, 0.35], 0.38, <Laptop />)}
          {spot('phone', [-0.85, 1.012, 1.12], 0.35, <Phone />)}
          {spot('scope', [1.75, 1.012, -0.72], -0.38, <Oscilloscope />)}
          {spot('launchpad', [0.5, 1.012, 0.62], -0.18, <LaunchPad playing={active === 'launchpad'} />)}
          {spot('clipboard', [2.1, 1.012, 0.78], -0.42, <Clipboard />)}
          <group position={[-0.05, 1.012, -0.42]}>
            <Breadboard worldScale={BENCH_SCALE} />
          </group>
          <ProbeLead />
          <ToonModel url="/models/multimeter.glb" size={0.38} position={[-0.25, 1.012, 1.35]} rotation={[0, -Math.PI / 2 - 0.25, 0]} />
          <Wire points={PROBE_RED} color="#D94A3D" radius={0.009} />
          <Wire points={PROBE_BLACK} color="#1F2226" radius={0.009} />
          <MonsterCan position={[1.2, 1.012, 0.5]} rotation={[0, -0.6, 0]} />
          {([-2.25, 2.25] as const).map((x) => (
            <Box key={x} args={[0.1, 1.1, 0.1]} color="#59606A" position={[x, 1.55, -1.5]} />
          ))}
          {spot('pegboard', [0, 2.05, -1.42], 0, <Pegboard />)}
        </group>
        {spot('pingpong', [-1.14, TABLE.top, TABLE.z + 0.08], -0.12, <PingPongRig />)}
      </Suspense>
      </LookContext.Provider>
      <CameraRig active={active} refs={refs} view={view} yaw={yaw} reduceMotion={reduceMotion} />
      {look === 'soft' ? <SoftPass /> : <PixelPass />}
      <IntroSweep onHover={onHover} skip={reduceMotion} />
    </Canvas>
  );
}

const PROBE_RED: Vec3[] = [[-0.18, 1.06, 1.22], [-0.02, 1.05, 1.08], [0.14, 1.14, 1.0], [0.22, 1.26, 0.925]];
const PROBE_BLACK: Vec3[] = [[-0.12, 1.06, 1.26], [0.06, 1.05, 1.14], [0.2, 1.14, 1.03], [0.245, 1.26, 0.92]];

// Raycasts still hit things on a wall that is hidden, so ignore those.
function isShown(object: THREE.Object3D | null) {
  for (let o = object; o; o = o.parent) if (!o.visible) return false;
  return true;
}

function Spot({ id, groupRef, position, rotationY, hot, onHover, onSelect, children }: {
  id: RoomSpotId;
  groupRef: RefObject<THREE.Group | null>;
  position: Vec3;
  rotationY: number;
  hot: boolean;
  onHover: (id: RoomSpotId | null) => void;
  onSelect: (id: RoomSpotId | null) => void;
  children: ReactNode;
}) {
  const over = (e: ThreeEvent<PointerEvent>) => {
    if (!isShown(groupRef.current)) return;
    e.stopPropagation();
    onHover(id);
    document.body.style.cursor = 'pointer';
  };
  const out = () => {
    onHover(null);
    document.body.style.cursor = '';
  };
  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, rotationY, 0]}
      onPointerOver={over}
      onPointerOut={out}
      onClick={(e) => {
        // `delta` is how far the pointer travelled: a drag turns the room, it doesn't open things.
        if (e.delta > 6 || !isShown(groupRef.current)) return;
        e.stopPropagation();
        onSelect(id);
      }}
    >
      <HotContext.Provider value={hot}>{children}</HotContext.Provider>
    </group>
  );
}

function IntroSweep({ onHover, skip }: { onHover: (id: RoomSpotId | null) => void; skip: boolean }) {
  useEffect(() => {
    if (skip) return;
    const timers = ROOM_SPOT_ORDER.map((id, i) => setTimeout(() => onHover(id), 900 + i * 380));
    timers.push(setTimeout(() => onHover(null), 900 + ROOM_SPOT_ORDER.length * 380));
    return () => timers.forEach(clearTimeout);
  }, [onHover, skip]);
  return null;
}

/* ---------- camera and light ---------- */

const PORTRAIT_FOV = 50;
const DESKTOP_FOV = 38;

// Backs the camera off along `dir` until `width` meters fit across the screen.
function frame(look: THREE.Vector3, dir: THREE.Vector3, width: number, minDist: number, aspect: number) {
  const fov = aspect < 0.8 ? PORTRAIT_FOV : DESKTOP_FOV;
  const dist = Math.max(minDist, width / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * aspect));
  return { pos: look.clone().addScaledVector(dir, dist), look };
}

function homeView(aspect: number, view: RoomView, yaw: number) {
  if (view === 'bench') {
    return frame(new THREE.Vector3(TABLE.x - 0.05, 0.95, TABLE.z), new THREE.Vector3(0, 0.75, 2.25).normalize(), 2.6, 2.5, aspect);
  }
  const dir = new THREE.Vector3(Math.sin(yaw), 0.8, Math.cos(yaw)).normalize();
  // Portrait screens frame the lived-in half of the studio. The whole floorplan would be tiny.
  if (aspect < 0.8) return frame(new THREE.Vector3(-1.75, 0.75, 0), dir, 4.7, 7, aspect);
  return frame(new THREE.Vector3(-0.25, 0.3, 0.3), dir, 9.6, 10.8, aspect);
}

function CameraRig({ active, refs, view, yaw, reduceMotion }: { active: RoomSpotId | null; refs: GroupRefs; view: RoomView; yaw: RefObject<number>; reduceMotion: boolean }) {
  const { camera, size, pointer } = useThree();
  const pos = useRef<THREE.Vector3 | null>(null);
  const look = useRef(new THREE.Vector3());
  const offset = useRef({ x: 0, y: 0 });
  const easedYaw = useRef(yaw.current);
  const target = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3() }), []);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = size.width / size.height < 0.8 ? PORTRAIT_FOV : DESKTOP_FOV;
    cam.updateProjectionMatrix();
  }, [camera, size]);

  useFrame((_, dt) => {
    const aspect = size.width / size.height;
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 3);
    // Ease the angle, not just the position, so a turn swings around the room instead of cutting through it.
    easedYaw.current += (yaw.current - easedYaw.current) * (reduceMotion ? 1 : 1 - Math.exp(-dt * 9));
    const group = active ? refs[active].current : null;
    if (active && group) {
      const v = ROOM_VIEWS[active];
      group.updateWorldMatrix(true, false);
      target.pos.set(...v.pos);
      target.look.set(...v.look);
      group.localToWorld(target.pos);
      group.localToWorld(target.look);
      if (aspect < 0.8) target.pos.sub(target.look).multiplyScalar(1.9).add(target.look);
    } else {
      const home = homeView(aspect, view, easedYaw.current);
      target.pos.copy(home.pos);
      target.look.copy(home.look);
    }
    if (!pos.current) {
      pos.current = target.pos.clone();
      look.current.copy(target.look);
    }
    pos.current.lerp(target.pos, k);
    look.current.lerp(target.look, k);

    camera.position.copy(pos.current);
    if (!active && !reduceMotion) {
      const s = view === 'bench' ? 0.12 : 0.3;
      camera.position.x += pointer.x * s;
      camera.position.y += pointer.y * s * 0.5;
    }
    camera.lookAt(look.current);

    const mobile = size.width <= 720;
    const tx = active && !mobile ? Math.min(480, size.width - 32) / 2 + 8 : 0;
    const ty = active && mobile ? size.height * 0.3 : 0;
    offset.current.x += (tx - offset.current.x) * k;
    offset.current.y += (ty - offset.current.y) * k;
    const cam = camera as THREE.PerspectiveCamera;
    if (Math.abs(offset.current.x) > 0.5 || Math.abs(offset.current.y) > 0.5) {
      cam.setViewOffset(size.width, size.height, offset.current.x, offset.current.y, size.width, size.height);
    } else if (cam.view) {
      cam.clearViewOffset();
    }
  });

  return null;
}

// Smooth edges plus soft contact shadows where things touch.
function SoftPass() {
  const { gl, scene, camera, size, viewport } = useThree();
  const { composer, ao } = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    const c = new EffectComposer(gl, target);
    const a = new GTAOPass(scene, camera, 1, 1);
    a.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.5, thickness: 1, scale: 1.3, samples: 12 });
    c.addPass(new RenderPass(scene, camera));
    c.addPass(a);
    c.addPass(new OutputPass());
    return { composer: c, ao: a };
  }, [gl, scene, camera]);
  useEffect(() => {
    composer.setPixelRatio(viewport.dpr);
    composer.setSize(size.width, size.height);
  }, [composer, size, viewport.dpr]);
  useEffect(
    () => () => {
      ao.dispose();
      composer.dispose();
    },
    [ao, composer],
  );
  useFrame(() => composer.render(), 1);
  return null;
}

// Stays over the viewer's right shoulder, so every side of the room is lit when you turn it.
function KeyLight() {
  const ref = useRef<THREE.DirectionalLight>(null);
  useFrame(({ camera }) => {
    const a = Math.atan2(camera.position.x + 0.2, camera.position.z - 0.1) + 0.5;
    ref.current?.position.set(Math.sin(a) * 6, 8, Math.cos(a) * 6);
  });
  return (
    <directionalLight
      ref={ref}
      intensity={2.1}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0005}
      shadow-normalBias={0.02}
      shadow-camera-left={-6}
      shadow-camera-right={6}
      shadow-camera-top={6}
      shadow-camera-bottom={-6}
    />
  );
}

/* ---------- walls ---------- */

// A wall seen from inside the room: local +x runs right, +y up, +z into the room.
// It hides, with everything hung on it, when the camera is behind it.
function Wall({ position: [x, z], angle, length, children }: { position: [number, number]; angle: number; length: number; children?: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const nx = Math.sin(angle);
  const nz = Math.cos(angle);
  useFrame(({ camera }) => {
    if (ref.current) ref.current.visible = (camera.position.x - x) * nx + (camera.position.z - z) * nz > 0;
  });
  return (
    <group ref={ref} position={[x, 0, z]} rotation={[0, angle, 0]}>
      <Box args={[length, H, 0.08]} color={WALL} position={[0, H / 2, -0.04]} cast={false} />
      <Box args={[length, 0.09, 0.02]} color={TRIM} position={[0, 0.045, 0.01]} cast={false} />
      {children}
    </group>
  );
}

function Floor() {
  return (
    <group>
      <Box args={[7.16, 0.26, 4.66]} color="#3A3631" position={[0, -0.17, 0.15]} />
      <Box args={[7, 0.04, 4.5]} color="#8C8378" position={[0, -0.02, 0.15]} cast={false} />
      {/* plank seams */}
      {Array.from({ length: 14 }, (_, i) => (
        <Box key={i} args={[7, 0.002, 0.012]} color="#7A7167" position={[0, 0.001, -1.8 + i * 0.32]} cast={false} />
      ))}
    </group>
  );
}

function KitchenWall() {
  return (
    <Wall position={[0, -2.1]} angle={0} length={7}>
      <Box args={[1.12, 0.66, 0.05]} color="#15171B" position={[-2.45, 1.68, 0.05]} />
      <Print size={[1.04, 0.58]} px={130} draw={drawTv} position={[-2.45, 1.68, 0.08]} />
      {/* green poster in the corner, half behind the TV */}
      <Print size={[0.36, 0.62]} px={110} draw={drawGreenPoster} position={[-3.2, 1.68, 0.01]} rotation={[0, 0, -0.03]} />
      <Box args={[0.15, 0.15, 0.006]} color="#F3E17A" position={[-1.52, 1.4, 0.012]} rotation={[0, 0, 0.04]} cast={false} />
      <Poster src="/lab/eternal-atake.jpg" size={[0.4, 0.4]} position={[-2.3, 2.28, 0.01]} tilt={-0.05} />
      <Poster src="/lab/room/pizza.jpg" size={[0.46, 0.43]} position={[-1.55, 1.75, 0.01]} tilt={0.03} />
      <Poster src="/lab/room/monster.jpg" size={[0.72, 0.62]} position={[-0.92, 2.25, 0.01]} tilt={-0.03} />
      <Poster src="/lab/room/coors.jpg" size={[0.54, 0.34]} position={[-0.86, 1.62, 0.01]} />
      {([[-1.28, 2.55], [-0.57, 2.53], [-1.27, 1.95], [-0.56, 1.95]] as const).map(([x, y], i) => (
        <Box key={i} args={[0.16, 0.05, 0.005]} color="#15171B" position={[x, y, 0.016]} rotation={[0, 0, i % 3 ? 0.8 : -0.8]} cast={false} />
      ))}
      {/* upper cabinets and microwave */}
      <Box args={[0.62, 1.0, 0.36]} color={WOOD} position={[-0.09, 2.0, 0.180]} />
      <Box args={[0.62, 0.55, 0.36]} color={WOOD} position={[0.52, 2.22, 0.180]} />
      <Box args={[0.62, 0.38, 0.4]} color={STEEL} position={[0.52, 1.75, 0.200]} />
      <Box args={[0.42, 0.24, 0.01]} color="#1B1D21" position={[0.45, 1.75, 0.405]} cast={false} />
      <Box args={[0.72, 0.7, 0.6]} color={WOOD} position={[1.26, 2.15, 0.300]} />
    </Wall>
  );
}

const drawTv = (g: CanvasRenderingContext2D, w: number, h: number) => {
  const grad = g.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#161C2E');
  grad.addColorStop(1, '#2A3A5E');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#F2D43D';
  g.font = 'bold 14px monospace';
  g.textAlign = 'center';
  g.fillText('carlosrojas.me', w / 2, h * 0.5);
  g.fillStyle = '#C9D6E4';
  g.font = '10px monospace';
  g.fillText('projects · reports', w / 2, h * 0.68);
};

// A made-up overcast city, not the real view.
const drawCity = (g: CanvasRenderingContext2D, w: number, h: number) => {
  const sky = g.createLinearGradient(0, 0, 0, h * 0.5);
  sky.addColorStop(0, '#B9C6D3');
  sky.addColorStop(1, '#EEF1F2');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#8FA3B5';
  g.fillRect(0, h * 0.47, w, h * 0.05);
  const land = ['#7C8B6A', '#93996F', '#A8794F', '#6F7F62'];
  for (let y = h * 0.51; y < h; y += 4) {
    for (let x = 0; x < w; x += 4) {
      g.fillStyle = land[(Math.round(x) * 5 + Math.round(y) * 11 + ((x * y) % 7 | 0)) % 4];
      g.fillRect(x, y, 4, 4);
    }
  }
  for (let i = 0; i < 16; i++) {
    const near = i / 16;
    const s = 3 + near * 7;
    g.fillStyle = i % 3 ? '#E6E1D6' : '#B5654A';
    g.fillRect((i * 17) % w, h * (0.54 + near * 0.42), s, s * 0.8);
  }
};

const drawGreenPoster = (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = '#4E9C80';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#1F4D40';
  for (const [x, y, len] of [[4, 6, 26], [4, 14, 18], [6, h - 20, 28], [8, h - 11, 22]]) g.fillRect(x, y, len, 4);
  g.fillStyle = '#23405E';
  g.fillRect(w * 0.42, h * 0.36, 8, 18);
  g.fillStyle = '#E9DCC8';
  g.fillRect(w * 0.42, h * 0.28, 8, 6);
};

// Team poster: rows of little figures, 4-3-4-4.
const drawRoster = (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = '#F6F2EA';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#A6502B';
  g.font = 'bold 7px monospace';
  g.textAlign = 'center';
  g.fillText('TEXAS', w / 2, 9);
  g.fillText('BASKETBALL', w / 2, 17);
  [4, 3, 4, 4].forEach((n, row) => {
    for (let i = 0; i < n; i++) {
      const x = w / 2 + (i - (n - 1) / 2) * 13;
      const y = 26 + row * 17;
      g.fillStyle = '#6B4A38';
      g.fillRect(x - 2, y, 4, 4);
      g.fillStyle = '#C4692F';
      g.fillRect(x - 4, y + 4, 8, 7);
    }
  });
};

function WindowWall() {
  return (
    <Wall position={[-3.5, 0.15]} angle={Math.PI / 2} length={4.5}>
      <Box args={[0.7, 2.0, 0.04]} color={DARK} position={[-1.32, 1.35, 0.01]} cast={false} />
      <Print size={[0.62, 1.92]} px={70} draw={drawCity} position={[-1.32, 1.35, 0.035]} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Box key={i} args={[0.7, 0.05, 0.03]} color="#EDE9DF" position={[-1.32, 2.33 - i * 0.075, 0.06]} cast={false} />
      ))}
      <Box args={[0.86, 2.0, 0.02]} color="#BDB8AC" position={[-0.5, 1.35, 0.01]} cast={false} />
      {Array.from({ length: 26 }, (_, i) => (
        <Box key={i} args={[0.86, 0.05, 0.03]} color="#EDE9DF" position={[-0.5, 2.33 - i * 0.077, 0.04]} cast={false} />
      ))}
      <Box args={[0.7, 0.05, 0.05]} color={DARK} position={[-1.32, 0.95, 0.05]} cast={false} />
      <Poster src="/lab/room/redposter.jpg" size={[0.24, 0.46]} position={[-1.92, 1.65, 0.01]} tilt={0.02} />
      <Poster src="/lab/room/munoz.jpg" size={[0.56, 0.74]} position={[0.5, 2.1, 0.01]} />
      <Poster src="/lab/room/mariners.jpg" size={[0.56, 0.7]} position={[0.54, 1.36, 0.01]} tilt={0.02} />
      <Poster src="/lab/room/batonrouge.jpg" size={[0.4, 0.58]} position={[1.6, 1.75, 0.01]} tilt={-0.02} />
    </Wall>
  );
}

function DeskWall() {
  return (
    <Wall position={[-1.525, 2.4]} angle={Math.PI} length={3.95}>
      <Box args={[0.3, H, 0.16]} color="#9D9C96" position={[1.82, H / 2, 0.08]} cast={false} />
      <Cap color="#23262D" position={[-1.12, 1.85, 0.02]} />
      {/* crucifix */}
      <Box args={[0.045, 0.36, 0.025]} color="#8A3B22" position={[-0.78, 1.86, 0.02]} />
      <Box args={[0.2, 0.045, 0.025]} color="#8A3B22" position={[-0.78, 1.92, 0.02]} />
      <Box args={[0.02, 0.17, 0.015]} color={STEEL} position={[-0.78, 1.86, 0.04]} cast={false} />
      <Box args={[0.13, 0.018, 0.015]} color={STEEL} position={[-0.78, 1.93, 0.04]} cast={false} />
      {/* two framed-in-paper prints and a small painting */}
      {([-0.28, 0.08] as const).map((x) => (
        <group key={x} position={[x, 1.9, 0.01]}>
          <Box args={[0.27, 0.33, 0.01]} color="#F6F4EE" cast={false} />
          <Box args={[0.1, 0.06, 0.012]} color="#A6502B" position={[0, 0.01, 0.002]} cast={false} />
        </group>
      ))}
      <Poster src="/lab/room/painting.jpg" size={[0.32, 0.24]} position={[0.95, 1.8, 0.01]} tilt={-0.03} />
    </Wall>
  );
}

function EntryWalls() {
  return (
    <>
      <Wall position={[3.5, -1.275]} angle={-Math.PI / 2} length={1.65}>
        <Box args={[1.02, 2.16, 0.03]} color="#3A4F69" position={[-0.05, 1.08, 0.01]} cast={false} />
        <Box args={[0.9, 2.08, 0.04]} color="#4C6A8A" position={[-0.05, 1.04, 0.02]} cast={false} />
        <Box args={[0.07, 0.13, 0.03]} color={STEEL} position={[0.32, 1.12, 0.05]} />
        <Box args={[0.13, 0.03, 0.03]} color={STEEL} position={[0.29, 0.98, 0.06]} />
        <Box args={[0.08, 0.12, 0.01]} color={TRIM} position={[0.62, 1.2, 0.01]} cast={false} />
      </Wall>
      {/* hallway side of the bathroom, with the louvered closet door */}
      <Wall position={[1.6, -0.45]} angle={Math.PI} length={3.8}>
        <Box args={[0.7, 2.06, 0.03]} color={TRIM} position={[-1.3, 1.03, 0.01]} cast={false} />
        {Array.from({ length: 16 }, (_, i) => (
          <Box key={i} args={[0.52, 0.03, 0.02]} color="#CFC9BC" position={[-1.3, 1.2 + i * 0.05, 0.03]} cast={false} />
        ))}
        <Box args={[0.76, 2.06, 0.03]} color={TRIM} position={[0.1, 1.03, 0.01]} cast={false} />
      </Wall>
      {/* closet nook beside the desk */}
      <Wall position={[0.45, 1.6]} angle={-Math.PI / 2} length={1.6} />
      <Wall position={[0.075, 0.8]} angle={0} length={0.75} />
    </>
  );
}

/* ---------- things on the walls ---------- */

function Cap({ color, position }: { color: string; position: Vec3 }) {
  return (
    <group position={position}>
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
        <sphereGeometry args={[0.1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Toon color={color} />
      </mesh>
      <Box args={[0.15, 0.11, 0.015]} color={color} position={[0, -0.13, 0.03]} rotation={[-0.25, 0, 0]} />
    </group>
  );
}

function CowboyHat({ position }: { position: Vec3 }) {
  return (
    <group position={position} rotation={[Math.PI / 2, 0, 0]}>
      <group scale={[0.8, 1, 1]}>
        <Cyl args={[0.21, 0.21, 0.015, 24]} color="#E9DCBC" />
        <Cyl args={[0.09, 0.12, 0.13, 18]} color="#E9DCBC" position={[0, 0.07, 0]} />
        <Cyl args={[0.122, 0.124, 0.025, 18]} color="#3A2616" position={[0, 0.02, 0]} />
      </group>
    </group>
  );
}

/* ---------- kitchen ---------- */

function Kitchen() {
  const mugs: [number, string][] = [[-0.62, '#1B1D21'], [-0.5, '#F0B23A'], [-0.05, '#D94A3D'], [0.03, '#D94A3D']];
  return (
    <group>
      {/* drawers and sink cabinet, dishwasher, stove, end cabinet */}
      <Box args={[0.98, 0.86, 0.6]} color={WOOD} position={[-0.86, 0.43, -1.79]} />
      {([-1.05, -0.66] as const).map((x) => (
        <Box key={x} args={[0.012, 0.8, 0.01]} color="#8F6C42" position={[x, 0.43, -1.488]} cast={false} />
      ))}
      {([-1.0, -0.71, -0.61] as const).map((x) => (
        <Box key={x} args={[0.02, 0.18, 0.02]} color={STEEL} position={[x, 0.68, -1.478]} cast={false} />
      ))}
      <Box args={[0.56, 0.86, 0.6]} color={STEEL} position={[-0.09, 0.43, -1.79]} />
      <Box args={[0.56, 0.12, 0.01]} color="#4A4E55" position={[-0.09, 0.79, -1.486]} cast={false} />
      <Box args={[1.6, 0.04, 0.64]} color="#CFC9BF" position={[-0.58, 0.88, -1.78]} />
      <Box args={[0.5, 0.012, 0.34]} color="#23262B" position={[-0.8, 0.902, -1.76]} cast={false} />
      <Cyl args={[0.014, 0.014, 0.24]} color={STEEL} position={[-0.8, 1.02, -2.0]} />
      <Box args={[0.3, 0.014, 0.4]} color="#E3772D" position={[-1.2, 0.908, -1.78]} cast={false} />
      <Box args={[0.62, 0.88, 0.62]} color="#1B1D21" position={[0.52, 0.44, -1.78]} />
      <Box args={[0.62, 0.2, 0.01]} color={STEEL} position={[0.52, 0.12, -1.465]} cast={false} />
      <Box args={[0.5, 0.03, 0.03]} color={STEEL} position={[0.52, 0.76, -1.45]} />
      <Box args={[0.24, 0.36, 0.02]} color="#7FA6E0" position={[0.44, 0.6, -1.43]} />
      <Box args={[0.62, 0.16, 0.06]} color={STEEL} position={[0.52, 0.98, -2.05]} />
      {([[0.38, -1.92], [0.66, -1.92], [0.38, -1.64], [0.66, -1.64]] as const).map(([x, z]) => (
        <Cyl key={`${x}${z}`} args={[0.09, 0.09, 0.012, 18]} color="#4A4E55" position={[x, 0.888, z]} />
      ))}
      {/* side panel and fridge */}
      <Box args={[0.05, 1.75, 0.66]} color={WOOD} position={[0.87, 0.875, -1.77]} />
      <Box args={[0.7, 1.72, 0.66]} color="#A9AEB6" position={[1.26, 0.86, -1.77]} />
      <Box args={[0.7, 0.014, 0.01]} color="#4A4E55" position={[1.26, 1.15, -1.436]} cast={false} />
      <Box args={[0.025, 0.4, 0.03]} color={STEEL} position={[0.97, 1.4, -1.42]} />
      <Box args={[0.025, 0.5, 0.03]} color={STEEL} position={[0.97, 0.82, -1.42]} />
      {/* blank notes and conference lanyards */}
      <Box args={[0.14, 0.18, 0.006]} color="#F3EFE2" position={[1.4, 1.42, -1.436]} rotation={[0, 0, 0.08]} cast={false} />
      <Box args={[0.13, 0.13, 0.006]} color="#F3E17A" position={[1.22, 1.5, -1.436]} rotation={[0, 0, -0.08]} cast={false} />
      <Box args={[0.17, 0.22, 0.006]} color="#F3EFE2" position={[1.42, 0.92, -1.436]} rotation={[0, 0, -0.05]} cast={false} />
      <Box args={[0.05, 0.36, 0.01]} color="#E0562F" position={[1.16, 0.85, -1.434]} cast={false} />
      <Box args={[0.09, 0.12, 0.012]} color="#F6F4EE" position={[1.16, 0.62, -1.432]} cast={false} />
      {/* counter clutter */}
      {mugs.map(([x, c], i) => (
        <Cyl key={i} args={[0.04, 0.035, i > 1 ? 0.24 : 0.13]} color={c} position={[x, i > 1 ? 1.02 : 0.965, -1.98]} />
      ))}
      <Cyl args={[0.05, 0.07, 0.2]} color={STEEL} position={[-0.3, 1.0, -1.95]} />
      <Cyl args={[0.1, 0.06, 0.05]} color="#F4F1EA" position={[-0.42, 0.925, -1.58]} />
      <Cyl args={[0.1, 0.06, 0.05]} color="#F4F1EA" position={[-1.12, 0.94, -1.55]} />
    </group>
  );
}

/* ---------- under the TV, and the corner shelf ---------- */

function TvDesk() {
  return (
    <group>
      <Box args={[1.3, 0.16, 0.46]} color="#D8BE97" position={[-2.1, 0.72, -1.85]} />
      {([-2.7, -1.5] as const).map((x) => (
        <Box key={x} args={[0.05, 0.64, 0.42]} color={DARK} position={[x, 0.32, -1.85]} />
      ))}
      <Box args={[0.3, 0.6, 0.3]} color="#1B1D21" position={[-1.72, 0.3, -1.86]} />
      <Box args={[0.42, 0.4, 0.34]} color="#B88A55" position={[-2.25, 0.2, -1.86]} />
      <Cyl args={[0.045, 0.045, 0.24]} color="#1B1D21" position={[-1.95, 0.92, -1.86]} />
      <Box args={[0.22, 0.15, 0.18]} color="#B88A55" position={[-1.74, 0.875, -1.88]} />
      {([[-1.79, -1.9], [-1.7, -1.86], [-1.74, -1.82], [-1.68, -1.93]] as const).map(([x, z]) => (
        <mesh key={x} position={[x, 0.965, z]} castShadow>
          <sphereGeometry args={[0.04, 10, 8]} />
          <Toon color="#F08A24" />
        </mesh>
      ))}
      <CornerDesk />
      {/* open drawer, class ring in its box, hot dog, multimeter */}
      <Box args={[0.4, 0.12, 0.2]} color="#C9AC82" position={[-1.76, 0.72, -1.56]} />
      <Box args={[0.36, 0.01, 0.16]} color="#4A3A28" position={[-1.76, 0.782, -1.56]} cast={false} />
      <Box args={[0.09, 0.05, 0.08]} color="#8E1F24" position={[-1.98, 0.825, -1.68]} />
      <Box args={[0.09, 0.07, 0.015]} color="#F6F4EE" position={[-1.98, 0.88, -1.725]} />
      <Box args={[0.03, 0.03, 0.03]} color="#E8C547" position={[-1.98, 0.86, -1.68]} cast={false} />
      <HotDog position={[-2.42, 0.835, -1.74]} rotation={0.7} />
      <Box args={[0.1, 0.05, 0.16]} color="#D3302A" position={[-2.6, 0.825, -1.88]} rotation={[0, 0.3, 0]} />
      <Box args={[0.06, 0.055, 0.05]} color="#C9D6C0" position={[-2.61, 0.827, -1.91]} rotation={[0, 0.3, 0]} cast={false} />
      {['#A8322D', '#D9D2C4', '#2E7D4F', '#1B1D21', '#A8322D'].map((c, i) => (
        <Box key={i} args={[0.04, 0.2 + (i % 2) * 0.03, 0.15]} color={c} position={[-3.22 + i * 0.045, 0.87, -1.97]} />
      ))}
    </group>
  );
}

function HotDog({ position, rotation }: { position: Vec3; rotation: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.045, 0.2, 4, 10]} />
        <Toon color="#E9A95C" />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.026, 0]} castShadow>
        <capsuleGeometry args={[0.027, 0.26, 4, 10]} />
        <Toon color="#C4552F" />
      </mesh>
    </group>
  );
}

// The long black desk under the posters, with boxes, cups and books on it.
function CornerDesk() {
  return (
    <group position={[-3.27, 0, -1.34]}>
      <Box args={[0.44, 0.04, 1.46]} color="#23262D" position={[0, 0.745, 0]} />
      {([-0.68, 0.68] as const).map((z) => (
        <Box key={z} args={[0.4, 0.72, 0.04]} color={DARK} position={[0, 0.36, z]} />
      ))}
      <Box args={[0.34, 0.16, 0.4]} color="#EDEBE4" position={[0, 0.845, 0.2]} />
      <Box args={[0.345, 0.07, 0.405]} color="#1F6B57" position={[0, 0.83, 0.2]} />
      <Crumple size={[0.36, 0.42]} height={0.13} drop={0} seed={4} color="#D5D8DC" position={[0, 0.93, 0.2]} />
      <Box args={[0.13, 0.13, 0.1]} color="#8E959E" position={[-0.1, 0.83, -0.12]} />
      <Cyl args={[0.035, 0.028, 0.14]} color="#E58FB0" position={[-0.08, 0.835, -0.26]} />
      <Cyl args={[0.006, 0.006, 0.12]} color="#C2456F" position={[-0.07, 0.95, -0.26]} rotation={[0, 0, -0.15]} />
      <Cyl args={[0.05, 0.05, 0.07]} color="#F0D7DC" position={[-0.09, 0.8, -0.4]} />
      <Cyl args={[0.03, 0.03, 0.05]} color="#C6D6DC" position={[0.08, 0.79, -0.33]} />
    </group>
  );
}

// Cloth thrown over something: a wavy sheet with an uneven outline whose edges hang down by `drop`.
function Crumple({ size: [w, d], height, drop, seed, color, position, rotation = 0 }: { size: [number, number]; height: number; drop: number; seed: number; color: string; position: Vec3; rotation?: number }) {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(2, 2, 26, 26);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i);
      const v = p.getY(i);
      // Square grid to rounded blob, then ripple the rim.
      const x = u * Math.sqrt(1 - (v * v) / 2.6);
      const z = v * Math.sqrt(1 - (u * u) / 2.6);
      const a = Math.atan2(z, x);
      const rim = 1 + 0.07 * Math.sin(a * 5 + seed) + 0.05 * Math.sin(a * 9 + seed * 2);
      const edge = Math.max(Math.abs(u), Math.abs(v));
      const folds = 0.5 + 0.28 * Math.sin(x * 5 + z * 3 + seed) + 0.22 * Math.sin(z * 8 - x * 4 + seed * 3);
      const y = height * folds * (1 - edge ** 4) - drop * Math.max(0, (edge - 0.75) / 0.25);
      p.setXYZ(i, (x * rim * w) / 2, y, (z * rim * d) / 2);
    }
    g.computeVertexNormals();
    return g;
  }, [w, d, height, drop, seed]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} position={position} rotation={[0, rotation, 0]} castShadow receiveShadow>
      <Toon color={color} side={THREE.DoubleSide} />
    </mesh>
  );
}

/* ---------- desk, closet rail, 3D printer. Built facing +z, then turned to face the room. ---------- */

const CLOTHES = ['#EAD9BC', '#23262D', '#7FA3C7', '#1B1D21', '#C4552F', '#B9B49A', '#5B4038', '#E9E4D8', '#A33A32', '#1F2A44', '#1F2A44', '#E9E4D8', '#5B3C99'];

const drawCode = (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = '#14161C';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#1D2029';
  g.fillRect(0, 0, 14, h);
  const colors = ['#8FB7FF', '#C9CED6', '#9BD18B', '#E8C547', '#C9CED6'];
  for (let i = 0; i < 9; i++) {
    g.fillStyle = colors[i % 5];
    g.fillRect(18 + ((i * 5) % 3) * 4, 4 + i * 4, 12 + ((i * 13) % 27), 2);
  }
};

function DeskNook() {
  return (
    <>
      <group position={[-1.05, 0, 2.03]} rotation={[0, Math.PI, 0]}>
        <Box args={[1.4, 0.04, 0.66]} color="#23262D" position={[0, 0.74, 0]} />
        {([-0.55, 0.55] as const).map((x) => (
          <group key={x}>
            <Box args={[0.07, 0.7, 0.07]} color={DARK} position={[x, 0.37, -0.05]} />
            <Box args={[0.07, 0.03, 0.6]} color={DARK} position={[x, 0.02, 0]} />
          </group>
        ))}
        {/* monitors: both on, webcam on the left one */}
        <Box args={[0.6, 0.36, 0.03]} color="#15171B" position={[-0.1, 1.12, -0.2]} />
        <Print size={[0.56, 0.32]} px={130} draw={drawCode} position={[-0.1, 1.12, -0.183]} />
        <Box args={[0.1, 0.03, 0.04]} color="#15171B" position={[-0.1, 1.32, -0.19]} />
        <group position={[0.47, 1.12, -0.13]} rotation={[0, -0.28, 0]}>
          <Box args={[0.6, 0.36, 0.03]} color="#15171B" />
          <Print size={[0.56, 0.32]} px={130} draw={drawCode} position={[0, 0, 0.017]} />
        </group>
        {([-0.1, 0.45] as const).map((x) => (
          <group key={x}>
            <Box args={[0.05, 0.2, 0.03]} color={DARK} position={[x, 0.86, -0.22]} />
            <Box args={[0.22, 0.015, 0.16]} color={DARK} position={[x, 0.767, -0.2]} />
          </group>
        ))}
        <Box args={[0.3, 0.014, 0.21]} color="#3A3D45" position={[-0.5, 0.77, 0.02]} rotation={[0, 0.25, 0]} />
        <Box args={[0.3, 0.2, 0.012]} color="#1C2230" position={[-0.53, 0.87, -0.1]} rotation={[-0.25, 0.25, 0]} />
        <Box args={[0.34, 0.025, 0.12]} color="#5B6472" position={[-0.05, 0.773, 0.1]} />
        <Box args={[0.03, 0.03, 0.025]} color="#E0562F" position={[-0.2, 0.775, 0.06]} cast={false} />
        <Box args={[0.06, 0.03, 0.09]} color="#15171B" position={[0.25, 0.775, 0.14]} />
        <Cyl args={[0.045, 0.045, 0.1]} color="#F6F4EE" position={[0.55, 0.81, 0.12]} />
        <Box args={[0.2, 0.44, 0.42]} color="#15171B" position={[0.3, 0.23, -0.02]} />
        <Box args={[0.02, 0.03, 0.01]} color="#3DDC84" position={[0.26, 0.36, 0.195]} cast={false} />
      </group>
      <DeskChair position={[-1.0, 0, 1.3]} rotation={2.7} />

      {/* laundry on the floor */}
      <Crumple size={[0.6, 0.5]} height={0.2} drop={0} seed={2} color="#5B6472" position={[-0.42, 0.012, 1.75]} />
      <Crumple size={[0.36, 0.32]} height={0.16} drop={0} seed={7} color="#E9DAD2" position={[-0.34, 0.09, 1.66]} rotation={0.6} />

      {/* closet rail and hanging clothes, down the nook */}
      <Box args={[0.5, 0.02, 1.4]} color="#F1EDE3" position={[0.18, 2.06, 1.62]} />
      <Cyl args={[0.012, 0.012, 1.4]} color={STEEL} position={[0.14, 1.98, 1.62]} rotation={[Math.PI / 2, 0, 0]} />
      {CLOTHES.map((c, i) => (
        <Box key={i} args={[0.42, 0.62 + (i % 3) * 0.06, 0.07]} color={c} position={[0.12, 1.63 - (i % 3) * 0.03, 0.98 + i * 0.105]} rotation={[0, i % 2 ? 0.06 : -0.05, 0]} />
      ))}
      <Box args={[0.3, 0.16, 0.3]} color="#A8322D" position={[0.16, 2.15, 1.2]} />
      <Box args={[0.34, 0.2, 0.36]} color="#B88A55" position={[0.16, 2.17, 1.7]} />

      {/* 3D printer on the drawer unit */}
      <Box args={[0.5, 0.42, 0.95]} color="#1B1D21" position={[0.16, 0.21, 1.35]} />
      {([0.12, 0.31] as const).map((y) => (
        <Box key={y} args={[0.02, 0.17, 0.9]} color="#D8BE97" position={[-0.1, y, 1.35]} cast={false} />
      ))}
      <Box args={[0.42, 0.48, 0.42]} color="#15171B" position={[0.16, 0.66, 1.15]} />
      <Box args={[0.01, 0.3, 0.32]} color="#4A5160" position={[-0.055, 0.63, 1.15]} cast={false} />
      <Box args={[0.012, 0.06, 0.16]} color="#8E959E" position={[-0.055, 0.85, 1.08]} cast={false} />
      <Box args={[0.013, 0.02, 0.05]} color="#7DDC9A" position={[-0.056, 0.85, 1.06]} cast={false} />
    </>
  );
}

// Ribbed taupe office chair.
function DeskChair({ position, rotation }: { position: Vec3; rotation: number }) {
  const TAUPE = '#A89F92';
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <Box args={[0.46, 0.05, 0.44]} color={TAUPE} position={[0, 0.46, 0]} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Box key={i} args={[0.44, 0.075, 0.025]} color={i % 2 ? TAUPE : '#B8AFA2'} position={[0, 0.56 + i * 0.08, -0.23 - i * 0.014]} />
      ))}
      {([-0.23, 0.23] as const).map((x) => (
        <Box key={x} args={[0.02, 0.56, 0.03]} color={DARK} position={[x, 0.74, -0.265]} rotation={[-0.17, 0, 0]} />
      ))}
      <Cyl args={[0.025, 0.025, 0.36]} color={DARK} position={[0, 0.26, 0]} />
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}>
          <Box args={[0.28, 0.03, 0.04]} color={DARK} position={[0.14, 0.09, 0]} />
          <Cyl args={[0.03, 0.03, 0.03, 10]} color="#15171B" position={[0.27, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} />
        </group>
      ))}
    </group>
  );
}

/* ---------- bed, couch ---------- */

function Bed() {
  return (
    <group position={[-2.68, 0, 1.36]}>
      <Box args={[1.42, 0.06, 1.98]} color={DARK} position={[0, 0.3, 0]} />
      {([[-0.66, -0.94], [0.66, -0.94], [-0.66, 0.94], [0.66, 0.94]] as const).map(([x, z]) => (
        <Box key={`${x}${z}`} args={[0.06, 0.3, 0.06]} color={DARK} position={[x, 0.15, z]} />
      ))}
      <Box args={[1.38, 0.24, 1.94]} color="#B9B5AD" position={[0, 0.45, 0]} />
      <Box args={[1.46, 0.12, 1.5]} color="#6F7580" position={[0, 0.56, -0.2]} />
      <Box args={[1.1, 0.22, 0.24]} color="#7C828C" position={[0.05, 0.7, 0.78]} rotation={[0.3, 0, 0]} />
      <Box args={[0.5, 0.14, 0.34]} color="#4A4F59" position={[0.32, 0.68, 0.5]} rotation={[0.25, 0.15, 0]} />
      <Box args={[0.5, 0.14, 0.34]} color="#23262D" position={[-0.28, 0.68, 0.5]} rotation={[0.25, -0.15, 0]} />
      {/* blankets, never folded */}
      <Crumple size={[0.7, 0.5]} height={0.12} drop={0.02} seed={1} color="#C4552F" position={[0.3, 0.63, -0.66]} rotation={0.3} />
      <Crumple size={[0.62, 0.6]} height={0.18} drop={0.03} seed={5} color="#2F8FCB" position={[-0.42, 0.66, -0.5]} rotation={-0.3} />
      <Crumple size={[1.15, 0.8]} height={0.24} drop={0.04} seed={3} color="#6B2FA8" position={[-0.05, 0.67, -0.18]} rotation={0.2} />
      {/* the plush on the window side */}
      <mesh position={[-0.55, 0.75, 0.2]} castShadow>
        <sphereGeometry args={[0.13, 14, 10]} />
        <Toon color="#D93A2B" />
      </mesh>
    </group>
  );
}

const drawBlanket = (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = '#16233F';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#C3C9D1';
  g.fillRect(0, 5, w, 4);
  g.fillRect(0, h - 9, w, 4);
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? h * 0.12 : h * 0.3;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
  }
  g.fill();
};

function Couch() {
  return (
    <group position={[-2.05, 0, 0.02]}>
      <Box args={[1.75, 0.2, 0.62]} color="#1B1D21" position={[0, 0.3, -0.04]} />
      {([-0.44, 0.44] as const).map((x) => (
        <Box key={x} args={[0.84, 0.07, 0.56]} color="#2A2D33" position={[x, 0.42, -0.08]} />
      ))}
      <Box args={[1.75, 0.42, 0.13]} color="#1B1D21" position={[0, 0.58, 0.24]} rotation={[0.12, 0, 0]} />
      {([[-0.8, -0.28], [0.8, -0.28], [-0.8, 0.2], [0.8, 0.2]] as const).map(([x, z]) => (
        <Cyl key={`${x}${z}`} args={[0.02, 0.02, 0.2]} color={STEEL} position={[x, 0.1, z]} />
      ))}
      {/* football blanket over the back */}
      <Box args={[0.9, 0.03, 0.2]} color="#16233F" position={[-0.25, 0.81, 0.27]} />
      <Print size={[0.9, 0.42]} px={100} draw={drawBlanket} position={[-0.25, 0.6, 0.337]} rotation={[0.12, 0, 0]} />
      <Box args={[0.9, 0.36, 0.02]} color="#16233F" position={[-0.25, 0.64, 0.165]} rotation={[0.12, 0, 0]} />
      {/* open box of packing foam by the window */}
      <Box args={[0.4, 0.5, 0.42]} color="#B88A55" position={[-1.18, 0.25, 0.02]} />
      <Box args={[0.24, 0.16, 0.26]} color="#E9E7E1" position={[-1.18, 0.56, 0.02]} rotation={[0.3, 0.4, 0.2]} />
      {/* laundry off the end */}
      <Box args={[0.34, 0.26, 0.3]} color="#7FA3C7" position={[1.06, 0.13, 0.18]} rotation={[0, 0.5, 0]} />
      <Box args={[0.26, 0.12, 0.24]} color="#D9D2C4" position={[1.04, 0.32, 0.2]} rotation={[0, -0.3, 0]} />
    </group>
  );
}

/* ---------- side table with two laptops, guitar ---------- */

function SideTable() {
  return (
    <group>
      <Box args={[0.4, 0.03, 0.85]} color="#23262D" position={[-0.53, 0.7, 0.35]} />
      {([0.02, 0.68] as const).map((z) => (
        <group key={z} position={[-0.53, 0.35, z]}>
          <Box args={[0.025, 0.8, 0.025]} color={DARK} rotation={[0, 0, 0.45]} />
          <Box args={[0.025, 0.8, 0.025]} color={DARK} rotation={[0, 0, -0.45]} />
        </group>
      ))}
      {([[0.14, STEEL, '#2D3A7A'], [0.56, '#22252B', '#5B4A9E']] as const).map(([z, body, screen]) => (
        <group key={z} position={[-0.56, 0.722, z]}>
          <Box args={[0.22, 0.014, 0.32]} color={body} />
          <Box args={[0.012, 0.2, 0.32]} color={body} position={[0.14, 0.1, 0]} rotation={[0, 0, -0.25]} />
          <Box args={[0.012, 0.18, 0.29]} color={screen} position={[0.132, 0.1, 0]} rotation={[0, 0, -0.25]} cast={false} />
        </group>
      ))}
      <Box args={[0.14, 0.36, 0.3]} color="#F4F1EA" position={[-0.45, 0.18, 0.3]} />
      {/* classical guitar on its stand, front to the room */}
      <group position={[-0.55, 0.06, -0.32]} rotation={[0, -Math.PI / 2, 0]}>
        <group rotation={[-0.15, 0, 0]}>
          <Cyl args={[0.18, 0.18, 0.09, 24]} color="#C9803A" position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]} />
          <Cyl args={[0.13, 0.13, 0.09, 24]} color="#C9803A" position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]} />
          <Cyl args={[0.05, 0.05, 0.094, 18]} color="#1B1D21" position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]} />
          <Box args={[0.14, 0.02, 0.1]} color="#5A3A22" position={[0, 0.16, 0.003]} />
          <Box args={[0.05, 0.46, 0.03]} color="#3A2616" position={[0, 0.76, 0.04]} />
          <Box args={[0.075, 0.16, 0.025]} color="#6B3A20" position={[0, 1.06, 0.03]} />
        </group>
        <Box args={[0.26, 0.04, 0.24]} color={DARK} position={[0, -0.04, 0]} />
      </group>
    </group>
  );
}

/* ---------- entry floor, bathroom ---------- */

function EntryFloor() {
  const shoes: [number, number, number, string][] = [[1.95, -1.85, 0.2, '#3C6EB4'], [1.95, -1.68, 0.1, '#F2F0EA'], [2.25, -1.85, -0.1, '#F2F0EA'], [2.25, -1.7, 0.1, '#6B6F78'], [1.85, -1.38, 0.5, '#F2F0EA'], [2.0, -1.28, 0.6, '#F2F0EA']];
  return (
    <group>
      {shoes.map(([x, z, r, c], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, r, 0]}>
          <Box args={[0.26, 0.06, 0.1]} color={c} position={[0, 0.03, 0]} />
          <Box args={[0.12, 0.07, 0.1]} color={c} position={[-0.07, 0.09, 0]} />
        </group>
      ))}
      {([-1.5, -1.36] as const).map((z) => (
        <group key={z} position={[2.3, 0, z]}>
          <Box args={[0.28, 0.08, 0.1]} color="#8A5A33" position={[0, 0.04, 0]} />
          <Box args={[0.12, 0.28, 0.11]} color="#B07B48" position={[-0.07, 0.2, 0]} />
        </group>
      ))}
      {([-1.02, -0.88] as const).map((z) => (
        <Box key={z} args={[0.24, 0.07, 0.1]} color="#B5713A" position={[2.55, 0.035, z]} rotation={[0, 0.2, 0]} />
      ))}
      <Box args={[0.4, 0.3, 0.26]} color="#2F7FC4" position={[3.15, 0.15, -0.65]} rotation={[0, 0.15, 0]} />
      <Cyl args={[0.13, 0.13, 0.02, 20]} color="#F08A24" position={[3.15, 0.32, -0.65]} />
      <Box args={[0.24, 0.28, 0.18]} color="#F3EFE2" position={[2.8, 0.14, -0.62]} />
      <Cyl args={[0.06, 0.06, 0.004, 16]} color="#D93A2B" position={[2.8, 0.15, -0.715]} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
}

// Cut down to low walls, the way a floorplan shows it.
function Bathroom() {
  const STUB = 0.16;
  return (
    <group>
      <Box args={[3.05, 0.012, 3.0]} color="#C9C6BE" position={[1.975, 0.004, 0.9]} cast={false} />
      <Box args={[0.78, 0.012, 1.25]} color="#C9C6BE" position={[0.08, 0.004, 0.175]} cast={false} />
      <Box args={[3.8, STUB, 0.08]} color={WALL} position={[1.6, STUB / 2, -0.41]} />
      <Box args={[0.08, STUB, 1.25]} color={WALL} position={[-0.26, STUB / 2, 0.175]} />
      <Box args={[0.75, STUB, 0.08]} color={WALL} position={[0.1, STUB / 2, 0.76]} />
      <Box args={[0.08, STUB, 1.6]} color={WALL} position={[0.49, STUB / 2, 1.6]} />
      <Box args={[0.08, STUB, 1.0]} color={WALL} position={[1.05, STUB / 2, 0.1]} />
      {/* washer and dryer, tub, vanity, toilet, rug */}
      <Box args={[0.66, 0.9, 0.66]} color="#F1EFEA" position={[0.3, 0.45, 0.2]} />
      <Cyl args={[0.2, 0.2, 0.02, 22]} color="#5B6472" position={[0.3, 0.91, 0.2]} />
      <Box args={[0.8, 0.45, 1.5]} color="#F4F2EC" position={[1.02, 0.225, 1.55]} />
      <Box args={[0.6, 0.02, 1.28]} color="#C6D6DC" position={[1.02, 0.45, 1.55]} cast={false} />
      <Box args={[0.55, 0.8, 0.95]} color={WOOD} position={[3.15, 0.4, 0.75]} />
      <Box args={[0.58, 0.04, 0.98]} color="#F1EFEA" position={[3.15, 0.82, 0.75]} />
      <Cyl args={[0.15, 0.15, 0.012, 20]} color="#C6D6DC" position={[3.12, 0.845, 0.75]} />
      <Box args={[0.2, 0.72, 0.42]} color="#F4F2EC" position={[3.35, 0.36, 1.75]} />
      <Cyl args={[0.19, 0.14, 0.4, 20]} color="#F4F2EC" position={[3.05, 0.2, 1.75]} />
      <Box args={[0.6, 0.015, 0.85]} color="#D98A4A" position={[2.3, 0.018, 0.85]} cast={false} />
    </group>
  );
}

/* ---------- the folding table in the middle ---------- */

function Table() {
  const { x, z, w, d, top } = TABLE;
  return (
    <group position={[x, 0, z]}>
      <Box args={[w, 0.04, d]} color="#2B2E34" position={[0, top - 0.02, 0]} />
      {([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([sx, sz]) => (
        <Box key={`${sx}${sz}`} args={[0.04, top - 0.04, 0.04]} color={DARK} position={[sx * (w / 2 - 0.08), (top - 0.04) / 2, sz * (d / 2 - 0.07)]} />
      ))}
      <Box args={[w - 0.2, 0.03, 0.03]} color={DARK} position={[0, 0.3, -d / 2 + 0.07]} />
      <Box args={[0.55, 0.34, 0.4]} color="#C0392B" position={[0.35, 0.17, 0]} />
      {/* parts bin, and two organizer boxes on top */}
      <Box args={[0.6, 0.28, 0.4]} color="#C6D6DC" position={[-0.4, 0.14, 0.05]} />
      <Box args={[0.62, 0.03, 0.42]} color="#E9EDEE" position={[-0.4, 0.29, 0.05]} />
      <Box args={[0.36, 0.06, 0.26]} color="#4FA3CF" position={[-0.45, 0.335, 0.05]} rotation={[0, 0.2, 0]} />
      <Box args={[0.24, 0.05, 0.17]} color="#BFE3D5" position={[-0.45, 0.39, 0.05]} rotation={[0, 0.1, 0]} />
    </group>
  );
}
