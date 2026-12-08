// Runs the world: draws each frame, moves your character from the joystick
// or taps, shows the right button when you're near something, and fades
// between the town and the inside of the beach house.

import * as THREE from 'three';
import { FollowCamera } from './core/camera';
import { Input } from './core/input';
import { Character } from './world/character';
import type { Level, Interactable } from './world/level';
import { createOutdoor, type Label } from './world/outdoor';
import { createInterior } from './world/interior';
import { moodAt, currentHour } from './world/sky';
import { Hud } from './ui/hud';
import { Panels } from './ui/panels';

type Town = Awaited<ReturnType<typeof createOutdoor>>;
type House = ReturnType<typeof createInterior> & { setNight(n: number): void };

export class Game {
  private renderer: THREE.WebGLRenderer;
  private cam = new FollowCamera();
  private input: Input;
  private hud: Hud;
  private panels: Panels;
  player!: Character;
  level!: Level;
  private town!: Town;
  private house!: House;
  private clock = new THREE.Clock();
  private t = 0;
  private busy = false;
  private near: Interactable | null = null;
  private ray = new THREE.Raycaster();
  private marker: THREE.Mesh;
  private markerT = 0;
  private moodTimer = 0;
  private hintShown = false;

  constructor(private app: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    app.appendChild(this.renderer.domElement);

    this.hud = new Hud(app);
    this.panels = new Panels(app);
    this.input = new Input(this.renderer.domElement, this.hud.root);
    this.input.onTap = (x, y) => this.tap(x, y);
    this.input.onZoom = (f) => this.cam.zoom(f);
    this.input.onFirstMove = () => this.hud.showHint(false);
    this.hud.onAction = () => this.useNearby();
    this.panels.onClose = () => {};

    this.marker = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.32, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }),
    );
    this.marker.rotation.x = -Math.PI / 2;
    this.marker.renderOrder = 5;

    addEventListener('resize', () => this.resize());
    this.resize();
  }

  async start() {
    const hooks = {
      toast: (m: string) => this.hud.toast(m),
      sit: (seat: THREE.Vector3, facing: number) => this.player.sit(seat, facing),
    };
    const [town, player] = await Promise.all([
      createOutdoor({ ...hooks, enterHouse: () => this.go('house') }),
      Character.create(),
    ]);
    this.town = town;
    this.player = player;
    this.house = createInterior({
      ...hooks,
      exit: () => this.go('town', 'house'),
      openJar: () => this.panels.jar(),
      openTray: () => this.panels.tray(),
    }) as House;
    this.applyMood();

    const startIn = new URLSearchParams(location.search).get('at') === 'house' ? 'house' : 'town';
    this.setLevel(startIn === 'house' ? this.house : this.town);
    this.renderer.setAnimationLoop(() => this.frame());
    // let a couple of frames draw before revealing
    setTimeout(() => {
      this.hud.ready();
      setTimeout(() => {
        if (!this.hintShown) {
          this.hintShown = true;
          this.hud.showHint(true);
          setTimeout(() => this.hud.showHint(false), 9000);
        }
      }, 900);
    }, 250);
  }

  private setLevel(level: Level, from?: string) {
    this.level?.scene.remove(this.player.root, this.marker);
    this.level = level;
    level.scene.add(this.player.root, this.marker);
    const s = level.spawn(from);
    this.player.place(s.pos, s.heading);
    this.cam.setRig(level.rig, s.pos);
    this.hud.setPlace(level.title, level.id === 'house' ? '🏠' : '🌊');
    this.hud.setLabels(level === this.town ? (this.town.labels as Label[]) : []);
    this.near = null;
    this.hud.setAction(null);
  }

  async go(id: 'town' | 'house', from?: string) {
    if (this.busy) return;
    this.busy = true;
    this.player.cancelWalk();
    await this.hud.fade(true);
    this.setLevel(id === 'house' ? this.house : this.town, from);
    // a frame to settle so the camera doesn't swoop
    this.cam.update(1, this.player.position);
    await new Promise((r) => setTimeout(r, 120));
    await this.hud.fade(false);
    this.busy = false;
  }

  private applyMood() {
    const m = moodAt(currentHour());
    this.town.applyMood(m);
    this.house.setNight(m.night);
  }

  tap(x: number, y: number) {
    if (this.busy || this.panels.isOpen) return;
    const ndc = new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
    this.ray.setFromCamera(ndc, this.cam.camera);
    const hits = this.level.interactables.filter((i) => i.hit).map((i) => i.hit!) as THREE.Object3D[];
    const ih = hits.length ? this.ray.intersectObjects(hits, false)[0] : undefined;
    if (ih) {
      const it = this.level.interactables.find((i) => i.hit === ih.object);
      if (it) return this.goUse(it);
    }
    const gh = this.ray.intersectObjects(this.level.ground, false)[0];
    if (!gh) return;
    const p = gh.point;
    const close = this.level.interactables
      .map((i) => ({ i, d: Math.hypot(i.pos.x - p.x, i.pos.z - p.z) }))
      .filter((o) => o.d < 0.9)
      .sort((a, b) => a.d - b.d)[0];
    if (close) return this.goUse(close.i);
    if (!this.level.walkable(p.x, p.z)) return;
    const dest = new THREE.Vector3(p.x, this.level.height(p.x, p.z), p.z);
    this.player.walkTo(dest);
    this.marker.position.set(p.x, dest.y + 0.05, p.z);
    this.markerT = 1;
  }

  private goUse(it: Interactable) {
    const to = it.approach ?? it.pos;
    const d = Math.hypot(to.x - this.player.position.x, to.z - this.player.position.z);
    if (d < 0.3) return it.action();
    this.player.walkTo(new THREE.Vector3(to.x, this.level.height(to.x, to.z), to.z), () => it.action());
  }

  private useNearby() {
    if (this.busy) return;
    if (this.player.seated) {
      this.player.stand();
      return;
    }
    if (this.near) this.goUse(this.near);
  }

  private frame() {
    const dt = Math.min(0.05, this.clock.getDelta());
    this.t += dt;

    // steering in screen space -> direction on the ground
    const s = this.panels.isOpen || this.busy ? { x: 0, y: 0 } : this.input.read();
    const { right, down } = this.cam.groundAxes();
    const dir = right.multiplyScalar(s.x).add(down.multiplyScalar(s.y));
    this.player.update(dt, dir, this.level);

    // what's nearby?
    let best: Interactable | null = null;
    let bestD = Infinity;
    const p = this.player.position;
    for (const it of this.level.interactables) {
      const d = Math.hypot(it.pos.x - p.x, it.pos.z - p.z);
      if (d < it.radius && d < bestD) {
        best = it;
        bestD = d;
      }
    }
    this.near = best;
    if (this.panels.isOpen || this.busy) this.hud.setAction(null);
    else if (this.player.seated) this.hud.setAction('Stand up');
    else this.hud.setAction(best && !this.player.isMoving ? best.label : best ? best.label : null);

    // tap marker fades out
    if (this.markerT > 0) {
      this.markerT = Math.max(0, this.markerT - dt * 1.4);
      const m = this.marker.material as THREE.MeshBasicMaterial;
      m.opacity = this.markerT * 0.8;
      const sc = 1 + (1 - this.markerT) * 0.6;
      this.marker.scale.set(sc, sc, sc);
    }

    // check the clock now and then so evening arrives on its own
    this.moodTimer += dt;
    if (this.moodTimer > 30) {
      this.moodTimer = 0;
      this.applyMood();
    }

    this.level.update(dt, this.t, p);
    this.cam.update(dt, p);
    this.hud.updateLabels(this.cam.camera, p);
    this.renderer.render(this.level.scene, this.cam.camera);
  }

  private resize() {
    this.renderer.setSize(innerWidth, innerHeight);
    this.cam.resize();
  }
}
