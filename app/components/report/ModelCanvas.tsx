'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { OrbitControls as Controls } from 'three-stdlib';
import type { Camera } from './ModelViewer';

type Pick = { ref: string; value?: string } | null;
interface Props {
  url: string;
  camera: { view: Camera; n: number };
  picked: string | null;
  onPick: (part: Pick) => void;
  hidden?: string[];
  // Each press of the zoom buttons adds or takes away one.
  zoom: number;
  onReady: () => void;
}

const DIRECTIONS: Record<Camera, [number, number, number]> = {
  angle: [-0.35, 0.95, 0.95],
  top: [0, 1, 0.001],
  bottom: [0, -1, 0.001],
};

export default function ModelCanvas(props: Props) {
  return (
    <Canvas gl={{ toneMapping: THREE.NeutralToneMapping }} frameloop="demand" dpr={[1, 2]} camera={{ fov: 32, near: 0.001, far: 50 }} onPointerMissed={() => props.onPick(null)}>
      <Lights />
      <Suspense fallback={null}>
        <Model {...props} />
      </Suspense>
    </Canvas>
  );
}

// Studio lighting built in the browser, so nothing is fetched from another site.
function Lights() {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const target = generator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = 0.45;
    invalidate();
    return () => {
      scene.environment = null;
      target.dispose();
      generator.dispose();
    };
  }, [gl, scene, invalidate]);
  return <directionalLight position={[2, 5, 3]} intensity={1.3} />;
}

function partOf(object: THREE.Object3D | null): Pick {
  for (let o = object; o; o = o.parent) if (o.userData.ref) return { ref: o.userData.ref, value: o.userData.value };
  return null;
}

function Model({ url, camera: view, picked, onPick, hidden, zoom, onReady }: Props) {
  const { scene: source } = useGLTF(url, false, true);
  const { camera, invalidate, size } = useThree();
  const controls = useRef<Controls>(null);
  const zoomed = useRef(0);
  // The still picture stays up until the first frame has been drawn.
  const drawn = useRef(false);
  useFrame(() => {
    if (drawn.current) return;
    drawn.current = true;
    requestAnimationFrame(onReady);
  });

  const model = useMemo(() => {
    const root = source.clone(true);
    // Board coordinates start at the corner of the drawing sheet, so center the model on the origin.
    root.position.sub(new THREE.Box3().setFromObject(root).getCenter(new THREE.Vector3()));
    root.updateMatrixWorld(true);
    return root;
  }, [source]);
  const bounds = useMemo(() => new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3()), [model]);

  useEffect(() => {
    model.traverse((o) => {
      if (o.userData.ref) o.visible = !hidden?.includes(o.userData.ref);
    });
    invalidate();
  }, [model, hidden, invalidate]);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const tanY = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * 0.97;
    const tanX = tanY * (size.width / size.height);
    // Aim first, then back up until every corner of the model fits in the frame.
    cam.position.set(...DIRECTIONS[view.view]).normalize();
    cam.lookAt(0, 0, 0);
    const turn = cam.quaternion.clone().invert();
    let distance = 0;
    for (const x of [-0.5, 0.5])
      for (const y of [-0.5, 0.5])
        for (const z of [-0.5, 0.5]) {
          const p = new THREE.Vector3(x, y, z).multiply(bounds).applyQuaternion(turn);
          distance = Math.max(distance, p.z + Math.abs(p.x) / tanX, p.z + Math.abs(p.y) / tanY);
        }
    cam.position.multiplyScalar(distance);
    cam.near = distance / 100;
    cam.far = distance * 10;
    cam.updateProjectionMatrix();
    controls.current?.target.set(0, 0, 0);
    controls.current?.update();
    zoomed.current = 0;
    invalidate();
  }, [view, bounds, camera, size, invalidate]);

  useEffect(() => {
    if (zoom === zoomed.current) return;
    camera.position.multiplyScalar(0.8 ** (zoom - zoomed.current));
    zoomed.current = zoom;
    controls.current?.update();
    invalidate();
  }, [zoom, camera, invalidate]);

  // A box around every piece of the selected part.
  const outline = useMemo(() => {
    if (!picked) return null;
    const box = new THREE.Box3();
    model.traverse((o) => {
      if (o.userData.ref === picked && o.visible) box.expandByObject(o);
    });
    if (box.isEmpty()) return null;
    return new THREE.Box3Helper(box.expandByScalar(bounds.x * 0.003), new THREE.Color('#ffd879'));
  }, [picked, model, bounds]);
  useEffect(() => {
    invalidate();
    return () => outline?.dispose();
  }, [outline, invalidate]);

  return (
    <>
      <primitive
        object={model}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          if (e.delta > 6) return;
          // Raycasts still hit hidden parts, so take the first visible one.
          const hit = e.intersections.find(({ object }) => {
            for (let o: THREE.Object3D | null = object; o; o = o.parent) if (!o.visible) return false;
            return true;
          });
          e.stopPropagation();
          onPick(partOf(hit?.object ?? null));
        }}
      />
      {outline && <primitive object={outline} />}
      {/* The wheel and vertical swipes stay with the page. Zoom has its own buttons. */}
      <OrbitControls ref={controls} makeDefault enablePan={false} enableZoom={false} minDistance={bounds.x * 0.25} maxDistance={bounds.x * 4} />
    </>
  );
}
