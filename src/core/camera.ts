// Angled overhead camera that glides after the character. Pinch or scroll to
// zoom between a close, cozy view and a wider look around.

import * as THREE from 'three';

export interface CameraRig {
  distance: number;
  minDistance: number;
  maxDistance: number;
  /** degrees above the horizon */
  pitch: number;
  /** degrees, 0 = looking north (toward -z) */
  yaw: number;
  /** keep the target inside this box (x/z) if given */
  clamp?: { minX: number; maxX: number; minZ: number; maxZ: number };
}

export class FollowCamera {
  readonly camera: THREE.PerspectiveCamera;
  rig: CameraRig = { distance: 14, minDistance: 8, maxDistance: 24, pitch: 48, yaw: 0 };
  private target = new THREE.Vector3();
  private desired = new THREE.Vector3();
  private dist = 14;

  constructor() {
    this.camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.5, 400);
  }

  setRig(rig: CameraRig, at: THREE.Vector3) {
    this.rig = rig;
    this.dist = rig.distance;
    this.target.copy(at);
    this.place(1);
  }

  zoom(factor: number) {
    this.rig.distance = THREE.MathUtils.clamp(this.rig.distance * factor, this.rig.minDistance, this.rig.maxDistance);
  }

  /** Unit vectors for "screen right" and "screen down" projected onto the ground. */
  groundAxes() {
    const yaw = THREE.MathUtils.degToRad(this.rig.yaw);
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const down = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    return { right, down };
  }

  update(dt: number, follow: THREE.Vector3) {
    this.desired.copy(follow);
    this.desired.y += 0.8;
    const c = this.rig.clamp;
    if (c) {
      this.desired.x = THREE.MathUtils.clamp(this.desired.x, c.minX, c.maxX);
      this.desired.z = THREE.MathUtils.clamp(this.desired.z, c.minZ, c.maxZ);
    }
    const k = 1 - Math.exp(-dt * 5);
    this.target.lerp(this.desired, k);
    this.dist += (this.rig.distance - this.dist) * (1 - Math.exp(-dt * 6));
    this.place(k);
  }

  private place(_k: number) {
    const pitch = THREE.MathUtils.degToRad(this.rig.pitch);
    const yaw = THREE.MathUtils.degToRad(this.rig.yaw);
    // tall phone screens see less width, so pull back a little more
    const d = this.dist * (this.camera.aspect < 1 ? 1.4 : 1);
    const horiz = Math.cos(pitch) * d;
    this.camera.position.set(
      this.target.x + Math.sin(yaw) * horiz,
      this.target.y + Math.sin(pitch) * d,
      this.target.z + Math.cos(yaw) * horiz,
    );
    this.camera.lookAt(this.target);
  }

  resize() {
    this.camera.aspect = innerWidth / innerHeight;
    // on tall phone screens widen the view a little so the town doesn't feel cramped
    this.camera.fov = this.camera.aspect < 1 ? 46 : 38;
    this.camera.updateProjectionMatrix();
  }
}
