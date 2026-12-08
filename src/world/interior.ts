// Inside the beach house, seen like a dollhouse with the front wall away:
// a living room with the couch, coffee table and love tray, a fireplace,
// and a kitchen with the date jar on the counter.

import * as THREE from 'three';
import type { Collider, Interactable, Level } from './level';
import { Batch, makeMaterials, bush } from './builders';

export interface InteriorHooks {
  exit: () => void;
  sit: (seat: THREE.Vector3, facing: number) => void;
  openJar: () => void;
  openTray: () => void;
  toast: (msg: string) => void;
}

const W = 10, D = 8; // room size
const WALL_H = 3.0;

export function createInterior(hooks: InteriorHooks): Level {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x231d2b);
  const colliders: Collider[] = [];
  const interactables: Interactable[] = [];
  const mats = makeMaterials(0xffd9a0);
  const b = new Batch();
  const hx = W / 2, hz = D / 2;

  /* ---------- the room ---------- */
  // floor boards
  const boards = 16;
  for (let i = 0; i < boards; i++) {
    const tone = [0xd9a877, 0xcf9d6c, 0xe0b080, 0xd4a271][i % 4];
    b.box(W / boards - 0.02, 0.2, D, tone, -hx + (W / boards) * (i + 0.5), -0.1, 0, { jitter: 0.04 });
  }
  b.box(W + 0.4, 0.3, D + 0.4, 0x8a6446, 0, -0.36, 0);
  // walls: back, left, right (front is open)
  const wall = 0xf6ead6;
  const wainscot = 0xcfe3e8;
  b.box(W + 0.4, WALL_H, 0.2, wall, 0, WALL_H / 2, -hz - 0.1);
  b.box(0.2, WALL_H, D, wall, -hx - 0.1, WALL_H / 2, 0);
  b.box(0.2, WALL_H, D, wall, hx + 0.1, WALL_H / 2, 0);
  b.box(W, 1.0, 0.05, wainscot, 0, 0.5, -hz + 0.02);
  b.box(0.05, 1.0, D, wainscot, -hx + 0.02, 0.5, 0);
  b.box(0.05, 1.0, D, wainscot, hx - 0.02, 0.5, 0);
  b.box(W, 0.08, 0.1, 0xffffff, 0, 1.02, -hz + 0.05);
  b.box(0.1, 0.08, D, 0xffffff, -hx + 0.05, 1.02, 0);
  b.box(0.1, 0.08, D, 0xffffff, hx - 0.05, 1.02, 0);
  // the cut edge of the walls toward the viewer
  b.box(0.24, WALL_H, 0.24, 0xe8d9c0, -hx - 0.1, WALL_H / 2, hz);
  b.box(0.24, WALL_H, 0.24, 0xe8d9c0, hx + 0.1, WALL_H / 2, hz);

  // big window on the back wall looking out to sea
  b.box(2.6, 1.6, 0.08, 0xffffff, -0.2, 1.9, -hz + 0.03);
  // the glass shows the sky outside: blue by day, deep navy at night
  const skyMat = new THREE.MeshBasicMaterial({ color: 0xbfe6f7 });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.35), skyMat);
  glass.position.set(-0.2, 1.9, -hz + 0.075);
  scene.add(glass);
  b.box(0.07, 1.35, 0.09, 0xffffff, -0.2, 1.9, -hz + 0.1);
  b.box(2.7, 0.08, 0.25, 0xffffff, -0.2, 1.07, -hz + 0.12);
  // curtains
  b.box(0.45, 1.9, 0.08, 0xf2a7a0, -1.75, 1.95, -hz + 0.16, { jitter: 0.05 });
  b.box(0.45, 1.9, 0.08, 0xf2a7a0, 1.35, 1.95, -hz + 0.16, { jitter: 0.05 });
  b.box(3.6, 0.05, 0.05, 0xb08a64, -0.2, 2.92, -hz + 0.16);

  /* ---------- living room (left) ---------- */
  // rug
  b.soft(4.4, 0.04, 3.0, 0.02, 0xe9b8a8, -2.4, 0.02, -1.6);
  b.soft(3.9, 0.045, 2.5, 0.02, 0xf6d9c8, -2.4, 0.025, -1.6);
  // couch against the back wall, facing the room
  const cx = -2.4, cz = -3.25;
  const couch = 0x6f9fc7, cushion = 0x86b3d9;
  b.soft(2.9, 0.42, 1.0, 0.1, couch, cx, 0.3, cz);
  b.soft(2.9, 0.8, 0.3, 0.12, couch, cx, 0.72, cz - 0.38);
  b.soft(0.3, 0.65, 1.0, 0.12, couch, cx - 1.42, 0.5, cz);
  b.soft(0.3, 0.65, 1.0, 0.12, couch, cx + 1.42, 0.5, cz);
  b.soft(1.25, 0.18, 0.78, 0.08, cushion, cx - 0.64, 0.58, cz + 0.06);
  b.soft(1.25, 0.18, 0.78, 0.08, cushion, cx + 0.64, 0.58, cz + 0.06);
  b.soft(0.5, 0.42, 0.16, 0.08, 0xffd3a8, cx - 0.95, 0.85, cz - 0.15, { rz: 0.12 });
  b.soft(0.45, 0.4, 0.16, 0.08, 0xf2a7a0, cx + 1.0, 0.84, cz - 0.15, { rz: -0.15 });
  b.soft(0.9, 0.06, 0.7, 0.03, 0xfff3e0, cx + 0.5, 0.69, cz + 0.05, { ry: 0.3 }); // a throw blanket
  for (const sx of [-1.35, 1.35]) for (const sz of [-0.38, 0.38]) b.cyl(0.04, 0.03, 0.12, 5, 0x6b4a32, cx + sx, 0.06, cz + sz);
  colliders.push({ kind: 'box', minX: cx - 1.6, maxX: cx + 1.6, minZ: cz - 0.6, maxZ: cz + 0.52 });

  // coffee table + the love tray
  const tx = -2.4, tz = -1.5;
  b.soft(1.6, 0.1, 0.85, 0.04, 0xb98058, tx, 0.45, tz);
  for (const sx of [-0.68, 0.68]) for (const sz of [-0.32, 0.32]) b.box(0.08, 0.42, 0.08, 0x8f5f3e, tx + sx, 0.21, tz + sz);
  b.box(1.4, 0.04, 0.7, 0xa06c48, tx, 0.14, tz);
  b.soft(0.62, 0.06, 0.42, 0.02, 0xe8c27a, tx + 0.15, 0.53, tz);
  b.box(0.58, 0.05, 0.03, 0xd3a95e, tx + 0.15, 0.57, tz - 0.2);
  b.box(0.58, 0.05, 0.03, 0xd3a95e, tx + 0.15, 0.57, tz + 0.2);
  // little folded notes in the tray
  const notes = [0xffffff, 0xffd6e0, 0xfff1c1, 0xd9ecff];
  notes.forEach((c, i) => b.box(0.2, 0.025, 0.14, c, tx + 0.0 + (i % 2) * 0.24, 0.575 + i * 0.012, tz - 0.07 + Math.floor(i / 2) * 0.14, { ry: (i - 1.5) * 0.25 }));
  b.shape(heartGeometry(0.07), 0xff6b8b, tx + 0.28, 0.63, tz + 0.03, { rx: -Math.PI / 2, kind: 'glow' });
  b.cyl(0.08, 0.07, 0.16, 8, 0xfaf3e8, tx - 0.5, 0.58, tz + 0.1); // a mug
  colliders.push({ kind: 'box', minX: tx - 0.82, maxX: tx + 0.82, minZ: tz - 0.45, maxZ: tz + 0.45 });

  // fireplace on the left wall
  const fx = -hx + 0.35, fz = 0.4;
  b.box(0.7, 1.6, 2.0, 0xd8cbb8, fx, 0.8, fz, { jitter: 0.05 });
  b.box(0.8, 0.14, 2.3, 0xb5a690, fx + 0.05, 1.62, fz);
  b.box(0.72, 0.8, 1.1, 0x3a2f2c, fx + 0.02, 0.5, fz);
  b.box(0.3, 0.12, 0.7, 0x7a5236, fx + 0.2, 0.18, fz, { ry: 0.3 });
  b.box(0.3, 0.12, 0.7, 0x6e4a31, fx + 0.2, 0.24, fz, { ry: -0.4 });
  b.cone(0.18, 0.45, 5, 0xffb347, fx + 0.22, 0.45, fz - 0.12, { kind: 'glow' });
  b.cone(0.14, 0.36, 5, 0xffd27a, fx + 0.22, 0.42, fz + 0.15, { kind: 'glow' });
  // frames on the mantel (empty for now: your photos go here later)
  b.box(0.06, 0.42, 0.34, 0xffffff, fx + 0.12, 1.92, fz - 0.55);
  b.box(0.07, 0.34, 0.26, 0xbfd9e6, fx + 0.14, 1.92, fz - 0.55);
  b.box(0.06, 0.32, 0.42, 0xd9a877, fx + 0.12, 1.86, fz + 0.5);
  b.box(0.07, 0.24, 0.34, 0xf6d9c8, fx + 0.14, 1.86, fz + 0.5);
  b.cyl(0.06, 0.08, 0.2, 6, 0xffffff, fx + 0.1, 1.79, fz + 0.05);
  b.ball(0.07, 0xff8fab, fx + 0.1, 1.95, fz + 0.05);
  colliders.push({ kind: 'box', minX: -hx, maxX: fx + 0.45, minZ: fz - 1.1, maxZ: fz + 1.1 });
  const fire = new THREE.PointLight(0xff9a4a, 0, 6, 1.6);
  fire.position.set(fx + 0.6, 0.6, fz);
  scene.add(fire);

  // floor lamp in the corner
  b.cyl(0.2, 0.22, 0.05, 10, 0x3b4756, -hx + 0.6, 0.03, -hz + 0.6);
  b.cyl(0.025, 0.025, 1.6, 5, 0x3b4756, -hx + 0.6, 0.8, -hz + 0.6);
  b.cyl(0.22, 0.32, 0.38, 10, 0xfff1d6, -hx + 0.6, 1.72, -hz + 0.6, { kind: 'glow' });
  colliders.push({ kind: 'circle', x: -hx + 0.6, z: -hz + 0.6, r: 0.3 });
  const lamp = new THREE.PointLight(0xffd6a0, 0, 7, 1.4);
  lamp.position.set(-hx + 0.6, 1.6, -hz + 0.7);
  scene.add(lamp);

  // plants
  plant(b, -hx + 0.55, hz - 0.8, 1.0);
  plant(b, 0.9, -hz + 0.5, 0.9);
  colliders.push({ kind: 'circle', x: -hx + 0.55, z: hz - 0.8, r: 0.35 });
  colliders.push({ kind: 'circle', x: 0.9, z: -hz + 0.5, r: 0.3 });

  // bookshelf by the window
  const sx0 = -0.2 - 2.1;
  void sx0;

  /* ---------- kitchen (right) ---------- */
  const counterTop = 0.95;
  const kitchenWood = 0xa8d0c0;
  // along the back wall
  b.box(3.4, 0.9, 0.7, kitchenWood, 3.1, 0.45, -hz + 0.4);
  b.box(3.5, 0.08, 0.78, 0xf7f2ea, 3.1, counterTop - 0.04, -hz + 0.4);
  for (let i = 0; i < 4; i++) {
    b.box(0.78, 0.7, 0.03, 0xbfe0d2, 1.65 + i * 0.85, 0.45, -hz + 0.76);
    b.box(0.2, 0.04, 0.04, 0xd9b26a, 1.65 + i * 0.85, 0.72, -hz + 0.79);
  }
  // along the right wall
  b.box(0.7, 0.9, 2.4, kitchenWood, hx - 0.4, 0.45, -hz + 1.95);
  b.box(0.78, 0.08, 2.5, 0xf7f2ea, hx - 0.4, counterTop - 0.04, -hz + 1.95);
  colliders.push({ kind: 'box', minX: 1.35, maxX: hx, minZ: -hz, maxZ: -hz + 0.8 });
  colliders.push({ kind: 'box', minX: hx - 0.8, maxX: hx, minZ: -hz, maxZ: -hz + 3.2 });
  // sink, stove, shelves
  b.box(0.6, 0.04, 0.45, 0xb8c4cc, hx - 0.4, counterTop + 0.0, -hz + 2.3);
  b.cyl(0.02, 0.02, 0.3, 5, 0xc0c8d0, hx - 0.15, counterTop + 0.15, -hz + 2.3);
  b.box(0.7, 0.04, 0.6, 0x3b3f46, 4.2, counterTop + 0.0, -hz + 0.4);
  for (const ox of [-0.16, 0.16]) b.cyl(0.11, 0.11, 0.02, 10, 0x22252b, 4.2 + ox, counterTop + 0.03, -hz + 0.4);
  b.cyl(0.16, 0.14, 0.2, 10, 0xe76f6f, 4.36, counterTop + 0.13, -hz + 0.4); // a little pot
  b.box(2.6, 0.06, 0.3, 0xf7f2ea, 3.0, 1.95, -hz + 0.15);
  b.box(2.6, 0.06, 0.3, 0xf7f2ea, 3.0, 2.45, -hz + 0.15);
  const jarColors = [0xffd166, 0x8fd3ff, 0xff8fab, 0xb5e48c, 0xc3a6ff];
  for (let i = 0; i < 6; i++) b.cyl(0.1, 0.1, 0.24, 8, jarColors[i % 5], 2.0 + i * 0.4, 2.1, -hz + 0.15);
  for (let i = 0; i < 4; i++) b.cyl(0.16, 0.14, 0.04, 10, 0xffffff, 2.2 + i * 0.5, 2.5, -hz + 0.15, { rx: Math.PI / 2 - 0.2 });
  // fridge
  b.soft(0.85, 2.0, 0.75, 0.08, 0xfaf7f0, hx - 0.48, 1.0, -0.3 + 0.1);
  b.box(0.03, 0.5, 0.05, 0xb8c4cc, hx - 0.92, 1.3, -0.1 + 0.1);
  colliders.push({ kind: 'box', minX: hx - 0.95, maxX: hx, minZ: -0.75, maxZ: 0.2 });

  // THE DATE JAR on the counter, glowing softly
  const jx = 2.4, jz = -hz + 0.42, jy = counterTop;
  b.cyl(0.24, 0.26, 0.5, 14, 0xd7f1f7, jx, jy + 0.25, jz, { kind: 'glow' });
  b.cyl(0.2, 0.24, 0.06, 14, 0xd7f1f7, jx, jy + 0.53, jz, { kind: 'glow' });
  b.cyl(0.21, 0.21, 0.1, 14, 0xc9925e, jx, jy + 0.6, jz);
  b.shape(new THREE.TorusGeometry(0.2, 0.025, 4, 14), 0xff6b8b, jx, jy + 0.47, jz, { rx: Math.PI / 2 });
  const slips = [0xffffff, 0xffd6e0, 0xfff1c1, 0xd9ecff, 0xe5d9ff, 0xd8f5d0];
  for (let i = 0; i < 12; i++) {
    const a = i * 2.39;
    const rr = 0.06 + (i % 3) * 0.05;
    b.box(0.12, 0.03, 0.07, slips[i % slips.length], jx + Math.cos(a) * rr, jy + 0.06 + (i % 5) * 0.06, jz + Math.sin(a) * rr, { ry: a, rz: i * 0.7 });
  }
  const jarLight = new THREE.PointLight(0xffd9a0, 1.2, 2.6, 2);
  jarLight.position.set(jx, jy + 0.4, jz + 0.25);
  scene.add(jarLight);

  // little dining table for two
  const dx = 2.6, dz = 1.0;
  b.cyl(0.62, 0.62, 0.07, 16, 0xf3e3c8, dx, 0.76, dz);
  b.cyl(0.07, 0.1, 0.72, 6, 0x8f5f3e, dx, 0.37, dz);
  b.cyl(0.3, 0.32, 0.04, 10, 0x8f5f3e, dx, 0.02, dz);
  b.cyl(0.05, 0.06, 0.18, 6, 0xffffff, dx, 0.88, dz);
  b.ball(0.06, 0xff6b6b, dx, 1.02, dz);
  for (const s of [-1, 1]) chair(b, dx + s * 0.95, dz, s > 0 ? -Math.PI / 2 : Math.PI / 2);
  colliders.push({ kind: 'circle', x: dx, z: dz, r: 0.7 });
  colliders.push({ kind: 'circle', x: dx - 0.95, z: dz, r: 0.3 });
  colliders.push({ kind: 'circle', x: dx + 0.95, z: dz, r: 0.3 });

  // ladder up to the attic, front right
  for (const sx of [-0.28, 0.28]) b.box(0.08, WALL_H, 0.08, 0xb98058, hx - 0.6 + sx, WALL_H / 2, hz - 1.1, { rx: 0.0 });
  for (let i = 0; i < 7; i++) b.box(0.56, 0.05, 0.06, 0xc48a62, hx - 0.6, 0.35 + i * 0.4, hz - 1.1);
  b.box(1.0, 0.06, 1.0, 0x3a2f2c, hx - 0.6, WALL_H + 0.03, hz - 1.1);
  colliders.push({ kind: 'box', minX: hx - 1.0, maxX: hx, minZ: hz - 1.25, maxZ: hz - 0.95 });

  // pictures on the back wall (blank frames for now)
  for (const [px, py, w, h, c] of [[-3.3, 2.0, 0.7, 0.55, 0xfbe3c3], [-2.4, 2.25, 0.5, 0.7, 0xd9ecff], [-1.55, 1.95, 0.55, 0.45, 0xffd6e0]] as const) {
    b.box(w + 0.1, h + 0.1, 0.04, 0xffffff, px, py, -hz + 0.03);
    b.box(w, h, 0.05, c, px, py, -hz + 0.04);
  }

  // doormat at the open front
  b.soft(1.4, 0.03, 0.7, 0.02, 0xc9925e, 0, 0.015, hz - 0.35);
  b.soft(1.2, 0.035, 0.5, 0.02, 0xe0b080, 0, 0.018, hz - 0.35);

  scene.add(b.build(mats));

  /* ---------- light ---------- */
  const hemi = new THREE.HemisphereLight(0xfff1e0, 0x6b5a50, 1.1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0dc, 1.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  const sc = sun.shadow.camera;
  sc.left = -8;
  sc.right = 8;
  sc.top = 8;
  sc.bottom = -8;
  sc.near = 1;
  sc.far = 40;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  sun.position.set(-4, 12, 9);
  sun.target.position.set(0, 0, 0);
  scene.add(sun, sun.target);

  /* ---------- things to do ---------- */
  const seats = [new THREE.Vector3(cx - 0.62, 0.3, cz + 0.12), new THREE.Vector3(cx + 0.62, 0.3, cz + 0.12)];
  interactables.push({
    id: 'couch', label: 'Sit on the couch', pos: new THREE.Vector3(cx, 0, cz + 0.4), radius: 1.6,
    approach: new THREE.Vector3(cx, 0, cz + 1.05),
    action: () => {
      // sit on whichever cushion is free-er (closest to where you came from)
      hooks.sit(seats[0].clone(), 0);
    },
  });
  interactables.push({
    id: 'tray', label: 'Open the love tray', pos: new THREE.Vector3(tx, 0, tz), radius: 1.5,
    approach: new THREE.Vector3(tx + 0.2, 0, tz + 0.95),
    action: hooks.openTray,
  });
  interactables.push({
    id: 'jar', label: 'Pick from the date jar', pos: new THREE.Vector3(jx, 0, jz), radius: 1.7,
    approach: new THREE.Vector3(jx, 0, jz + 1.05),
    action: hooks.openJar,
  });
  interactables.push({
    id: 'attic', label: 'Climb to the attic', pos: new THREE.Vector3(hx - 0.6, 0, hz - 1.1), radius: 1.4,
    approach: new THREE.Vector3(hx - 0.6, 0, hz - 0.45),
    action: () => hooks.toast('The attic (keepsakes and our timeline) is coming soon 📦'),
  });
  interactables.push({
    id: 'exit', label: 'Go outside', pos: new THREE.Vector3(0, 0, hz - 0.35), radius: 1.3,
    approach: new THREE.Vector3(0, 0, hz - 0.35),
    action: hooks.exit,
  });
  // tapping the furniture should also count
  const couchHit = hitBox(2.9, 1.1, 1.1, cx, 0.55, cz);
  const jarHit = hitBox(0.8, 1.0, 0.8, jx, jy + 0.35, jz);
  const trayHit = hitBox(1.7, 0.7, 1.0, tx, 0.35, tz);
  const doorHit = hitBox(1.5, 0.3, 0.9, 0, 0.1, hz - 0.35);
  scene.add(couchHit, jarHit, trayHit, doorHit);
  interactables[0].hit = couchHit;
  interactables[1].hit = trayHit;
  interactables[2].hit = jarHit;
  interactables[4].hit = doorHit;

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshBasicMaterial({ visible: false }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  let night = 0;
  return {
    id: 'house',
    title: 'Beach house',
    scene,
    rig: { distance: 12.5, minDistance: 7.5, maxDistance: 16, pitch: 54, yaw: 0, clamp: { minX: -2.2, maxX: 2.2, minZ: -2.2, maxZ: 2.2 } },
    colliders,
    interactables,
    sun,
    ground: [floor],
    spawn() {
      return { pos: new THREE.Vector3(0, 0, hz - 0.6), heading: Math.PI };
    },
    height: () => 0,
    walkable: (x, z) => Math.abs(x) < hx - 0.3 && z > -hz + 0.3 && z < hz - 0.05,
    update(_dt, t) {
      // the fire flickers; lamps glow brighter after dark
      const flick = 0.85 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23.7) * 0.05;
      fire.intensity = (2.2 + night * 3) * flick;
      lamp.intensity = 0.6 + night * 4;
      jarLight.intensity = 1.0 + Math.sin(t * 1.6) * 0.25 + night * 0.6;
      mats.glow.emissiveIntensity = 0.55 + night * 0.6;
    },
    setNight(n: number) {
      night = n;
      hemi.intensity = THREE.MathUtils.lerp(1.15, 0.55, n);
      sun.intensity = THREE.MathUtils.lerp(1.7, 0.5, n);
      sun.color.set(n > 0.5 ? 0xb8c4ff : 0xfff0dc);
      (scene.background as THREE.Color).set(n > 0.5 ? 0x15121c : 0x231d2b);
      skyMat.color.set(0xbfe6f7).lerp(new THREE.Color(0x26335e), n);
    },
  } as Level & { setNight(n: number): void };
}

function hitBox(w: number, h: number, d: number, x: number, y: number, z: number) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false }));
  m.position.set(x, y, z);
  return m;
}

function plant(b: Batch, x: number, z: number, s: number) {
  b.cyl(0.24 * s, 0.18 * s, 0.4 * s, 8, 0xd9845f, x, 0.2 * s, z);
  bush(b, x, 0.35 * s, z, 0.75 * s, Math.round(x * 10));
}

function chair(b: Batch, x: number, z: number, ry: number) {
  b.push(x, 0, z, ry);
  b.soft(0.45, 0.06, 0.45, 0.02, 0xf2a7a0, 0, 0.48, 0);
  b.box(0.45, 0.5, 0.05, 0xb98058, 0, 0.75, -0.21);
  for (const sx of [-0.19, 0.19]) for (const sz of [-0.19, 0.19]) b.box(0.05, 0.46, 0.05, 0xb98058, sx, 0.23, sz);
  b.pop();
}

function heartGeometry(s: number) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -s);
  shape.bezierCurveTo(s * 1.4, -s * 0.1, s * 0.9, s * 1.1, 0, s * 0.45);
  shape.bezierCurveTo(-s * 0.9, s * 1.1, -s * 1.4, -s * 0.1, 0, -s);
  return new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false });
}
