// The dog. Call him and he trots along behind the two of you through town;
// step inside a place and he finds somewhere soft to nap (or sits and waits
// by the door). At the beach house he is already painted into the rooms.

import type { Pt, Stage } from './stage';
import type { Walkers } from './town';

type Rest = { x: number; y: number; w: number; pose: 'sleep' | 'sit'; flip?: boolean };

/** where he settles in each place: the middle of his feet, and how wide he is (both as parts of the picture) */
const REST: Record<string, Rest> = {
  'cafe-front': { x: 0.5, y: 0.8, w: 0.11, pose: 'sit' },
  'cafe-inside': { x: 0.3, y: 0.8, w: 0.2, pose: 'sleep' },
  'post-inside': { x: 0.42, y: 0.84, w: 0.23, pose: 'sleep' },
  'cinema-inside': { x: 0.79, y: 0.578, w: 0.17, pose: 'sleep' },
  'lighthouse-inside': { x: 0.3, y: 0.815, w: 0.2, pose: 'sleep', flip: true },
  'arcade-inside': { x: 0.5, y: 0.8, w: 0.22, pose: 'sleep' },
  'travel-inside': { x: 0.3, y: 0.88, w: 0.15, pose: 'sit' },
  'house-front': { x: 0.63, y: 0.8, w: 0.1, pose: 'sit' },
  'cinema-front': { x: 0.74, y: 0.85, w: 0.1, pose: 'sit' },
  'post-front': { x: 0.42, y: 0.88, w: 0.11, pose: 'sit', flip: true },
  'arcade-front': { x: 0.62, y: 0.86, w: 0.1, pose: 'sit' },
  'lighthouse-front': { x: 0.3, y: 0.8, w: 0.09, pose: 'sit', flip: true },
  'ferry-front': { x: 0.44, y: 0.78, w: 0.1, pose: 'sit' },
};

const KEY = 'olw.pup.with';
const SRC = { walk: '/art/pup-walk.webp', sit: '/art/pup-sit.webp', sleep: '/art/pup-sleep.webp' };
const RATIO = { walk: 300 / 274, sit: 220 / 375, sleep: 300 / 208 };

export class Pup {
  readonly el: HTMLButtonElement;
  private img: HTMLImageElement;
  private pos: Pt = { x: 0.5, y: 0.5 };
  /** the places the two of you walked through, for him to follow */
  private trail: Pt[] = [];
  private pose: keyof typeof SRC = 'sit';
  private facing = 1;
  private moving = false;
  private aspect = 1;

  constructor(
    private stage: Stage,
    private walkers: Walkers,
  ) {
    this.el = document.createElement('button');
    this.el.className = 'pup';
    this.el.dataset.spot = 'pup:with';
    this.img = document.createElement('img');
    this.img.alt = '';
    this.img.draggable = false;
    this.el.appendChild(this.img);
    this.el.appendChild(document.createElement('i'));
    const z = document.createElement('span');
    z.className = 'pup-z';
    z.textContent = 'z';
    this.el.appendChild(z);
    for (const src of Object.values(SRC)) new Image().src = src;
  }

  /** is he out with you (remembered on this phone)? */
  get out() {
    return localStorage.getItem(KEY) === '1';
  }

  setName(name: string | null) {
    this.el.setAttribute('aria-label', name ?? 'The dog');
  }

  /** call him over; in town he comes running from the beach house */
  call(scene: string, aspect: number) {
    localStorage.setItem(KEY, '1');
    this.enter(scene, aspect, true);
  }

  sendHome() {
    localStorage.removeItem(KEY);
    this.el.classList.add('leaving');
    setTimeout(() => {
      this.el.remove();
      this.el.classList.remove('leaving');
    }, 500);
  }

  /** a scene was just shown: put him where he belongs in it */
  enter(scene: string, aspect: number, running = false) {
    this.aspect = aspect;
    this.trail = [];
    this.moving = false;
    if (!this.out) return this.el.remove();
    if (scene === 'town') {
      const w = this.walkers.pos;
      const home = this.walkers.doorOf('house');
      const hh = this.walkers.height;
      const beside = { x: w.x + ((w.x > 0.8 ? -1 : 1) * hh * 0.62) / aspect, y: w.y + hh * 0.05 };
      // called from right outside the beach house: he's simply there, no run to make
      if (running && home && Math.hypot((home.x - w.x) * aspect, home.y - w.y) < this.walkers.height * 0.9) running = false;
      this.pos = running && home ? { ...home } : beside;
      if (running) this.trail = this.walkers.routeFrom(this.pos);
      this.setPose(running ? 'walk' : 'sit');
      this.stage.actors.appendChild(this.el);
      this.el.classList.toggle('arriving', !running);
      this.draw();
      return;
    }
    const r = REST[scene];
    if (!r) return this.el.remove();
    this.pos = { x: r.x, y: r.y };
    this.facing = r.flip ? -1 : 1;
    this.setPose(r.pose);
    this.el.style.width = `${r.w * 100}%`;
    this.stage.actors.appendChild(this.el);
    this.el.classList.add('arriving');
    this.place();
  }

  /** in town, every frame: trot after the two of you, and sit down next to them when they stop */
  update(dt: number) {
    if (!this.el.isConnected) return;
    const w = this.walkers.pos;
    const d = (p: Pt, q: Pt) => Math.hypot((p.x - q.x) * this.aspect, p.y - q.y);
    const h = this.walkers.height;
    const walking = this.walkers.walking;
    // remember where they went
    const last = this.trail[this.trail.length - 1];
    if (walking && (!last || d(last, w) > h * 0.25)) this.trail.push({ ...w });
    // while they walk he keeps a few steps behind; when they stop he comes round to sit beside them, where you can see him
    const side = this.pos.x >= w.x ? 1 : -1;
    const beside = { x: w.x + (side * h * 0.62) / this.aspect, y: w.y + h * 0.05 };
    const far = d(this.pos, w);
    const gap = h * 0.6;
    if (walking ? far <= gap : d(this.pos, beside) < h * 0.04) {
      if (!walking) this.trail = [];
      if (this.moving) {
        this.moving = false;
        this.setPose('sit');
        if (!walking) this.facing = side;
        this.draw();
      }
      return;
    }
    // quick enough to catch up, and quicker still when he has been left behind
    let step = (0.5 + Math.min(1.2, far * 4)) * (h / 0.17) * dt;
    if (!this.moving) {
      this.moving = true;
      this.setPose('walk');
    }
    while (step > 1e-6) {
      // close enough to them: leave the trail and head for his spot
      if (!walking && d(this.pos, w) < h * 1.1) this.trail = [];
      const t = this.trail[0] ?? (walking ? w : beside);
      const dist = d(this.pos, t);
      const dx = t.x - this.pos.x;
      if (Math.abs(dx) > 0.002) this.facing = dx > 0 ? -1 : 1;
      if (dist <= step) {
        this.pos = { ...t };
        step -= dist;
        if (!this.trail.length) break;
        this.trail.shift();
      } else {
        const k = step / dist;
        this.pos = { x: this.pos.x + (t.x - this.pos.x) * k, y: this.pos.y + (t.y - this.pos.y) * k };
        step = 0;
      }
      if (walking && d(this.pos, w) <= gap) break;
    }
    this.draw();
  }

  private setPose(p: keyof typeof SRC) {
    this.pose = p;
    if (!this.img.src.endsWith(SRC[p])) this.img.src = SRC[p];
    this.el.style.aspectRatio = String(RATIO[p]);
    this.el.classList.toggle('walking', p === 'walk');
    this.el.classList.toggle('asleep', p === 'sleep');
  }

  /** in town he is sized next to the two of you */
  private draw() {
    const h = this.walkers.height * (this.pose === 'walk' ? 0.4 : 0.46);
    this.el.style.width = `${((h * RATIO[this.pose]) / this.aspect) * 100}%`;
    this.place();
  }

  private place() {
    this.el.style.left = `${this.pos.x * 100}%`;
    this.el.style.top = `${this.pos.y * 100}%`;
    this.el.style.zIndex = String(Math.round(this.pos.y * 1000) + 1);
    this.img.style.transform = `scaleX(${this.facing})`;
  }
}
