'use client';

import { useContext, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { Box, Cyl, HotContext, Screen, Toon, Wire, useCanvasTexture } from './toon';

export type Vec3 = [number, number, number];

export const WOOD = '#C79B66';
export const STEEL = '#B7BCC3';
export const DARK = '#2A2D33';

// A flat drawn picture or lit screen. Ignores lighting so text stays readable.
export function Print({ size, px = 80, draw, position, rotation }: { size: [number, number]; px?: number; draw: (g: CanvasRenderingContext2D, w: number, h: number) => void; position?: Vec3; rotation?: Vec3 }) {
  const w = Math.round(size[0] * px);
  const h = Math.round(size[1] * px);
  const texture = useCanvasTexture(w, h, (g) => draw(g, w, h), null);
  return <Screen size={size} texture={texture} position={position} rotation={rotation} />;
}

// A photographed poster, taped flat to a wall.
export function Poster({ src, size, position, tilt = 0 }: { src: string; size: [number, number]; position: Vec3; tilt?: number }) {
  const map = useTexture(src, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
  });
  return (
    <mesh position={position} rotation={[0, 0, tilt]} receiveShadow>
      <planeGeometry args={size} />
      <Toon color="#FFFFFF" map={map} />
    </mesh>
  );
}

/* ---------- ping-pong launcher, work in progress ---------- */

const PRINTED = '#3DBE7A';

export function PingPongRig() {
  const hot = useContext(HotContext);
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const speed = hot ? 22 : 0.8;
    if (left.current) left.current.rotation.y += dt * speed;
    if (right.current) right.current.rotation.y -= dt * speed;
  });
  const label = (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = '#F2D43D';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#15171B';
    g.font = 'bold 20px monospace';
    g.textAlign = 'center';
    g.fillText('WIP', w / 2, h * 0.7);
  };
  const wheel = (x: number, ref: RefObject<THREE.Group | null>) => (
    <group position={[x, 0.225, 0]} ref={ref}>
      <Cyl args={[0.065, 0.065, 0.025, 24]} color="#1B1D21" />
      <Cyl args={[0.02, 0.02, 0.03, 12]} color={STEEL} />
      <Box args={[0.02, 0.027, 0.01]} color="#F4F1EA" position={[0.05, 0, 0]} cast={false} />
    </group>
  );
  return (
    <group>
      <Box args={[0.8, 0.03, 0.46]} color={WOOD} position={[0, 0.015, 0]} />
      {/* posts, printed motor mounts, drone motors, flywheels */}
      {([-0.17, 0.17] as const).map((x) => (
        <Box key={x} args={[0.03, 0.25, 0.03]} color={DARK} position={[x, 0.155, 0]} />
      ))}
      {([-0.09, 0.09] as const).map((x) => (
        <group key={x}>
          <Box args={[0.1, 0.03, 0.1]} color={PRINTED} position={[x * 1.1, 0.26, 0]} />
          <Cyl args={[0.022, 0.022, 0.06, 14]} color={STEEL} position={[x * 0.91, 0.305, 0]} />
        </group>
      ))}
      {wheel(-0.082, left)}
      {wheel(0.082, right)}
      {/* ball channel, feed tube and hopper */}
      <Box args={[0.05, 0.012, 0.3]} color={PRINTED} position={[0, 0.195, 0.1]} />
      <Cyl args={[0.022, 0.022, 0.17, 12]} color="#E7E3D8" position={[0, 0.29, -0.08]} />
      <Cyl args={[0.12, 0.025, 0.15, 18]} color="#F08A24" position={[0, 0.45, -0.1]} />
      {([-0.1, 0.1] as const).map((x) => (
        <Box key={x} args={[0.015, 0.46, 0.015]} color={DARK} position={[x, 0.26, -0.1]} />
      ))}
      {[[0, 0.52, -0.1], [0.04, 0.5, -0.12], [-0.03, 0.51, -0.07], [0.3, 0.05, 0.1], [0.25, 0.05, 0.17], [-0.3, 0.05, 0.15], [0, 0.21, 0.05]].map((p, i) => (
        <mesh key={i} position={p as Vec3} castShadow>
          <sphereGeometry args={[0.02, 10, 8]} />
          <Toon color="#F7F5EE" />
        </mesh>
      ))}
      {/* control board, battery, wiring */}
      <Box args={[0.16, 0.012, 0.1]} color="#1F7A4A" position={[0.28, 0.036, -0.08]} rotation={[0, 0.15, 0]} />
      <Box args={[0.03, 0.01, 0.03]} color="#15171B" position={[0.26, 0.047, -0.08]} cast={false} />
      <Box args={[0.05, 0.012, 0.012]} color="#F2D43D" position={[0.3, 0.047, -0.04]} cast={false} />
      <Box args={[0.12, 0.04, 0.05]} color="#D94A3D" position={[-0.3, 0.05, -0.05]} />
      <Wire points={[[0.24, 0.05, -0.06], [0.2, 0.2, -0.05], [0.12, 0.32, -0.02], [0.082, 0.34, 0]]} color="#D94A3D" radius={0.006} />
      <Wire points={[[0.22, 0.05, -0.1], [0.0, 0.16, -0.16], [-0.1, 0.3, -0.06], [-0.082, 0.34, 0]]} color="#1F2226" radius={0.006} />
      <Wire points={[[-0.24, 0.06, -0.05], [-0.1, 0.04, -0.15], [0.1, 0.05, -0.14], [0.22, 0.05, -0.1]]} color="#E8C547" radius={0.006} />
      <Print size={[0.2, 0.1]} px={300} draw={label} position={[-0.2, 0.06, 0.27]} rotation={[-0.5, 0, 0]} />
    </group>
  );
}

/* ---------- whiteboard (rewritten for the public) ---------- */

export function Whiteboard() {
  const board = (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = '#F8F9FA';
    g.fillRect(0, 0, w, h);
    g.textAlign = 'left';
    g.fillStyle = '#2F6FEB';
    g.font = 'bold 14px monospace';
    g.fillText('NOW', 10, 20);
    g.fillStyle = '#1B1D21';
    g.font = '11px monospace';
    ['- ping-pong launcher', '- FleetBus bench tests', '- project writeups'].forEach((t, i) => g.fillText(t, 12, 38 + i * 15));
    g.fillStyle = '#D94A3D';
    g.font = 'bold 14px monospace';
    g.fillText('NEXT', 10, 98);
    g.fillStyle = '#1B1D21';
    g.font = '11px monospace';
    ['- CAN demo video', '- more bench photos'].forEach((t, i) => g.fillText(t, 12, 116 + i * 15));
  };
  return (
    <group>
      <Box args={[0.85, 0.62, 0.03]} color="#C9CED6" />
      <Print size={[0.8, 0.57]} px={250} draw={board} position={[0, 0, 0.017]} />
      <Box args={[0.85, 0.02, 0.05]} color="#C9CED6" position={[0, -0.32, 0.02]} />
    </group>
  );
}
