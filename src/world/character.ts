// A character you control (or your partner, standing around town): walks,
// turns smoothly, plays idle and walk animations, and can sit down.

import * as THREE from 'three';
import { model } from '../core/assets';
import { resolveCollisions, type Level } from './level';

const SPEED = 3.4;
const RADIUS = 0.32;

export class Character {
  readonly root = new THREE.Group();
  heading = 0;
  private mixer: THREE.AnimationMixer | null = null;
  private actions: Record<string, THREE.AnimationAction> = {};
  private current = '';
  private target: THREE.Vector3 | null = null;
  private onArrive: (() => void) | null = null;
  private moving = false;
  private legs: Array<{ node: THREE.Object3D; rest: number }> = [];
  private body: THREE.Object3D | null = null;
  seated = false;
  private seatT = 0;

  static async create(tint?: { body?: number; accent?: number }) {
    const c = new Character();
    const m = await model('/models/platformer/character.glb', { height: 1.15 });
    c.body = m.root;
    c.root.add(m.root);
    if (tint) {
      m.root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
          if (tint.body) mat.color = new THREE.Color(tint.body);
          mesh.material = mat;
        }
      });
    }
    m.root.traverse((o) => {
      if (o.name === 'leg-left' || o.name === 'leg-right') c.legs.push({ node: o, rest: o.rotation.x });
    });
    c.mixer = new THREE.AnimationMixer(m.root);
    for (const clip of m.animations) c.actions[clip.name] = c.mixer.clipAction(clip);
    c.play('idle');
    // soft round shadow blob under the feet (reads well even without real shadows)
    const blob = new THREE.Mesh(
      new THREE.CircleGeometry(0.34, 20),
      new THREE.MeshBasicMaterial({ color: 0x1f2a3a, transparent: true, opacity: 0.22, depthWrite: false }),
    );
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.02;
    blob.renderOrder = 1;
    c.root.add(blob);
    return c;
  }

  private play(name: string, fade = 0.2) {
    if (this.current === name || !this.actions[name]) return;
    const next = this.actions[name];
    const prev = this.actions[this.current];
    next.reset().setEffectiveWeight(1).fadeIn(fade).play();
    if (prev) prev.fadeOut(fade);
    this.current = name;
  }

  get position() {
    return this.root.position;
  }

  place(pos: THREE.Vector3, heading: number) {
    this.root.position.copy(pos);
    this.heading = heading;
    this.root.rotation.y = heading;
    this.target = null;
    this.stand(true);
  }

  walkTo(p: THREE.Vector3, onArrive?: () => void) {
    if (this.seated) this.stand();
    this.target = p.clone();
    this.onArrive = onArrive ?? null;
  }

  cancelWalk() {
    this.target = null;
    this.onArrive = null;
  }

  sit(seat: THREE.Vector3, facing: number) {
    this.target = null;
    this.root.position.copy(seat);
    this.heading = facing;
    this.root.rotation.y = facing;
    this.seated = true;
    this.play('static', 0.15);
  }

  stand(instant = false) {
    if (!this.seated && !instant) return;
    this.seated = false;
    if (instant) this.seatT = 0;
    this.play('idle', 0.2);
  }

  /** dir: desired movement on the ground plane (length 0..1) */
  update(dt: number, dir: THREE.Vector3, level: Level) {
    let move = dir;
    if (dir.lengthSq() > 0.0025) {
      this.target = null;
      this.onArrive = null;
      if (this.seated) this.stand();
    } else if (this.target) {
      const to = new THREE.Vector3(this.target.x - this.root.position.x, 0, this.target.z - this.root.position.z);
      const d = to.length();
      if (d < 0.12) {
        const cb = this.onArrive;
        this.target = null;
        this.onArrive = null;
        move = new THREE.Vector3();
        cb?.();
      } else {
        move = to.multiplyScalar(1 / d).multiplyScalar(Math.min(1, d / 0.6 + 0.35));
      }
    } else {
      move = new THREE.Vector3();
    }

    const amount = Math.min(1, move.length());
    this.moving = amount > 0.05 && !this.seated;
    if (this.moving) {
      const step = move.clone().normalize().multiplyScalar(SPEED * amount * dt);
      const p = this.root.position;
      const before = p.clone();
      // slide along edges: try the full step, then each axis on its own
      const tryMove = (sx: number, sz: number) => {
        const n = before.clone().add(new THREE.Vector3(sx, 0, sz));
        resolveCollisions(n, RADIUS, level.colliders);
        return level.walkable(n.x, n.z) ? n : null;
      };
      // try straight ahead, then veer a little either way so you glide
      // around round things (the fountain, trees) instead of stopping dead
      const len = step.length();
      let next: THREE.Vector3 | null = null;
      for (const a of [0, 0.55, -0.55, 1.05, -1.05]) {
        const c = Math.cos(a), sn = Math.sin(a);
        const n = tryMove(step.x * c + step.z * sn, -step.x * sn + step.z * c);
        if (n && n.distanceTo(before) >= len * 0.45) {
          next = n;
          break;
        }
      }
      next ??= tryMove(step.x, 0) ?? tryMove(0, step.z);
      if (next) p.copy(next);
      else if (this.target) this.target = null; // can't get there, stop trying
      const want = Math.atan2(move.x, move.z);
      let delta = want - this.heading;
      delta = Math.atan2(Math.sin(delta), Math.cos(delta));
      this.heading += delta * (1 - Math.exp(-dt * 12));
      this.root.rotation.y = this.heading;
      this.play('walk', 0.15);
      if (this.actions.walk) this.actions.walk.timeScale = 0.6 + amount * 0.9;
    } else if (!this.seated) {
      this.play('idle', 0.25);
    }

    // follow the ground, and ease in/out of the seated pose
    const ground = level.height(this.root.position.x, this.root.position.z);
    this.seatT += ((this.seated ? 1 : 0) - this.seatT) * (1 - Math.exp(-dt * 10));
    if (!this.seated) this.root.position.y += (ground - this.root.position.y) * (1 - Math.exp(-dt * 20));
    // animation first, then bend the legs on top of it for the seated pose
    this.mixer?.update(dt);
    if (this.seatT > 0.001) for (const leg of this.legs) leg.node.rotation.x = leg.rest + (-Math.PI / 2.2) * this.seatT;
    if (this.body) this.body.position.y = -0.1 * this.seatT;
  }

  get isMoving() {
    return this.moving;
  }
}
