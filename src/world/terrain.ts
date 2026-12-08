// Ground meshes: a faceted low-poly island built from a height function, and
// flat ribbons for paths that hug the ground.

import * as THREE from 'three';
import type { Batch } from './builders';

export type HeightFn = (x: number, z: number) => number;
export type ColorFn = (x: number, z: number, h: number, slope: number, out: THREE.Color) => void;

export function makeTerrain(height: HeightFn, color: ColorFn, size: number, segments: number) {
  const geo = new THREE.PlaneGeometry(size, size, segments, segments);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setY(i, height(pos.getX(i), pos.getZ(i)));
  const flat = geo.toNonIndexed();
  geo.dispose();
  flat.computeVertexNormals();
  const p = flat.attributes.position as THREE.BufferAttribute;
  const n = flat.attributes.normal as THREE.BufferAttribute;
  const colors = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3;
    const cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
    const cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const slope = 1 - n.getY(i);
    color(cx, cz, cy, slope, c);
    for (let j = 0; j < 3; j++) colors.set([c.r, c.g, c.b], (i + j) * 3);
  }
  flat.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  flat.deleteAttribute('uv');
  const mesh = new THREE.Mesh(
    flat,
    new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, metalness: 0 }),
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
