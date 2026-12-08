// What every place you can be in (the town, the beach house...) provides to
// the game: its scene, how the camera sits, where the ground is, what you
// bump into, and the things you can use.

import * as THREE from 'three';
import type { CameraRig } from '../core/camera';

export type Collider =
  | { kind: 'box'; minX: number; maxX: number; minZ: number; maxZ: number }
  | { kind: 'circle'; x: number; z: number; r: number };

export interface Interactable {
  id: string;
  /** button text, e.g. "Sit on the couch" */
  label: string;
  /** where the thing is */
  pos: THREE.Vector3;
  /** how close you need to be for the button to appear */
  radius: number;
  /** where the character walks to when the thing is tapped (defaults to pos) */
  approach?: THREE.Vector3;
  /** meshes that count as "tapping this thing" */
  hit?: THREE.Object3D;
  action: () => void;
}

export interface Spawn {
  pos: THREE.Vector3;
  heading: number;
}

export interface Level {
  id: string;
  /** shown in the corner, e.g. "Seaside town" or "Beach house" */
  title: string;
  scene: THREE.Scene;
  rig: CameraRig;
  colliders: Collider[];
  interactables: Interactable[];
  /** the light that casts shadows; the game keeps it centred on the player */
  sun?: THREE.DirectionalLight;
  spawn(from?: string): Spawn;
  height(x: number, z: number): number;
  walkable(x: number, z: number): boolean;
  update(dt: number, t: number, player: THREE.Vector3): void;
  /** meshes the "tap to walk here" ray can land on */
  ground: THREE.Object3D[];
}

/** Push a circle (the character) out of every collider it overlaps. */
export function resolveCollisions(pos: THREE.Vector3, r: number, colliders: Collider[]) {
  for (const c of colliders) {
    if (c.kind === 'circle') {
      const dx = pos.x - c.x, dz = pos.z - c.z;
      const d = Math.hypot(dx, dz);
      const min = r + c.r;
      if (d < min && d > 1e-6) {
        pos.x = c.x + (dx / d) * min;
        pos.z = c.z + (dz / d) * min;
      }
    } else {
      const cx = THREE.MathUtils.clamp(pos.x, c.minX, c.maxX);
      const cz = THREE.MathUtils.clamp(pos.z, c.minZ, c.maxZ);
      const dx = pos.x - cx, dz = pos.z - cz;
      const d = Math.hypot(dx, dz);
      if (d < r) {
        if (d > 1e-6) {
          pos.x = cx + (dx / d) * r;
          pos.z = cz + (dz / d) * r;
        } else {
          // centre is inside the box: push out the shortest way
          const pushes = [
            [c.minX - r - pos.x, 0],
            [c.maxX + r - pos.x, 0],
            [0, c.minZ - r - pos.z],
            [0, c.maxZ + r - pos.z],
          ];
          pushes.sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]));
          pos.x += pushes[0][0];
          pos.z += pushes[0][1];
        }
      }
    }
  }
}
