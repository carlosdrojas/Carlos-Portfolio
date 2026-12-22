// Turns the ping-pong machine's CAD scene (boxes, cylinders, spheres, tubes in mm, z up) into a .glb.
//   node scripts/build-machine-model.mjs <scene.json>
import { readFileSync, statSync } from 'node:fs';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt, weld } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';

const { prims } = JSON.parse(readFileSync(process.argv[2], 'utf8'));
// The laser sensors in this scene were replaced by two infrared sensors before the final build.
const SKIP = /TF-Luna|Zip ties/;
const v = (a) => new THREE.Vector3(...a);
function geometry(p) {
  if (p.t === 'box') {
    const x = v(p.ax).normalize();
    const y = v(p.ay).normalize();
    return new THREE.BoxGeometry(...p.s).applyMatrix4(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)).setPosition(...p.c));
  }
  if (p.t === 'sph') return new THREE.SphereGeometry(p.r, 14, 10).translate(...p.c);
  if (p.t === 'tube') return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.pts.map(v)), Math.min(40, p.pts.length * 3), p.r, 5, false);
  const a = v(p.a);
  const b = v(p.b);
  const dir = b.clone().sub(a);
  const sides = p.r < 1.5 ? 5 : p.r < 6 ? 10 : 22;
  return new THREE.CylinderGeometry(p.r2, p.r, dir.length(), sides)
    .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()))
    .translate(...a.clone().add(b).multiplyScalar(0.5).toArray());
}
const groups = new Map();
for (const p of prims) {
  if (SKIP.test(p.comp) || SKIP.test(p.part)) continue;
  const comp = p.comp.split('/')[0];
  const key = [comp, p.color, (p.opacity ?? 1).toFixed(2)].join('|');
  const g = geometry(p).toNonIndexed();
  g.deleteAttribute('uv');
  groups.set(key, [...(groups.get(key) ?? []), g]);
}
const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene();
const nodes = new Map();
const toGl = new THREE.Matrix4().makeRotationX(-Math.PI / 2).scale(new THREE.Vector3(0.001, 0.001, 0.001));
for (const [key, list] of groups) {
  const [comp, color, opacity] = key.split('|');
  const g = mergeGeometries(list).applyMatrix4(toGl);
  const c = new THREE.Color(color);
  const material = doc.createMaterial(key).setBaseColorFactor([c.r, c.g, c.b, +opacity]).setRoughnessFactor(0.7).setMetallicFactor(0).setAlphaMode(+opacity < 1 ? 'BLEND' : 'OPAQUE');
  const attribute = (name) => doc.createAccessor().setType('VEC3').setArray(new Float32Array(g.getAttribute(name).array)).setBuffer(buffer);
  if (!nodes.has(comp)) {
    const node = doc.createNode(comp).setMesh(doc.createMesh(comp)).setExtras({ ref: comp });
    nodes.set(comp, node);
    scene.addChild(node);
  }
  nodes.get(comp).getMesh().addPrimitive(doc.createPrimitive().setAttribute('POSITION', attribute('position')).setAttribute('NORMAL', attribute('normal')).setMaterial(material));
}
await MeshoptEncoder.ready;
await doc.transform(weld(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
const out = 'public/models/pcb/machine.glb';
await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).write(out, doc);
console.log((statSync(out).size / 1e3).toFixed(0), 'KB', [...nodes.keys()].join(', '));
