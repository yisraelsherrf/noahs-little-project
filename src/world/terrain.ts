// Ground meshes: a faceted low-poly island built from a height function, and
// flat ribbons for paths that hug the ground.

import * as THREE from 'three';
import type { Batch } from './builders';
import { speckleTexture, cobbleTexture } from './textures';

export type HeightFn = (x: number, z: number) => number;
export type ColorFn = (x: number, z: number, h: number, slope: number, out: THREE.Color) => void;

export function makeTerrain(height: HeightFn, color: ColorFn, size: number, segments: number) {
  const geo = new THREE.PlaneGeometry(size, size, segments, segments);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setY(i, height(pos.getX(i), pos.getZ(i)));
  geo.computeVertexNormals();
  const n = geo.attributes.normal as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    color(pos.getX(i), pos.getZ(i), pos.getY(i), 1 - n.getY(i), c);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const detail = speckleTexture();
  detail.repeat.set(size / 3, size / 3);
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ vertexColors: true, map: detail, roughness: 1, metalness: 0 }),
  );
  mesh.receiveShadow = true;
  return mesh;
}

export interface PathSpec {
  pts: Array<[number, number]>;
  width: number;
}

/** Cobblestone streets: ribbons along polylines plus round plazas, one textured mesh. */
export function makeCobbles(paths: PathSpec[], discs: Array<{ x: number; z: number; r: number }>, height: HeightFn, lift = 0.04) {
  const positions: number[] = [];
  const push = (x: number, z: number, y: number) => positions.push(x, y, z);
  for (const { pts, width } of paths) {
    const samples: Array<[number, number]> = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
      const k = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.6));
      for (let j = 0; j < k; j++) samples.push([x0 + ((x1 - x0) * j) / k, z0 + ((z1 - z0) * j) / k]);
    }
    samples.push(pts[pts.length - 1]);
    const L: number[][] = [], R: number[][] = [];
    for (let i = 0; i < samples.length; i++) {
      const [x, z] = samples[i];
      const [ax, az] = samples[Math.max(0, i - 1)], [bx, bz] = samples[Math.min(samples.length - 1, i + 1)];
      const l = Math.hypot(bx - ax, bz - az) || 1;
      const nx = (-(bz - az) / l) * (width / 2), nz = ((bx - ax) / l) * (width / 2);
      L.push([x + nx, z + nz]);
      R.push([x - nx, z - nz]);
    }
    for (let i = 0; i < samples.length - 1; i++) {
      const quad = [L[i], R[i], L[i + 1], R[i], R[i + 1], L[i + 1]];
      for (const [x, z] of quad) push(x, z, height(x, z) + lift);
    }
    for (let i = 1; i < pts.length - 1; i++) discs.push({ x: pts[i][0], z: pts[i][1], r: width / 2 });
  }
  for (const d of discs) {
    const seg = Math.max(12, Math.round(d.r * 8));
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      const pts2 = [[d.x, d.z], [d.x + Math.cos(a1) * d.r, d.z + Math.sin(a1) * d.r], [d.x + Math.cos(a0) * d.r, d.z + Math.sin(a0) * d.r]];
      for (const [x, z] of pts2) push(x, z, height(x, z) + lift + 0.003);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  // make every triangle face up, and map the texture in world space
  const p = geo.attributes.position as THREE.BufferAttribute;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + 1);
    c.fromBufferAttribute(p, i + 2);
    const ny = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z);
    if (ny < 0) {
      p.setXYZ(i + 1, c.x, c.y, c.z);
      p.setXYZ(i + 2, b.x, b.y, b.z);
    }
  }
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = p.getX(i) / 1.8;
    uv[i * 2 + 1] = p.getZ(i) / 1.8;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ map: cobbleTexture(), roughness: 0.9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  );
  mesh.receiveShadow = true;
  return mesh;
}

/** A flat strip following a polyline, sitting just above the ground. */
export function pathRibbon(b: Batch, pts: Array<[number, number]>, width: number, color: number, height: HeightFn, lift = 0.035) {
  const positions: number[] = [];
  const step = 0.6;
  const samples: Array<[number, number]> = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.max(1, Math.ceil(len / step));
    for (let k = 0; k < n; k++) samples.push([x0 + ((x1 - x0) * k) / n, z0 + ((z1 - z0) * k) / n]);
  }
  samples.push(pts[pts.length - 1]);
  const left: THREE.Vector3[] = [], right: THREE.Vector3[] = [];
  for (let i = 0; i < samples.length; i++) {
    const [x, z] = samples[i];
    const [ax, az] = samples[Math.max(0, i - 1)];
    const [bx, bz] = samples[Math.min(samples.length - 1, i + 1)];
    let dx = bx - ax, dz = bz - az;
    const l = Math.hypot(dx, dz) || 1;
    dx /= l;
    dz /= l;
    const nx = -dz * (width / 2), nz = dx * (width / 2);
    left.push(new THREE.Vector3(x + nx, height(x + nx, z + nz) + lift, z + nz));
    right.push(new THREE.Vector3(x - nx, height(x - nx, z - nz) + lift, z - nz));
  }
  for (let i = 0; i < samples.length - 1; i++) {
    const a = left[i], bb = right[i], c = left[i + 1], d = right[i + 1];
    positions.push(a.x, a.y, a.z, bb.x, bb.y, bb.z, c.x, c.y, c.z);
    positions.push(bb.x, bb.y, bb.z, d.x, d.y, d.z, c.x, c.y, c.z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  // make sure the strip faces up whatever direction it was drawn in
  const nrm = geo.attributes.normal as THREE.BufferAttribute;
  if (nrm.count && nrm.getY(0) < 0) {
    const pa = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pa.count; i += 3) {
      const x = pa.getX(i + 1), y = pa.getY(i + 1), z = pa.getZ(i + 1);
      pa.setXYZ(i + 1, pa.getX(i + 2), pa.getY(i + 2), pa.getZ(i + 2));
      pa.setXYZ(i + 2, x, y, z);
    }
    geo.computeVertexNormals();
  }
  b.shape(geo, color, 0, 0, 0, { jitter: 0.06 });
  // round the corners where segments meet
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, z] = pts[i];
    b.disc(width / 2, 14, color, x, height(x, z) + lift + 0.002, z);
  }
}
