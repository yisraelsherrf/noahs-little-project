// Hand-built low-poly pieces (houses, trees, benches, the lighthouse...).
//
// Everything is drawn into a Batch: each piece is just shapes with a colour,
// and at the end the batch merges them into a couple of meshes. That keeps the
// whole town to a handful of draw calls, so it runs smoothly on phones.
//
// These are stand-ins until the Kenney model packs arrive; the layout and
// colliders stay the same when the real models are swapped in.

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Collider } from './level';
import { rng } from '../core/noise';

export type Kind = 'solid' | 'glow';

interface ShapeOpts {
  rx?: number;
  ry?: number;
  rz?: number;
  sx?: number;
  sy?: number;
  sz?: number;
  kind?: Kind;
  /** random per-face brightness variation, e.g. 0.15 */
  jitter?: number;
}

const tmpQ = new THREE.Quaternion();
const tmpE = new THREE.Euler();

export class Batch {
  private parts: Record<Kind, THREE.BufferGeometry[]> = { solid: [], glow: [] };
  private m = new THREE.Matrix4();
  private stack: THREE.Matrix4[] = [];
  private rand = rng(7);

  /** Move the drawing origin (nested); pair with pop(). */
  push(x: number, y: number, z: number, ry = 0, s = 1) {
    this.stack.push(this.m.clone());
    const t = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      tmpQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry),
      new THREE.Vector3(s, s, s),
    );
    this.m.multiply(t);
  }

  pop() {
    this.m = this.stack.pop() ?? new THREE.Matrix4();
  }

  /** The current origin's transform applied to a local point. */
  world(x: number, y: number, z: number) {
    return new THREE.Vector3(x, y, z).applyMatrix4(this.m);
  }

  shape(geo: THREE.BufferGeometry, color: THREE.ColorRepresentation, x: number, y: number, z: number, o: ShapeOpts = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    geo.dispose();
    for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
    if (!g.attributes.normal) g.computeVertexNormals();
    const local = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      tmpQ.setFromEuler(tmpE.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0)),
      new THREE.Vector3(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1),
    );
    g.applyMatrix4(this.m.clone().multiply(local));
    const c = new THREE.Color(color);
    const n = g.attributes.position.count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 3) {
      const k = o.jitter ? 1 + (this.rand() - 0.5) * o.jitter : 1;
      for (let j = 0; j < 3 && i + j < n; j++) {
        arr[(i + j) * 3] = c.r * k;
        arr[(i + j) * 3 + 1] = c.g * k;
        arr[(i + j) * 3 + 2] = c.b * k;
      }
    }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    this.parts[o.kind ?? 'solid'].push(g);
    return g;
  }

  box(w: number, h: number, d: number, color: THREE.ColorRepresentation, x: number, y: number, z: number, o?: ShapeOpts) {
    return this.shape(new THREE.BoxGeometry(w, h, d), color, x, y, z, o);
  }

  /** Box with softly rounded edges (cushions, furniture). */
  soft(w: number, h: number, d: number, r: number, color: THREE.ColorRepresentation, x: number, y: number, z: number, o?: ShapeOpts) {
    return this.shape(new RoundedBoxGeometry(w, h, d, 2, r), color, x, y, z, o);
  }

  cyl(rTop: number, rBot: number, h: number, seg: number, color: THREE.ColorRepresentation, x: number, y: number, z: number, o?: ShapeOpts) {
    return this.shape(new THREE.CylinderGeometry(rTop, rBot, h, seg), color, x, y, z, o);
  }

  cone(r: number, h: number, seg: number, color: THREE.ColorRepresentation, x: number, y: number, z: number, o?: ShapeOpts) {
    return this.shape(new THREE.ConeGeometry(r, h, seg), color, x, y, z, o);
  }

  ball(r: number, color: THREE.ColorRepresentation, x: number, y: number, z: number, o?: ShapeOpts, detail = 0) {
    return this.shape(new THREE.IcosahedronGeometry(r, detail), color, x, y, z, o);
  }

  disc(r: number, seg: number, color: THREE.ColorRepresentation, x: number, y: number, z: number, o?: ShapeOpts) {
    return this.shape(new THREE.CircleGeometry(r, seg), color, x, y, z, { rx: -Math.PI / 2, ...o });
  }

  /** Merge everything into meshes. */
  build(mats: Record<Kind, THREE.Material>, opts: { castShadow?: boolean } = {}) {
    const group = new THREE.Group();
    for (const kind of ['solid', 'glow'] as Kind[]) {
      const list = this.parts[kind];
      if (!list.length) continue;
      const merged = mergeGeometries(list, false);
      for (const g of list) g.dispose();
      if (!merged) continue;
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, mats[kind]);
      mesh.castShadow = opts.castShadow !== false;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    this.parts = { solid: [], glow: [] };
    return group;
  }
}

export function makeMaterials(glowColor = 0xffc777) {
  return {
    solid: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92, metalness: 0 }),
    glow: new THREE.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      roughness: 0.25,
      metalness: 0,
      emissive: new THREE.Color(glowColor),
      emissiveIntensity: 0,
    }),
  };
}

/* ------------------------------------------------------------------ */
/* nature                                                              */
/* ------------------------------------------------------------------ */

const GREENS = [0x5fa86a, 0x4f9a5f, 0x67b46d];
const LEAFY = [0x79bf5f, 0x6cb558, 0x86c964, 0x9ccc5a];

export function pine(b: Batch, x: number, y: number, z: number, s = 1, seed = 0) {
  const r = rng(seed + 11);
  b.push(x, y, z, r() * Math.PI, s);
  b.cyl(0.12, 0.17, 0.9, 6, 0x8a5a3b, 0, 0.45, 0);
  const g = GREENS[Math.floor(r() * GREENS.length)];
  b.cone(1.15, 1.5, 7, g, 0, 1.45, 0, { jitter: 0.18 });
  b.cone(0.88, 1.25, 7, g, 0, 2.15, 0, { jitter: 0.18, ry: 0.4 });
  b.cone(0.58, 1.0, 7, g, 0, 2.8, 0, { jitter: 0.18, ry: 0.8 });
  b.pop();
}

export function roundTree(b: Batch, x: number, y: number, z: number, s = 1, seed = 0) {
  const r = rng(seed + 23);
  b.push(x, y, z, r() * Math.PI, s);
  b.cyl(0.13, 0.19, 1.3, 6, 0x8f6040, 0, 0.65, 0);
  const g = LEAFY[Math.floor(r() * LEAFY.length)];
  b.ball(1.05, g, 0, 1.95, 0, { sy: 0.88, jitter: 0.2 });
  b.ball(0.7, g, 0.55, 1.65, 0.3, { jitter: 0.2 });
  b.ball(0.6, g, -0.5, 2.2, -0.2, { jitter: 0.2 });
  b.pop();
}

export function blossomTree(b: Batch, x: number, y: number, z: number, s = 1, seed = 0) {
  const r = rng(seed + 31);
  b.push(x, y, z, r() * Math.PI, s);
  b.cyl(0.12, 0.18, 1.3, 6, 0x7d5238, 0, 0.65, 0);
  const g = [0xf4b6c8, 0xf7c5d3, 0xeeaabf][Math.floor(r() * 3)];
  b.ball(1.0, g, 0, 1.95, 0, { sy: 0.85, jitter: 0.16 });
  b.ball(0.65, g, 0.5, 1.7, 0.35, { jitter: 0.16 });
  b.ball(0.55, g, -0.45, 2.25, -0.2, { jitter: 0.16 });
  b.pop();
}

export function palm(b: Batch, x: number, y: number, z: number, s = 1, seed = 0) {
  const r = rng(seed + 41);
  const lean = 0.18 + r() * 0.2;
  b.push(x, y, z, r() * Math.PI * 2, s);
  let px = 0, py = 0;
  for (let i = 0; i < 6; i++) {
    const tilt = lean * (i / 5);
    b.cyl(0.13 - i * 0.008, 0.16 - i * 0.008, 0.62, 6, i % 2 ? 0xb0845a : 0x9c7350, px, py + 0.31, 0, { rz: -tilt });
    px += Math.sin(tilt) * 0.6;
    py += Math.cos(tilt) * 0.6;
  }
  const leaf = [0x4fa85c, 0x5cb563][Math.floor(r() * 2)];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + r() * 0.3;
    b.push(px, py, 0, a);
    b.box(0.36, 0.05, 1.7, leaf, 0, -0.25, 0.75, { rx: 0.42, jitter: 0.15 });
    b.pop();
  }
  b.ball(0.11, 0x6b4a2e, px + 0.1, py - 0.12, 0.05);
  b.ball(0.11, 0x6b4a2e, px - 0.08, py - 0.14, -0.08);
  b.pop();
}

export function bush(b: Batch, x: number, y: number, z: number, s = 1, seed = 0, flowers?: number) {
  const r = rng(seed + 53);
  b.push(x, y, z, r() * 3, s);
  const g = LEAFY[Math.floor(r() * LEAFY.length)];
  b.ball(0.55, g, 0, 0.38, 0, { sy: 0.78, jitter: 0.2 });
  b.ball(0.38, g, 0.42, 0.28, 0.12, { jitter: 0.2 });
  if (flowers !== undefined) {
    for (let i = 0; i < 6; i++) {
      const a = r() * Math.PI * 2;
      b.ball(0.07, flowers, Math.cos(a) * 0.42, 0.45 + r() * 0.2, Math.sin(a) * 0.36);
    }
  }
  b.pop();
}

export function rock(b: Batch, x: number, y: number, z: number, s = 1, seed = 0) {
  const r = rng(seed + 67);
  b.shape(new THREE.DodecahedronGeometry(0.6 * s, 0), [0xa7abb0, 0x9aa0a6, 0xb3b5b2][Math.floor(r() * 3)], x, y + 0.15 * s, z, {
    sy: 0.6 + r() * 0.3,
    ry: r() * 3,
    rx: r() * 0.3,
    jitter: 0.18,
  });
}

export function flowerPatch(b: Batch, x: number, y: number, z: number, color: number, seed = 0) {
  const r = rng(seed + 79);
  for (let i = 0; i < 7; i++) {
    const fx = x + (r() - 0.5) * 0.9, fz = z + (r() - 0.5) * 0.9;
    b.cyl(0.015, 0.015, 0.26, 3, 0x4f8f4a, fx, y + 0.13, fz);
    b.ball(0.075, i % 3 === 0 ? 0xfff3b0 : color, fx, y + 0.28, fz);
  }
}

/* ------------------------------------------------------------------ */
/* town furniture                                                      */
/* ------------------------------------------------------------------ */

export function bench(b: Batch, x: number, y: number, z: number, ry: number) {
  b.push(x, y, z, ry);
  const wood = 0xb9805a;
  for (let i = 0; i < 3; i++) b.box(1.7, 0.06, 0.13, i % 2 ? 0xc48a62 : wood, 0, 0.46, -0.16 + i * 0.16);
  b.box(1.7, 0.3, 0.06, wood, 0, 0.75, -0.26, { rx: -0.12 });
  for (const sx of [-0.7, 0.7]) {
    b.box(0.08, 0.46, 0.08, 0x44505c, sx, 0.23, 0.12);
    b.box(0.08, 0.85, 0.08, 0x44505c, sx, 0.42, -0.24);
  }
  b.pop();
}

export function lampPost(b: Batch, x: number, y: number, z: number) {
  b.cyl(0.18, 0.22, 0.25, 8, 0x3b4756, x, y + 0.12, z);
  b.cyl(0.06, 0.07, 2.5, 6, 0x3b4756, x, y + 1.4, z);
  b.cyl(0.16, 0.2, 0.42, 6, 0xfff1c9, x, y + 2.82, z, { kind: 'glow' });
  b.cone(0.3, 0.24, 6, 0x3b4756, x, y + 3.15, z);
}

export function fence(b: Batch, x0: number, z0: number, x1: number, z1: number, y: number, color = 0xf5efe6) {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(1, Math.round(len / 0.55));
  const ang = Math.atan2(x1 - x0, z1 - z0);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    b.box(0.09, 0.7, 0.09, color, x0 + (x1 - x0) * t, y + 0.35, z0 + (z1 - z0) * t, { ry: ang });
    b.cone(0.07, 0.12, 4, color, x0 + (x1 - x0) * t, y + 0.76, z0 + (z1 - z0) * t, { ry: ang + Math.PI / 4 });
  }
  for (const h of [0.25, 0.52]) b.box(0.05, 0.07, len, color, (x0 + x1) / 2, y + h, (z0 + z1) / 2, { ry: ang });
}

export function umbrella(b: Batch, x: number, y: number, z: number, color: number, ry = 0) {
  b.push(x, y, z, ry);
  b.cyl(0.03, 0.03, 2.2, 5, 0xf2efe8, 0, 1.1, 0, { rz: 0.12 });
  b.cone(1.25, 0.5, 8, color, 0.14, 2.25, 0, { jitter: 0.08 });
  b.box(0.9, 0.03, 1.8, 0xffffff, 0.9, 0.02, 0.4);
  b.box(0.9, 0.031, 0.35, color, 0.9, 0.025, 0.4);
  b.pop();
}

export function crate(b: Batch, x: number, y: number, z: number, s = 0.55, ry = 0) {
  b.box(s, s, s, 0xb98b5c, x, y + s / 2, z, { ry });
  b.box(s * 1.02, s * 0.12, s * 1.02, 0x9a7048, x, y + s * 0.85, z, { ry });
}

export function barrel(b: Batch, x: number, y: number, z: number) {
  b.cyl(0.28, 0.28, 0.75, 9, 0xa06d45, x, y + 0.375, z);
  b.cyl(0.29, 0.29, 0.06, 9, 0x55524f, x, y + 0.2, z);
  b.cyl(0.29, 0.29, 0.06, 9, 0x55524f, x, y + 0.6, z);
}

export function mailbox(b: Batch, x: number, y: number, z: number, ry = 0) {
  b.push(x, y, z, ry);
  b.box(0.08, 0.95, 0.08, 0xf5efe6, 0, 0.47, 0);
  b.soft(0.3, 0.28, 0.48, 0.08, 0x6c9bd2, 0, 1.05, 0);
  b.box(0.03, 0.18, 0.08, 0xe25d5d, 0.17, 1.15, -0.1);
  b.pop();
}

/* ------------------------------------------------------------------ */
/* buildings                                                           */
/* ------------------------------------------------------------------ */

export interface HouseOpts {
  x: number;
  z: number;
  y: number;
  /** quarter turns; 0 = door faces south (+z, toward the camera) */
  rot: 0 | 1 | 2 | 3;
  w: number;
  d: number;
  h: number;
  wall: number;
  roof: number;
  trim?: number;
  door?: number;
  stories?: 1 | 2;
  porch?: boolean;
  awning?: number;
  chimney?: boolean;
  shutters?: number;
  flowerBoxes?: boolean;
}

export interface Built {
  collider: Collider;
  /** where to stand to use the door (world) */
  door: THREE.Vector3;
  /** a nice point above the roof for the name label (world) */
  top: THREE.Vector3;
}

function footprint(x: number, z: number, rot: number, w: number, d: number, pad = 0.15): Collider {
  const sw = rot % 2 ? d : w, sd = rot % 2 ? w : d;
  return { kind: 'box', minX: x - sw / 2 - pad, maxX: x + sw / 2 + pad, minZ: z - sd / 2 - pad, maxZ: z + sd / 2 + pad };
}

function windowAt(b: Batch, lx: number, ly: number, lz: number, ry: number, trim: number, shutters?: number, box?: boolean) {
  b.push(lx, ly, lz, ry);
  b.box(1.0, 1.04, 0.05, trim, 0, 0, 0.01);
  b.box(0.8, 0.84, 0.06, 0x9fc4d8, 0, 0, 0.03, { kind: 'glow' });
  b.box(0.06, 0.84, 0.07, trim, 0, 0, 0.05);
  b.box(0.8, 0.06, 0.07, trim, 0, 0, 0.05);
  b.box(1.1, 0.07, 0.2, trim, 0, -0.55, 0.08);
  if (shutters !== undefined) {
    b.box(0.3, 0.98, 0.05, shutters, -0.68, 0, 0.03);
    b.box(0.3, 0.98, 0.05, shutters, 0.68, 0, 0.03);
  }
  if (box) {
    b.box(0.95, 0.2, 0.24, 0x9b6a45, 0, -0.7, 0.14);
    const cols = [0xff8fa3, 0xffd166, 0xf7a1c4, 0xff9f68];
    for (let i = 0; i < 4; i++) b.ball(0.09, cols[i], -0.33 + i * 0.22, -0.55, 0.15);
    for (let i = 0; i < 3; i++) b.ball(0.08, 0x5fa85a, -0.22 + i * 0.22, -0.58, 0.1);
  }
  b.pop();
}

export function house(b: Batch, o: HouseOpts): Built {
  const trim = o.trim ?? 0xfaf6ef;
  const stories = o.stories ?? 1;
  const base = 0.3;
  const h = o.h;
  const top = base + h;
  const rh = o.d * 0.42;
  const oh = 0.38;
  const ry = (o.rot * Math.PI) / 2;
  b.push(o.x, o.y, o.z, ry);

  b.box(o.w + 0.3, base, o.d + 0.3, 0xd2c8b8, 0, base / 2, 0, { jitter: 0.05 });
  b.box(o.w, h, o.d, o.wall, 0, base + h / 2, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.16, h, 0.16, trim, (sx * o.w) / 2, base + h / 2, (sz * o.d) / 2);
  b.box(o.w + 0.12, 0.12, o.d + 0.12, trim, 0, top, 0);
  if (stories === 2) b.box(o.w + 0.06, 0.1, o.d + 0.06, trim, 0, base + h / 2, 0);

  // gable ends (triangles) and the two roof slopes
  const tri = new THREE.Shape();
  tri.moveTo(-o.d / 2, 0);
  tri.lineTo(o.d / 2, 0);
  tri.lineTo(0, rh);
  tri.closePath();
  const gable = new THREE.ExtrudeGeometry(tri, { depth: o.w, bevelEnabled: false });
  gable.translate(0, 0, -o.w / 2);
  gable.rotateY(Math.PI / 2);
  b.shape(gable, o.wall, 0, top + 0.06, 0);
  const a = Math.atan2(rh, o.d / 2);
  const run = o.d / 2 + oh;
  const L = run / Math.cos(a);
  const t = 0.18;
  for (const side of [1, -1]) {
    const cz = side * (run / 2) + Math.sin(a) * (t / 2) * side;
    const cy = top + 0.06 + rh - (run / 2) * Math.tan(a) + Math.cos(a) * (t / 2);
    b.box(o.w + 0.6, t, L, o.roof, 0, cy, cz, { rx: side * a, jitter: 0.06 });
  }
  b.box(o.w + 0.66, 0.16, 0.26, new THREE.Color(o.roof).multiplyScalar(0.8), 0, top + 0.06 + rh + 0.06, 0);
  if (o.chimney) {
    b.box(0.5, 1.4, 0.5, 0xb8705a, o.w * 0.28, top + rh * 0.55, -o.d * 0.2, { jitter: 0.08 });
    b.box(0.62, 0.12, 0.62, 0x8f5848, o.w * 0.28, top + rh * 0.55 + 0.72, -o.d * 0.2);
  }

  // front door
  const doorColor = o.door ?? 0x8a5a3b;
  const fz = o.d / 2;
  b.box(1.18, 1.98, 0.06, trim, 0, base + 0.99, fz + 0.02);
  b.box(0.96, 1.8, 0.08, doorColor, 0, base + 0.9, fz + 0.04);
  b.box(0.7, 0.4, 0.09, 0xbfe0ea, 0, base + 1.4, fz + 0.05, { kind: 'glow' });
  b.ball(0.05, 0xf3c969, 0.32, base + 0.85, fz + 0.1);
  if (!o.porch) b.box(1.5, 0.16, 0.55, 0xc9bfae, 0, 0.08, fz + 0.15 + 0.28);
  if (o.awning !== undefined) {
    b.box(1.7, 0.08, 0.9, o.awning, 0, base + 2.15, fz + 0.4, { rx: 0.3 });
    for (let i = 0; i < 5; i++) b.box(0.34, 0.14, 0.04, i % 2 ? 0xffffff : o.awning, -0.68 + i * 0.34, base + 1.98, fz + 0.84);
  }

  // windows
  const rows = stories === 2 ? [base + h * 0.27, base + h * 0.74] : [base + h * 0.55];
  rows.forEach((wy, row) => {
    const xs = o.w >= 3.4 ? [-(o.w / 2 - 0.95), o.w / 2 - 0.95] : [];
    if (row === 1) xs.push(0);
    for (const wx of xs) windowAt(b, wx, wy, fz, 0, trim, o.shutters, o.flowerBoxes && row === 0);
    for (const side of [-1, 1]) windowAt(b, (side * o.w) / 2, wy, 0, (side * Math.PI) / 2, trim, o.shutters, false);
  });

  if (o.porch) {
    const pw = o.w * 0.85;
    b.box(pw, 0.14, 1.6, 0xc49a6c, 0, base - 0.05, fz + 0.8, { jitter: 0.05 });
    for (let i = 0; i < 9; i++) b.box(0.02, 0.15, 1.6, 0xa77f56, -pw / 2 + (pw / 9) * (i + 0.5), base - 0.04, fz + 0.8);
    for (const sx of [-1, 1]) {
      b.box(0.14, 2.1, 0.14, trim, (sx * pw) / 2 - sx * 0.1, base + 1.05, fz + 1.5);
    }
    b.box(pw + 0.3, 0.12, 1.9, o.roof, 0, base + 2.2, fz + 0.85, { rx: 0.12 });
    // little railing either side of the steps
    for (const sx of [-1, 1]) {
      const x0 = (sx * pw) / 2 - sx * 0.1;
      const x1 = sx * 0.75;
      b.box(Math.abs(x1 - x0), 0.06, 0.06, trim, (x0 + x1) / 2, base + 0.75, fz + 1.5);
      for (let i = 0; i <= 3; i++) b.box(0.05, 0.7, 0.05, trim, x0 + ((x1 - x0) * i) / 3, base + 0.38, fz + 1.5);
    }
    b.box(1.4, 0.12, 0.5, 0xc49a6c, 0, 0.1, fz + 1.85);
  }

  const doorLocal = new THREE.Vector3(0, 0, fz + (o.porch ? 2.4 : 1.1));
  const door = b.world(doorLocal.x, 0, doorLocal.z);
  const topPt = b.world(0, top + rh + 1.0, 0);
  b.pop();
  const extra = o.porch ? 1.7 : 0;
  const col = footprint(o.x, o.z, o.rot, o.w, o.d);
  // porches extend the footprint toward the door side
  if (extra && o.rot === 0 && col.kind === "box") col.maxZ += extra - 0.3;
  return { collider: col, door, top: topPt };
}

export interface LighthouseBuilt {
  collider: Collider;
  door: THREE.Vector3;
  lamp: THREE.Vector3;
  top: THREE.Vector3;
}

export function lighthouse(b: Batch, x: number, y: number, z: number): LighthouseBuilt {
  b.push(x, y, z);
  b.cyl(2.0, 2.2, 0.6, 12, 0xbdb6aa, 0, 0.3, 0, { jitter: 0.06 });
  const segs = 6;
  const segH = 1.05;
  for (let i = 0; i < segs; i++) {
    const r0 = 1.5 - i * 0.075, r1 = 1.5 - (i + 1) * 0.075;
    b.cyl(r1, r0, segH, 14, i % 2 ? 0xd9534f : 0xf6f2ea, 0, 0.6 + segH * (i + 0.5), 0);
  }
  const gy = 0.6 + segH * segs;
  b.cyl(1.45, 1.3, 0.18, 14, 0x3d4a57, 0, gy + 0.09, 0);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    b.box(0.05, 0.55, 0.05, 0x3d4a57, Math.cos(a) * 1.35, gy + 0.45, Math.sin(a) * 1.35);
  }
  b.shape(new THREE.TorusGeometry(1.35, 0.035, 4, 20), 0x3d4a57, 0, gy + 0.72, 0, { rx: Math.PI / 2 });
  b.cyl(0.8, 0.8, 1.0, 10, 0xfff3c4, 0, gy + 0.7, 0, { kind: 'glow' });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    b.box(0.07, 1.0, 0.07, 0x3d4a57, Math.cos(a) * 0.82, gy + 0.7, Math.sin(a) * 0.82);
  }
  b.cone(1.0, 0.85, 10, 0xd9534f, 0, gy + 1.62, 0);
  b.ball(0.13, 0x3d4a57, 0, gy + 2.1, 0);
  // door and little windows facing the town
  b.box(0.9, 1.6, 0.2, 0x5b6b7a, 0, 1.4, 1.42);
  b.box(1.1, 0.12, 0.25, 0xf6f2ea, 0, 2.25, 1.44);
  b.box(1.4, 0.18, 0.7, 0xbdb6aa, 0, 0.62, 1.75);
  for (const [i, sy] of [[1, 3.3], [3, 5.4]] as const) {
    const r = 1.5 - i * 0.075 - 0.04;
    b.box(0.4, 0.55, 0.12, 0xa9d6e5, 0, sy, r, { kind: 'glow' });
  }
  const door = b.world(0, 0, 2.7);
  const lamp = b.world(0, gy + 0.7, 0);
  const top = b.world(0, gy + 3.0, 0);
  b.pop();
  return { collider: { kind: 'circle', x, z, r: 2.1 }, door, lamp, top };
}
