// The seaside town: a little island with a sandy beach to the south, a
// boardwalk and dock, a plaza with a fountain, the beach house up the path,
// the café, cinema, post office and arcade, and the lighthouse on its hill.
//
// Coordinates: x = east, z = south (toward the camera), y = up. Metres.

import * as THREE from 'three';
import type { Collider, Interactable, Level, Spawn } from './level';
import {
  Batch, makeMaterials, house, lighthouse, pine, roundTree, blossomTree, palm, bush, rock,
  flowerPatch, bench, lampPost, fence, umbrella, crate, barrel, mailbox,
} from './builders';
import { makeTerrain, pathRibbon } from './terrain';
import { makeWater } from './water';
import { makeSky, moodAt, type Mood } from './sky';
import { model } from '../core/assets';
import { noise, rng, smoothstep, lerp } from '../core/noise';

export interface Label {
  text: string;
  pos: THREE.Vector3;
}

export interface Hooks {
  enterHouse: () => void;
  toast: (msg: string) => void;
  sit: (seat: THREE.Vector3, facing: number) => void;
}

const SIZE = 130;
const TOWN_Y = 0.7;
const DOCK_Y = 0.78;
const LIGHTHOUSE = { x: 19, z: -16 };

/* ---------------- the island's shape ---------------- */

function coast(x: number, z: number) {
  const ex = x / 27, ez = (z + 3) / 21;
  const r = Math.hypot(ex, ez);
  const th = Math.atan2(ez, ex);
  const wob = 1 + 0.06 * Math.sin(3 * th + 1) + 0.04 * Math.sin(5 * th + 2) + 0.03 * Math.sin(7 * th);
  const s = r / wob;
  const south = Math.sin(th); // +1 facing the beach
  return { dc: (1 - s) * 22, south };
}

function inBoardwalk(x: number, z: number) {
  return (Math.abs(x) < 1.25 && z > 10.4 && z < 25) || (Math.abs(x) < 3.2 && z > 21.6 && z < 25);
}

function baseHeight(x: number, z: number) {
  const { dc, south } = coast(x, z);
  const beachW = lerp(2.2, 6.2, smoothstep(-0.1, 0.9, south));
  let h: number;
  if (dc < 0) h = Math.max(-5, 0.05 + dc * 0.45);
  else if (dc < beachW) h = 0.05 + 0.42 * smoothstep(0, beachW, dc);
  else h = 0.47 + (TOWN_Y - 0.47) * smoothstep(beachW, beachW + 2.5, dc);
  if (dc > beachW) {
    // the lighthouse hill, with a gentle slope on the town side
    const d = Math.hypot(x - LIGHTHOUSE.x, z - LIGHTHOUSE.z);
    h += 2.6 * smoothstep(9, 3.2, d);
    // soft rolling grass away from the streets
    const away = smoothstep(14, 20, Math.hypot(x, z + 2));
    h += (noise(x * 0.25, z * 0.25) - 0.5) * 0.5 * away;
  }
  return h;
}

export function townHeight(x: number, z: number) {
  if (inBoardwalk(x, z)) return DOCK_Y;
  return baseHeight(x, z);
}

/* ---------------- the level ---------------- */

export async function createOutdoor(hooks: Hooks): Promise<Level & { labels: Label[]; applyMood(m: Mood): void }> {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xcfeaff, 70, 230);
  const colliders: Collider[] = [];
  const interactables: Interactable[] = [];
  const labels: Label[] = [];
  const ground: THREE.Object3D[] = [];
  const mats = makeMaterials();

  /* lights */
  const hemi = new THREE.HemisphereLight(0xcde6ff, 0x9a8f78, 1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -22;
  sc.right = 22;
  sc.top = 22;
  sc.bottom = -22;
  sc.near = 1;
  sc.far = 90;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  /* sky + sea + land */
  const sky = makeSky();
  scene.add(sky.group);
  const water = makeWater(baseHeight, SIZE);
  scene.add(water.mesh);

  const terrain = makeTerrain(
    baseHeight,
    (x, z, h, slope, out) => {
      const { dc, south } = coast(x, z);
      const beachW = lerp(2.2, 6.2, smoothstep(-0.1, 0.9, south));
      const v = (noise(x * 0.9, z * 0.9) - 0.5) * 0.08 + (Math.sin(x * 12.9 + z * 78.2) * 0.5) * 0.03;
      if (h < -0.15) out.setRGB(0.78 + v, 0.68 + v, 0.48 + v).convertSRGBToLinear();
      else if (dc < beachW + 0.3 && h < 0.52) {
        if (h < 0.16) out.set(0xe2c98f);
        else out.set(0xf4e0ae);
        out.offsetHSL(0, 0, v);
      } else if (slope > 0.35) out.set(0x9b9a8e).offsetHSL(0, 0, v);
      else {
        out.set(h > 1.4 ? 0x8fc663 : 0x86c35f);
        out.offsetHSL(v * 0.4, 0, v);
      }
    },
    SIZE,
    104,
  );
  scene.add(terrain);
  ground.push(terrain);

  const b = new Batch();
  const r = rng(2024);

  /* ---------- streets ---------- */
  const stone = 0xe8dcc6;
  const dirt = 0xd9c39a;
  // plaza
  b.disc(5.2, 28, 0xd6c8ae, 0, TOWN_Y + 0.03, 0);
  b.disc(4.6, 28, 0xebe0cb, 0, TOWN_Y + 0.04, 0, { jitter: 0.07 });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    b.box(0.5, 0.06, 0.25, 0xcdbd9f, Math.cos(a) * 4.9, TOWN_Y + 0.05, Math.sin(a) * 4.9, { ry: -a });
  }
  const H = townHeight;
  pathRibbon(b, [[0, -4.4], [0, -10]], 2.4, stone, H);                  // to the beach house
  pathRibbon(b, [[-4.4, -0.6], [-10.6, -1.6]], 2.2, stone, H);          // to the café
  pathRibbon(b, [[4.4, -0.6], [10.6, -1.6]], 2.2, stone, H);            // to the cinema
  pathRibbon(b, [[0, 4.4], [0, 10.6]], 2.4, stone, H);                  // down to the boardwalk
  pathRibbon(b, [[-12, 6.8], [-3, 6.8], [3, 6.8], [12, 6.8]], 2.0, stone, H); // the lower street
  pathRibbon(b, [[10.6, -1.6], [13.5, -6], [15.8, -11.5], [18.2, -13.2]], 1.5, dirt, H); // up the hill

  /* ---------- the beach house (north, up the path) ---------- */
  const bh = house(b, {
    x: 0, z: -14.2, y: TOWN_Y, rot: 0, w: 6.4, d: 4.8, h: 2.7, stories: 1,
    wall: 0xf7e6c4, roof: 0x5f8fbf, trim: 0xffffff, door: 0x6fa7c9,
    porch: true, chimney: true, shutters: 0x7fb3d5, flowerBoxes: true,
  });
  colliders.push(bh.collider);
  labels.push({ text: 'Beach house', pos: bh.top });
  interactables.push({
    id: 'house-door', label: 'Go inside', pos: bh.door.clone(), radius: 1.6, approach: bh.door.clone(),
    action: hooks.enterHouse,
  });
  // the garden: picket fence, mailbox, flowers
  fence(b, -5.2, -10.3, -1.4, -10.3, TOWN_Y);
  fence(b, 1.4, -10.3, 5.2, -10.3, TOWN_Y);
  fence(b, -5.2, -10.3, -5.2, -16.5, TOWN_Y);
  fence(b, 5.2, -10.3, 5.2, -16.5, TOWN_Y);
  colliders.push({ kind: 'box', minX: -5.3, maxX: -1.35, minZ: -10.45, maxZ: -10.15 });
  colliders.push({ kind: 'box', minX: 1.35, maxX: 5.3, minZ: -10.45, maxZ: -10.15 });
  colliders.push({ kind: 'box', minX: -5.35, maxX: -5.05, minZ: -16.6, maxZ: -10.2 });
  colliders.push({ kind: 'box', minX: 5.05, maxX: 5.35, minZ: -16.6, maxZ: -10.2 });
  mailbox(b, 1.9, TOWN_Y, -9.8, 0);
  colliders.push({ kind: 'circle', x: 1.9, z: -9.8, r: 0.25 });
  flowerPatch(b, -3.8, TOWN_Y, -11.2, 0xff8fab, 1);
  flowerPatch(b, -2.4, TOWN_Y, -11.4, 0xffc75f, 2);
  flowerPatch(b, 3.6, TOWN_Y, -11.2, 0xc3a6ff, 3);
  flowerPatch(b, 2.4, TOWN_Y, -11.5, 0xff8fab, 4);
  bush(b, -4.5, TOWN_Y, -12.6, 0.9, 5, 0xffa3c4);
  bush(b, 4.5, TOWN_Y, -12.6, 0.9, 6, 0xfff1a8);

  /* ---------- the café (west) ---------- */
  const cafe = house(b, {
    x: -13.6, z: -2.2, y: TOWN_Y, rot: 1, w: 5.2, d: 4.2, h: 2.6,
    wall: 0xf2b8a2, roof: 0x9b5d4a, trim: 0xfff7ee, door: 0x7a4b36, awning: 0xe76f6f, flowerBoxes: true,
  });
  colliders.push(cafe.collider);
  labels.push({ text: 'Café', pos: cafe.top });
  interactables.push({
    id: 'cafe', label: 'Café', pos: cafe.door.clone(), radius: 1.6, approach: cafe.door.clone(),
    action: () => hooks.toast('The café is getting ready. Opening soon ☕'),
  });
  // little outdoor tables
  for (const [tx, tz] of [[-9.6, 1.2], [-9.4, -5.2]] as const) {
    b.cyl(0.5, 0.5, 0.06, 10, 0xffffff, tx, TOWN_Y + 0.75, tz);
    b.cyl(0.05, 0.05, 0.75, 5, 0x44505c, tx, TOWN_Y + 0.37, tz);
    umbrellaSmall(b, tx, TOWN_Y, tz);
    colliders.push({ kind: 'circle', x: tx, z: tz, r: 0.6 });
  }

  /* ---------- the cinema (east) ---------- */
  const cinema = house(b, {
    x: 13.8, z: -2.0, y: TOWN_Y, rot: 3, w: 5.6, d: 4.6, h: 3.4, stories: 2,
    wall: 0xb9a6e0, roof: 0x4b3f72, trim: 0xfff4d6, door: 0x3d3466, awning: 0xffc857,
  });
  colliders.push(cinema.collider);
  labels.push({ text: 'Cinema', pos: cinema.top });
  interactables.push({
    id: 'cinema', label: 'Cinema', pos: cinema.door.clone(), radius: 1.6, approach: cinema.door.clone(),
    action: () => hooks.toast('Movie nights are coming soon 🍿'),
  });

  /* ---------- post office + arcade on the lower street ---------- */
  const post = house(b, {
    x: -8.2, z: 10.8, y: TOWN_Y, rot: 2, w: 4.6, d: 3.8, h: 2.6,
    wall: 0xa9d3f5, roof: 0x3f6fa8, trim: 0xffffff, door: 0xd9534f, shutters: 0xd9534f,
  });
  colliders.push(post.collider);
  labels.push({ text: 'Post office', pos: post.top });
  interactables.push({
    id: 'post', label: 'Post office', pos: post.door.clone(), radius: 1.6, approach: post.door.clone(),
    action: () => hooks.toast('Letters and postcards are coming soon 💌'),
  });
  const arcade = house(b, {
    x: 8.2, z: 10.8, y: TOWN_Y, rot: 2, w: 4.8, d: 3.8, h: 2.8,
    wall: 0xffd27a, roof: 0xe0645f, trim: 0xfff8e8, door: 0x5b4b8a, awning: 0x7bc6ff,
  });
  colliders.push(arcade.collider);
  labels.push({ text: 'Arcade', pos: arcade.top });
  interactables.push({
    id: 'arcade', label: 'Arcade', pos: arcade.door.clone(), radius: 1.6, approach: arcade.door.clone(),
    action: () => hooks.toast('The arcade machines are warming up 🎮'),
  });

  /* ---------- lighthouse on the hill ---------- */
  const lhY = baseHeight(LIGHTHOUSE.x, LIGHTHOUSE.z);
  const lh = lighthouse(b, LIGHTHOUSE.x, lhY, LIGHTHOUSE.z);
  colliders.push(lh.collider);
  labels.push({ text: 'Lighthouse', pos: lh.top });
  interactables.push({
    id: 'lighthouse', label: 'Lighthouse', pos: lh.door.clone(), radius: 1.8, approach: lh.door.clone(),
    action: () => hooks.toast('The lighthouse keeps your dreams. Coming soon 🌙'),
  });
  const beam = makeBeam(lh.lamp);
  scene.add(beam.group);

  /* ---------- plaza: fountain, benches, lamps ---------- */
  const fountainWater = fountain(b, 0, TOWN_Y, 0);
  scene.add(fountainWater.group);
  colliders.push({ kind: 'circle', x: 0, z: 0, r: 1.75 });

  const benches: Array<[number, number, number]> = [
    [-3.4, -3.0, Math.PI * 0.25 + Math.PI],
    [3.4, -3.0, -Math.PI * 0.25 + Math.PI],
    [-3.6, 3.1, -Math.PI * 0.25 + Math.PI * 2],
    [3.6, 3.1, Math.PI * 0.25],
  ];
  // face each bench toward the fountain
  benches.forEach(([bx, bz], i) => {
    const ang = Math.atan2(-bx, -bz);
    bench(b, bx, TOWN_Y, bz, ang);
    const w = new THREE.Vector3(Math.sin(ang), 0, Math.cos(ang));
    colliders.push({ kind: 'circle', x: bx - w.x * 0.1, z: bz - w.z * 0.1, r: 0.55 });
    const seat = new THREE.Vector3(bx + w.x * 0.02, TOWN_Y + 0.12, bz + w.z * 0.02);
    const approach = new THREE.Vector3(bx + w.x * 0.95, TOWN_Y, bz + w.z * 0.95);
    interactables.push({
      id: `bench-${i}`, label: 'Sit on the bench', pos: new THREE.Vector3(bx, TOWN_Y, bz), radius: 1.5, approach,
      action: () => hooks.sit(seat, ang),
    });
  });
  const lampSpots: Array<[number, number, number]> = [];
  for (const [lx, lz] of [[-5.6, -4.6], [5.6, -4.6], [-5.6, 4.6], [5.6, 4.6], [-1.8, -9], [1.8, 9.6], [-11.4, 4.8], [11.4, 4.8]] as const) {
    lampPost(b, lx, TOWN_Y, lz);
    colliders.push({ kind: 'circle', x: lx, z: lz, r: 0.25 });
    lampSpots.push([lx, TOWN_Y, lz]);
  }

  /* ---------- boardwalk, dock and the ferry ---------- */
  for (let z = 10.6; z < 25; z += 0.42) {
    const wide = z > 21.6;
    b.box(wide ? 6.4 : 2.5, 0.1, 0.36, r() > 0.5 ? 0xc79a6b : 0xbb8e60, 0, DOCK_Y - 0.05, z + 0.2, { jitter: 0.06 });
  }
  for (let z = 12; z <= 25; z += 2.2) {
    for (const sx of [-1.15, 1.15]) b.cyl(0.11, 0.11, 2.4, 6, 0x8f6a48, sx, DOCK_Y - 1.2, z);
  }
  for (const sx of [-3.05, 3.05]) for (const z of [21.8, 24.8]) b.cyl(0.13, 0.13, 2.8, 6, 0x8f6a48, sx, DOCK_Y - 0.9, z);
  // rails along the long part of the dock (over the water)
  for (const sx of [-1.2, 1.2]) {
    b.box(0.07, 0.07, 6.2, 0xf2ece2, sx, DOCK_Y + 0.75, 18.4);
    for (let z = 15.4; z <= 21.4; z += 1.0) b.box(0.08, 0.75, 0.08, 0xf2ece2, sx, DOCK_Y + 0.37, z);
  }
  colliders.push({ kind: 'box', minX: -1.3, maxX: -1.1, minZ: 15.3, maxZ: 21.5 });
  colliders.push({ kind: 'box', minX: 1.1, maxX: 1.3, minZ: 15.3, maxZ: 21.5 });
  crate(b, -2.6, DOCK_Y, 22.3, 0.6, 0.3);
  crate(b, -2.5, DOCK_Y + 0.6, 22.35, 0.45, 0.9);
  barrel(b, -2.0, DOCK_Y, 22.2);
  colliders.push({ kind: 'circle', x: -2.4, z: 22.3, r: 0.75 });
  lampPost(b, 2.8, DOCK_Y, 22.0);
  colliders.push({ kind: 'circle', x: 2.8, z: 22.0, r: 0.25 });
  lampSpots.push([2.8, DOCK_Y, 22.0]);
  // warm pools of light under the lamps and by the doors after dark
  for (const it of [bh, cafe, cinema, post, arcade]) lampSpots.push([it.door.x, TOWN_Y, it.door.z]);
  const glows = makeGlowPools(lampSpots);
  scene.add(glows.group);
  // sit on the end of the dock and watch the waves
  const dockSeat = new THREE.Vector3(0, DOCK_Y + 0.05, 24.75);
  interactables.push({
    id: 'dock-end', label: 'Watch the waves', pos: new THREE.Vector3(0, DOCK_Y, 24.4), radius: 1.6,
    approach: new THREE.Vector3(0, DOCK_Y, 24.2),
    action: () => hooks.sit(dockSeat, 0),
  });

  const ferry = makeFerry(mats);
  ferry.position.set(5.6, 0, 23.4);
  scene.add(ferry);
  colliders.push({ kind: 'box', minX: 3.3, maxX: 7.9, minZ: 21.2, maxZ: 25.6 });
  interactables.push({
    id: 'ferry', label: 'Ferry', pos: new THREE.Vector3(3.0, DOCK_Y, 23.4), radius: 1.6, approach: new THREE.Vector3(2.6, DOCK_Y, 23.4),
    action: () => hooks.toast('The welcome ferry tour is coming soon ⛴️'),
  });

  /* ---------- the beach ---------- */
  umbrella(b, -6.5, baseHeight(-6.5, 13.2), 13.2, 0xff7b7b, 0.4);
  umbrella(b, -10.5, baseHeight(-10.5, 12.0), 12.0, 0x6cc4ff, -0.3);
  umbrella(b, 6.8, baseHeight(6.8, 13.3), 13.3, 0xffc94d, 2.6);
  for (const [ux, uz] of [[-6.5, 13.2], [-10.5, 12.0], [6.8, 13.3]] as const) colliders.push({ kind: 'circle', x: ux + 0.15, z: uz, r: 0.2 });

  /* ---------- trees, bushes and rocks, placed so they keep off the streets ---------- */
  const blocked = (x: number, z: number, pad: number) => {
    if (Math.hypot(x, z) < 6.2 + pad) return true; // plaza
    if (Math.abs(x) < 2.0 + pad && z > -10.5 && z < 11) return true; // north/south street
    if (Math.abs(z - 6.8) < 1.6 + pad && Math.abs(x) < 13) return true; // lower street
    if (Math.abs(z + 1.2) < 1.8 + pad && Math.abs(x) < 11.5) return true; // café/cinema street
    if (x > 9 && x < 20 && z < -1 && z > -15) {
      // the hill path
      const t = THREE.MathUtils.clamp((x - 10.6) / 7.6, 0, 1);
      const pz = lerp(-1.6, -13.2, t);
      if (Math.abs(z - pz) < 1.6 + pad) return true;
    }
    if (x > -5.6 && x < 5.6 && z > -18 && z < -9.8) return true; // garden
    for (const c of colliders) {
      if (c.kind === 'box' && x > c.minX - pad - 0.6 && x < c.maxX + pad + 0.6 && z > c.minZ - pad - 0.6 && z < c.maxZ + pad + 0.6) return true;
      if (c.kind === 'circle' && Math.hypot(x - c.x, z - c.z) < c.r + pad + 0.6) return true;
    }
    if (inBoardwalk(x, z) || Math.abs(x) < 2.2 && z > 9) return true;
    return false;
  };
  const placed: Array<[number, number, number]> = [];
  const free = (x: number, z: number, rr: number) => placed.every(([px, pz, pr]) => Math.hypot(x - px, z - pz) > rr + pr);

  let tries = 0;
  while (placed.length < 70 && tries++ < 4000) {
    const x = (r() - 0.5) * 56, z = -26 + r() * 40;
    const { dc, south } = coast(x, z);
    const beachW = lerp(2.2, 6.2, smoothstep(-0.1, 0.9, south));
    if (dc < beachW + 1.0) continue;
    if (blocked(x, z, 0.6) || !free(x, z, 1.3)) continue;
    // fewer trees right in town, a little forest round the back
    const town = Math.hypot(x, z + 2) < 15;
    if (town && r() < 0.65) continue;
    const y = baseHeight(x, z);
    const k = r();
    const s = 0.85 + r() * 0.45;
    if (z < -12 || Math.hypot(x - LIGHTHOUSE.x, z - LIGHTHOUSE.z) < 10) {
      if (k < 0.6) pine(b, x, y, z, s, placed.length);
      else roundTree(b, x, y, z, s, placed.length);
    } else if (k < 0.45) roundTree(b, x, y, z, s, placed.length);
    else if (k < 0.7) blossomTree(b, x, y, z, s, placed.length);
    else pine(b, x, y, z, s, placed.length);
    colliders.push({ kind: 'circle', x, z, r: 0.35 * s });
    placed.push([x, z, 1.2]);
  }
  // palms along the top of the beach
  for (let i = 0; i < 9; i++) {
    const x = -20 + i * 5 + (r() - 0.5) * 2.5;
    let z = 0;
    // find where the grass meets the sand at this x
    for (let zz = 4; zz < 18; zz += 0.25) {
      const { dc, south } = coast(x, zz);
      const beachW = lerp(2.2, 6.2, smoothstep(-0.1, 0.9, south));
      if (dc < beachW - 0.6) {
        z = zz;
        break;
      }
    }
    if (!z || blocked(x, z, 0.3) || !free(x, z, 0.8)) continue;
    palm(b, x, baseHeight(x, z), z, 0.95 + r() * 0.3, i);
    colliders.push({ kind: 'circle', x, z, r: 0.25 });
    placed.push([x, z, 0.8]);
  }
  // bushes, flowers, rocks
  tries = 0;
  let n = 0;
  while (n < 60 && tries++ < 3000) {
    const x = (r() - 0.5) * 56, z = -26 + r() * 40;
    const { dc } = coast(x, z);
    if (dc < 0.8) continue;
    if (blocked(x, z, 0.1) || !free(x, z, 0.5)) continue;
    const y = baseHeight(x, z);
    const { south } = coast(x, z);
    const beachW = lerp(2.2, 6.2, smoothstep(-0.1, 0.9, south));
    if (dc < beachW + 0.5) {
      if (r() < 0.5) rock(b, x, y, z, 0.6 + r() * 0.8, n);
      else continue;
    } else {
      const k = r();
      if (k < 0.45) bush(b, x, y, z, 0.8 + r() * 0.5, n, r() < 0.5 ? [0xffa3c4, 0xfff1a8, 0xc3a6ff][n % 3] : undefined);
      else if (k < 0.8) flowerPatch(b, x, y, z, [0xff8fab, 0xffc75f, 0xc3a6ff, 0xffffff][n % 4], n);
      else rock(b, x, y, z, 0.5 + r() * 0.5, n);
    }
    if (dc > beachW + 0.5 || true) placed.push([x, z, 0.5]);
    n++;
  }
  // rocky bits along the north shore
  for (let i = 0; i < 14; i++) {
    const a = Math.PI + (i / 13) * Math.PI;
    const ex = Math.cos(a) * 27 * 0.97, ez = Math.sin(a) * 21 * 0.97 - 3;
    rock(b, ex + (r() - 0.5) * 2, Math.max(-0.2, baseHeight(ex, ez)), ez + (r() - 0.5) * 1.5, 1.0 + r() * 1.4, 200 + i);
  }

  const statics = b.build(mats);
  scene.add(statics);

  // grass tufts from the Kenney kit, sprinkled about
  try {
    for (let i = 0; i < 40; i++) {
      const x = (r() - 0.5) * 50, z = -24 + r() * 34;
      const { dc } = coast(x, z);
      if (dc < 7 || blocked(x, z, 0)) continue;
      const g = await model(r() < 0.5 ? '/models/platformer/grass.glb' : '/models/platformer/grass-small.glb', { scale: 0.9 + r() * 0.6, shadows: false });
      g.root.position.set(x, baseHeight(x, z), z);
      g.root.rotation.y = r() * Math.PI * 2;
      scene.add(g.root);
    }
  } catch {
    /* fine without them */
  }

  /* ---------- the level interface ---------- */
  const spawns: Record<string, Spawn> = {
    default: { pos: new THREE.Vector3(0, TOWN_Y, 7.8), heading: Math.PI },
    house: { pos: bh.door.clone().setY(TOWN_Y), heading: 0 },
  };

  let mood: Mood = moodAt(12);
  const level = {
    id: 'town',
    title: 'Seaside town',
    scene,
    rig: { distance: 18, minDistance: 8, maxDistance: 28, pitch: 50, yaw: 0, clamp: { minX: -22, maxX: 22, minZ: -24, maxZ: 22 } },
    colliders,
    interactables,
    labels,
    sun,
    ground,
    spawn(from?: string) {
      return spawns[from ?? 'default'] ?? spawns.default;
    },
    height: townHeight,
    walkable(x: number, z: number) {
      if (inBoardwalk(x, z)) return true;
      return baseHeight(x, z) > 0.0 && Math.abs(x) < 40 && Math.abs(z) < 40;
    },
    applyMood(m: Mood) {
      mood = m;
      hemi.color.copy(m.hemiSky);
      hemi.groundColor.copy(m.hemiGround);
      hemi.intensity = m.hemiIntensity;
      sun.color.copy(m.sun);
      sun.intensity = m.sunIntensity;
      water.uniforms.uShallow.value.copy(m.shallow);
      water.uniforms.uDeep.value.copy(m.deep);
      water.uniforms.uLight.value.copy(m.waterLight);
      mats.glow.emissiveIntensity = THREE.MathUtils.lerp(0.0, 1.6, THREE.MathUtils.smoothstep(m.night, 0.15, 0.7));
      glows.set(THREE.MathUtils.smoothstep(m.night, 0.25, 0.8));
      sky.apply(m, scene);
    },
    update(dt: number, t: number, player: THREE.Vector3) {
      water.uniforms.uTime.value = t;
      sky.update(dt);
      beam.update(t, mood.night);
      fountainWater.update(t);
      ferry.position.y = Math.sin(t * 1.1) * 0.06;
      ferry.rotation.z = Math.sin(t * 0.8) * 0.02;
      const off = mood.sunDir.clone().multiplyScalar(40);
      sun.position.copy(player).add(off);
      sun.target.position.copy(player);
    },
  };
  level.applyMood(moodAt(12));
  return level;
}

function fountain(b: Batch, x: number, y: number, z: number) {
  const stoneA = 0xe4dccd, stoneB = 0xcfc5b3;
  b.cyl(1.75, 1.85, 0.55, 12, stoneA, x, y + 0.28, z, { jitter: 0.05 });
  b.cyl(1.85, 1.85, 0.1, 12, stoneB, x, y + 0.6, z);
  b.cyl(1.45, 1.45, 0.5, 12, 0x6f9fb8, x, y + 0.36, z);
  b.cyl(0.32, 0.4, 1.3, 8, stoneA, x, y + 0.9, z);
  b.cyl(0.85, 0.35, 0.3, 10, stoneB, x, y + 1.6, z);
  b.cyl(0.16, 0.2, 0.55, 8, stoneA, x, y + 1.95, z);
  b.ball(0.2, stoneB, x, y + 2.3, z);
  // animated water: the pool surface and the little falling sheets
  const group = new THREE.Group();
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x8fdcf0, roughness: 0.15, transparent: true, opacity: 0.85, emissive: 0x2a6f8a, emissiveIntensity: 0.25 });
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.48, 24), waterMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(x, y + 0.56, z);
  const bowl = new THREE.Mesh(new THREE.CircleGeometry(0.78, 16), waterMat);
  bowl.rotation.x = -Math.PI / 2;
  bowl.position.set(x, y + 1.76, z);
  const fall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.8, 1.05, 1.15, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xd8f6ff, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }),
  );
  fall.position.set(x, y + 1.2, z);
  const ripples: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.0, 28),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }),
    );
    r.rotation.x = -Math.PI / 2;
    r.position.set(x, y + 0.575, z);
    ripples.push(r);
  }
  group.add(pool, bowl, fall, ...ripples);
  return {
    group,
    update(t: number) {
      ripples.forEach((r, i) => {
        const k = (t * 0.45 + i / 3) % 1;
        const s = 1 + k * 0.4;
        r.scale.set(s, s, 1);
        (r.material as THREE.MeshBasicMaterial).opacity = 0.45 * (1 - k);
      });
      (fall.material as THREE.MeshBasicMaterial).opacity = 0.28 + Math.sin(t * 6) * 0.05;
    },
  };
}

function makeGlowPools(spots: Array<[number, number, number]>) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,214,150,1)');
  grad.addColorStop(0.45, 'rgba(255,190,120,0.45)');
  grad.addColorStop(1, 'rgba(255,170,100,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const geo = new THREE.PlaneGeometry(5, 5);
  geo.rotateX(-Math.PI / 2);
  const group = new THREE.Group();
  for (const [x, y, z] of spots) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y + 0.08, z);
    m.renderOrder = 3;
    group.add(m);
  }
  return {
    group,
    set(k: number) {
      mat.opacity = 0.75 * k;
      group.visible = k > 0.01;
    },
  };
}

function umbrellaSmall(b: Batch, x: number, y: number, z: number) {
  b.cyl(0.025, 0.025, 2.1, 4, 0xffffff, x, y + 1.05, z);
  b.cone(0.95, 0.38, 8, 0xe76f6f, x, y + 2.15, z, { jitter: 0.08 });
}

function makeBeam(lamp: THREE.Vector3) {
  const group = new THREE.Group();
  group.position.copy(lamp);
  const geo = new THREE.ConeGeometry(2.4, 26, 16, 1, true);
  geo.translate(0, -13, 0);
  geo.rotateZ(Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xfff0b0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
  });
  const a = new THREE.Mesh(geo, mat);
  const bb = new THREE.Mesh(geo, mat);
  bb.rotation.y = Math.PI;
  group.add(a, bb);
  const light = new THREE.PointLight(0xffe7a0, 0, 18, 1.5);
  group.add(light);
  return {
    group,
    update(t: number, night: number) {
      group.rotation.y = t * 0.5;
      const k = THREE.MathUtils.smoothstep(night, 0.3, 0.8);
      mat.opacity = 0.16 * k;
      group.visible = k > 0.01;
      light.intensity = 8 * k;
    },
  };
}

function makeFerry(mats: ReturnType<typeof makeMaterials>) {
  const b = new Batch();
  // hull
  b.soft(2.6, 1.1, 4.4, 0.35, 0xffffff, 0, 0.25, 0);
  b.box(2.66, 0.25, 4.46, 0x2f6f9f, 0, -0.1, 0);
  b.box(2.68, 0.1, 4.48, 0xe25d5d, 0, 0.12, 0);
  // pointed bow: a box turned 45 degrees
  b.box(1.84, 1.1, 1.84, 0xffffff, 0, 0.25, 2.0, { ry: Math.PI / 4 });
  b.box(1.88, 0.25, 1.88, 0x2f6f9f, 0, -0.1, 2.0, { ry: Math.PI / 4 });
  b.box(1.9, 0.1, 1.9, 0xe25d5d, 0, 0.12, 2.0, { ry: Math.PI / 4 });
  b.box(1.7, 0.08, 1.7, 0xc79a6b, 0, 0.82, 2.0, { ry: Math.PI / 4 });
  // deck and cabin
  b.box(2.4, 0.08, 4.2, 0xc79a6b, 0, 0.82, 0);
  b.soft(1.8, 1.1, 1.9, 0.12, 0xfdf6ea, 0, 1.4, -0.4);
  for (const sx of [-0.91, 0.91]) for (const sz of [-0.8, 0.0]) b.box(0.05, 0.42, 0.5, 0x9fd0e6, sx, 1.55, sz - 0.4 + 0.4, { kind: 'glow' });
  b.box(2.1, 0.14, 2.2, 0x2f6f9f, 0, 2.0, -0.4);
  b.cyl(0.2, 0.24, 0.7, 8, 0xe25d5d, 0, 2.4, -0.9);
  b.cyl(0.21, 0.21, 0.12, 8, 0x333a44, 0, 2.78, -0.9);
  // life ring
  b.shape(new THREE.TorusGeometry(0.22, 0.07, 6, 12), 0xff6b5b, 0.92, 1.25, 0.65, { ry: Math.PI / 2 });
  const g = b.build(mats);
  g.rotation.y = 0;
  return g;
}
