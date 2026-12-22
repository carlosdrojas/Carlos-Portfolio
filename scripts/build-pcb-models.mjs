// Turns a KiCad board into a small .glb plus render stills for the project pages.
//   KICAD_CLI=/path/to/kicad-cli KICAD_MODELS=/path/to/3dmodels node scripts/build-pcb-models.mjs <name> <board.kicad_pcb>
// The board files are private, so this only runs where they exist. Outputs go to public/models/pcb/.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, joinPrimitives, meshopt, prune, simplify, weld } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const [name, board] = process.argv.slice(2);
const { KICAD_CLI: cli, KICAD_MODELS: models } = process.env;
if (!name || !board || !cli || !models) throw new Error('See the usage comment at the top of this file.');

// Library parts whose 3D model isn't in the KiCad install, mapped to the closest one that is.
const SWAPS = [
  [/[^"]*C_Disc_D10\.5mm_W5\.0mm_P5\.00mm\.step/g, 'Capacitor_THT.3dshapes/C_Disc_D5.0mm_W2.5mm_P5.00mm.step'],
  [/[^"]*(ABM3-16\.000MHZ[^"]*)/g, 'Crystal.3dshapes/Crystal_SMD_5032-2Pin_5.0x3.2mm.step'],
  [/[^"]*(AD5300BRMZ\.stp)/g, 'Package_SO.3dshapes/VSSOP-8_3x3mm_P0.65mm.step'],
  [/[^"]*(AD8542ARZ\.stp)/g, 'Package_SO.3dshapes/SOIC-8_3.9x4.9mm_P1.27mm.step'],
  [/[^"]*Package_SO\.3dshapes\/SO-8_3\.9x4\.9mm_P1\.27mm\.\w+/g, 'Package_SO.3dshapes/SOIC-8_3.9x4.9mm_P1.27mm.step'],
];
// Simple blocks for parts with no usable model: [ref, center x, center y, width, depth, height, lift, color] in board mm.
const BLOCKS = {
  pingpong: [
    ['U1', 108, 70, 8.1, 3, 1, 0.1, '#17181b'],
    ['U4', 148, 78, 34, 56, 1.6, 9, '#1b3a6b'],
    ['U4', 148, 75, 30, 38, 2.4, 10.6, '#0d1016'],
    ['SW4', 72, 62, 7, 13, 9, 0, '#2b2d33'],
    ...[['J1', 43.96, 37], ['J2', 55.96, 37]].map(([r, x, y]) => [r, x - 2, y, 8, 9, 7, 0, '#e8e2d0']),
    ...[['J9', 37, 66.04], ['J10', 37, 82.04], ['J23', 37, 114]].map(([r, x, y]) => [r, x, y - 2, 9, 8, 7, 0, '#e8e2d0']),
  ],
  siggen: [
    ['U3', 102.19, 64.5, 3, 8.1, 1, 0.1, '#17181b'],
    ['J5', 90.5, 40.3, 7.5, 5, 2.5, 0, '#b9bdc4'],
    ['RV1', 154.95, 48, 10, 11, 7, 0, '#2f6fb5'],
  ],
  buck: [['L1', 133.6, 66.4, 12, 12, 14, 0, '#2a2c31']],
  invaders: [
    ['U1', 107, 74, 56, 34, 1.6, 9, '#1b3a6b', 90],
    ['U1', 107, 71, 44, 28, 2.4, 10.6, '#0d1016', 90],
    ['J1', 66, 107, 17, 17, 10, 0, '#2b2d33'],
    ['J1', 66, 107, 9, 9, 8, 10, '#17181b'],
    ['J8', 141, 105, 17, 17, 10, 0, '#2b2d33'],
    ['J8', 141, 105, 9, 9, 8, 10, '#17181b'],
    ['RV1', 105, 119, 35, 9, 7, 0, '#3a3d45'],
    ['RV1', 110, 119, 4, 4, 9, 7, '#e8e2d0'],
  ],
};

const temp = mkdtempSync(join(tmpdir(), 'pcb-'));
try {
  cpSync(dirname(board), temp, { recursive: true });
  const file = join(temp, basename(board));
  let text = readFileSync(file, 'utf8');
  for (const [pattern, to] of SWAPS) text = text.replace(pattern, '${KICAD10_3DMODEL_DIR}/' + to);
  text = text.replace(/\$\{(KICAD\d*|KISYS)_?3D?MODEL_DIR\}|\$\{KISYS3DMOD\}/g, '${KICAD10_3DMODEL_DIR}').replace(/(3dshapes\/[^"]+)\.wrl/g, '$1.step');
  writeFileSync(file, text);

  const parts = {};
  for (const block of text.split(/\n\t?(?=\(footprint )/).slice(1)) {
    const ref = block.match(/\(property "Reference" "([^"]*)"/)?.[1];
    const value = block.match(/\(property "Value" "([^"]*)"/)?.[1];
    const at = block.match(/\(at ([\d.-]+) ([\d.-]+)/);
    if (ref && at) parts[ref] = { value, x: +at[1], y: +at[2] };
  }

  const env = { ...process.env, KICAD10_3DMODEL_DIR: models };
  const run = (...args) => execFileSync(cli, args, { env, stdio: 'pipe' });
  const raw = join(temp, 'raw.glb');
  run('pcb', 'export', 'glb', '--subst-models', '--include-tracks', '--include-pads', '--include-zones', '--include-silkscreen', '--include-soldermask', '--user-origin', '0x0mm', '--force', '-o', raw, file);

  await MeshoptEncoder.ready;
  await MeshoptSimplifier.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
  const doc = await io.read(raw);
  const root = doc.getRoot();
  const buffer = root.listBuffers()[0];
  const scene = root.listScenes()[0];
  const top = scene.listChildren()[0];
  for (const node of root.listNodes()) {
    const part = parts[node.getName()];
    if (part) node.setExtras({ ref: node.getName(), value: part.value });
  }

  // KiCad's glTF is in meters with +y up, x to the right and z toward the bottom of the board.
  const srgb = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
  const TOP = 0.0016;
  for (const [ref, x, y, w, d, h, lift, color] of BLOCKS[name] ?? []) {
    const p = [];
    const n = [];
    const idx = [];
    const [X, Y, Z] = [w / 2000, h / 1000, d / 2000];
    const faces = [
      [[0, 1, 0], [[-X, Y, Z], [X, Y, Z], [X, Y, -Z], [-X, Y, -Z]]],
      [[0, 0, 1], [[-X, 0, Z], [X, 0, Z], [X, Y, Z], [-X, Y, Z]]],
      [[0, 0, -1], [[X, 0, -Z], [-X, 0, -Z], [-X, Y, -Z], [X, Y, -Z]]],
      [[1, 0, 0], [[X, 0, Z], [X, 0, -Z], [X, Y, -Z], [X, Y, Z]]],
      [[-1, 0, 0], [[-X, 0, -Z], [-X, 0, Z], [-X, Y, Z], [-X, Y, -Z]]],
      [[0, -1, 0], [[-X, 0, -Z], [X, 0, -Z], [X, 0, Z], [-X, 0, Z]]],
    ];
    faces.forEach(([normal, corners], i) => {
      corners.forEach((c) => { p.push(...c); n.push(...normal); });
      idx.push(...[0, 1, 2, 0, 2, 3].map((k) => k + i * 4));
    });
    const acc = (type, array) => doc.createAccessor().setType(type).setArray(array).setBuffer(buffer);
    const material = doc.createMaterial(ref + color).setBaseColorFactor([...srgb(color), 1]).setRoughnessFactor(0.6).setMetallicFactor(0);
    const prim = doc.createPrimitive().setIndices(acc('SCALAR', new Uint16Array(idx))).setAttribute('POSITION', acc('VEC3', new Float32Array(p))).setAttribute('NORMAL', acc('VEC3', new Float32Array(n))).setMaterial(material);
    const node = doc.createNode(ref + '-block').setMesh(doc.createMesh().addPrimitive(prim)).setTranslation([x / 1000, TOP + lift / 1000, y / 1000]).setExtras({ ref, value: parts[ref]?.value, simplified: true });
    top.addChild(node);
  }

  // KiCad writes every pad and trace as its own primitive. Merge them by material.
  const merge = () => {
    for (const mesh of root.listMeshes()) {
      const groups = new Map();
      for (const prim of mesh.listPrimitives()) {
        for (const semantic of prim.listSemantics()) if (semantic !== 'POSITION' && semantic !== 'NORMAL') prim.setAttribute(semantic, null);
        const key = prim.getMaterial();
        groups.set(key, [...(groups.get(key) ?? []), prim]);
      }
      for (const prims of groups.values()) {
        if (prims.length < 2) continue;
        const joined = joinPrimitives(prims);
        prims.forEach((prim) => prim.dispose());
        mesh.addPrimitive(joined);
      }
    }
  };
  await doc.transform(dedup(), merge, weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 0.3, error: 0.0004 }), prune({ keepExtras: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  mkdirSync('public/models/pcb', { recursive: true });
  const out = `public/models/pcb/${name}.glb`;
  await io.write(out, doc);
  console.log(name, 'raw', (statSync(raw).size / 1e6).toFixed(1), 'MB ->', (statSync(out).size / 1e3).toFixed(0), 'KB;', Object.keys(parts).length, 'footprints');
} finally {
  rmSync(temp, { recursive: true, force: true });
}
