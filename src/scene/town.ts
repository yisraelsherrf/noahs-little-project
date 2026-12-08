// The living town: places every sprite, moves the two avatars along the street
// network, runs the little bits of life (smoke, gulls, boats, crabs, fireflies,
// the lighthouse beam) and draws it all in depth order.

import { C, silhouette, rng, disc } from '../art/core';
import * as B from '../art/buildings';
import type { Sprite } from '../art/buildings';
import * as P from '../art/props';
import { avatarSprite, DEFAULT_LOOKS, type Look, type Dir } from '../art/avatar';
import { W, H, PLACES, NODES, EDGES, DECOR, FERRY_POS, type PlaceId, type PlaceInfo } from './layout';
import { buildTerrain, MARGIN } from './terrain';
import { Water } from './water';
import { Lighting } from './lighting';

interface Obj {
  sprite: Sprite;
  x: number;
  y: number;
  kind: string;
  place?: PlaceId;
  sil?: HTMLCanvasElement;
}

interface Particle {
  kind: 'smoke' | 'heart';
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
}

const DOORS = new Set<string>(['cafe', 'house', 'cinema', 'post', 'arcade', 'lighthouse']);
const WANDER = ['cafe', 'house', 'cinema', 'post', 'arcade', 'lighthouse', 'beach', 'beach2', 'dockEnd', 'upHouse', 'stPost'];

const ADJ: Record<string, string[]> = {};
for (const e of EDGES) {
  (ADJ[e.a] ??= []).push(e.b);
  (ADJ[e.b] ??= []).push(e.a);
}

function route(from: string, to: string): string[] {
  const prev: Record<string, string | null> = { [from]: null };
  const q = [from];
  while (q.length) {
    const n = q.shift()!;
    if (n === to) break;
    for (const m of ADJ[n] ?? []) if (!(m in prev)) { prev[m] = n; q.push(m); }
  }
  if (!(to in prev)) return [];
  const out: string[] = [];
  for (let n: string | null = to; n && n !== from; n = prev[n]) out.unshift(n);
  return out;
}

class Walker {
  x: number;
  y: number;
  dir: Dir = 'down';
  frame = 0;
  private animT = 0;
  private path: string[] = [];
  state: 'walk' | 'idle' | 'inside' = 'idle';
  private wait: number;
  node: string;
  visible = true;

  constructor(public look: Look, start: string, private r: () => number, delay: number) {
    this.node = start;
    [this.x, this.y] = NODES[start];
    this.wait = delay;
  }

  update(dt: number) {
    if (this.state === 'inside') {
      this.wait -= dt;
      if (this.wait <= 0) { this.visible = true; this.state = 'idle'; this.wait = 0.8 + this.r(); this.dir = 'down'; }
      return;
    }
    if (this.state === 'idle') {
      this.wait -= dt;
      if (this.wait <= 0) {
        let target = this.node;
        while (target === this.node) target = WANDER[Math.floor(this.r() * WANDER.length)];
        this.path = route(this.node, target);
        this.state = this.path.length ? 'walk' : 'idle';
        this.wait = 1;
      }
      this.frame = 0;
      return;
    }
    const [tx, ty] = NODES[this.path[0]];
    const dx = tx - this.x, dy = ty - this.y;
    const dist = Math.hypot(dx, dy);
    const step = 15 * dt;
    if (dist <= step) {
      this.x = tx; this.y = ty;
      this.node = this.path.shift()!;
      if (!this.path.length) {
        if (DOORS.has(this.node)) { this.state = 'inside'; this.visible = false; this.wait = 4 + this.r() * 6; }
        else { this.state = 'idle'; this.wait = 2 + this.r() * 4; this.dir = 'down'; }
      }
    } else {
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
      this.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    }
    this.animT += dt;
    if (this.animT > 0.14) {
      this.animT = 0;
      this.frame = (this.frame + 1) % 4;
    }
  }

  sprite(): HTMLCanvasElement {
    const side = this.dir === 'left' || this.dir === 'right';
    const seq = side ? [0, 1, 0, 1] : [0, 1, 0, 2];
    return avatarSprite(this.look, this.dir, this.state === 'walk' ? seq[this.frame] : 0);
  }
}

export interface PlaceHit {
  info: PlaceInfo;
  /** top-centre of the building in world pixels (for anchoring a label) */
  top: [number, number];
}

export class Town {
  readonly lighting = new Lighting();
  private terrain = buildTerrain();
  private water = new Water(this.terrain);
  private waterT = -1;
  private objs: Obj[] = [];
  private placeObjs = new Map<PlaceId, Obj>();
  private walkers: Walker[];
  private particles: Particle[] = [];
  private r = rng(7);
  private t = 0;
  private emitT = 0;
  private heartCool = 4;
  private ferry = P.ferry();
  private sail = P.sailboat();
  private boats = [P.rowboat(3), P.rowboat(11)];
  private gullFrames = [P.gull(0), P.gull(1)];
  private crabFrames = [P.crab(0), P.crab(1)];
  private heartImg = P.heart();
  private gulls = [0, 1, 2, 3].map((i) => ({ x: i * 80, y: 60 + i * 110, speed: 10 + i * 3, phase: i * 1.7 }));
  private fireflies: Array<{ x: number; y: number; p: number }> = [];
  private lamps: Array<[number, number]> = [];
  selected: PlaceId | null = null;
  hasMail = true;
  reducedMotion = false;

  constructor(looks: [Look, Look] = DEFAULT_LOOKS) {
    const builders: Record<PlaceId, () => Sprite> = {
      house: B.beachHouse, cafe: B.cafe, cinema: B.cinema, post: B.postOffice, arcade: B.arcade, lighthouse: B.lighthouse,
    };
    for (const p of PLACES) {
      const sprite = builders[p.id]();
      const o: Obj = { sprite, x: p.x, y: p.y, kind: 'place', place: p.id, sil: silhouette(sprite.img, '#ffffff') };
      this.objs.push(o);
      this.placeObjs.set(p.id, o);
    }
    for (const [kind, x, y, seed] of DECOR) {
      const sprite =
        kind === 'pine' ? P.pine(seed) : kind === 'tree' ? P.roundTree(seed) : kind === 'palm' ? P.palm(seed)
        : kind === 'bush' ? P.bush(seed) : kind === 'lamp' ? P.lamp() : kind === 'bench' ? P.bench()
        : kind === 'table' ? P.cafeTable(seed) : kind === 'mailbox' ? P.mailbox() : kind === 'umbrella' ? P.beachUmbrella(seed)
        : kind === 'towel' ? P.towel(seed) : kind === 'castle' ? P.sandcastle() : P.rowboat(seed);
      this.objs.push({ sprite, x, y, kind });
      if (kind === 'lamp') this.lamps.push([x, y - 15]);
    }
    const fr = rng(99);
    for (let i = 0; i < 18; i++) this.fireflies.push({ x: 20 + fr() * 240, y: 90 + fr() * 300, p: fr() * 10 });
    this.walkers = [new Walker(looks[0], 'upHouse', this.r, 1.5), new Walker(looks[1], 'up98', this.r, 3)];
  }

  setLooks(looks: [Look, Look]) {
    this.walkers[0].look = looks[0];
    this.walkers[1].look = looks[1];
  }

  update(dt: number) {
    this.t += dt;
    this.lighting.update(dt);
    for (const w of this.walkers) w.update(dt);

    // hearts when the two meet
    const [a, b] = this.walkers;
    this.heartCool -= dt;
    if (a.visible && b.visible && this.heartCool <= 0 && Math.hypot(a.x - b.x, a.y - b.y) < 14) {
      this.heartCool = 7;
      this.particles.push({ kind: 'heart', x: (a.x + b.x) / 2 - 3, y: Math.min(a.y, b.y) - 24, vx: 0, vy: -6, life: 0, max: 2.2, size: 1 });
    }

    // chimney and funnel smoke
    this.emitT -= dt;
    if (this.emitT <= 0) {
      this.emitT = this.reducedMotion ? 1.2 : 0.45;
      const bob = this.ferryBob();
      for (const [x, y] of [[163, 174], [30, 202], [52, 533 + bob]] as const) {
        this.particles.push({ kind: 'smoke', x, y, vx: 2 + this.r() * 2, vy: -5 - this.r() * 3, life: 0, max: 3 + this.r(), size: 1 + this.r() });
      }
    }
    for (const p of this.particles) {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'smoke') p.size += dt * 0.7;
    }
    this.particles = this.particles.filter((p) => p.life < p.max);
    for (const g of this.gulls) {
      g.x += g.speed * dt;
      if (g.x > W + 30) g.x = -30;
    }
  }

  private ferryBob() {
    return Math.round(Math.sin(this.t * 1.3));
  }

  hitTest(wx: number, wy: number): PlaceHit | null {
    // front-most first
    const sorted = [...this.placeObjs.values()].sort((p, q) => q.y - p.y);
    for (const o of sorted) {
      const s = o.sprite;
      const x0 = o.x - s.ax, y0 = o.y - s.ay;
      if (wx >= x0 + 2 && wx <= x0 + s.img.width - 2 && wy >= y0 + 2 && wy <= y0 + s.img.height + 2) {
        const info = PLACES.find((p) => p.id === o.place)!;
        return { info, top: [o.x, y0] };
      }
    }
    return null;
  }

  placeTop(id: PlaceId): [number, number] {
    const o = this.placeObjs.get(id)!;
    return [o.x, o.y - o.sprite.ay];
  }

  render(g: CanvasRenderingContext2D, camX: number, camY: number, bw: number, bh: number) {
    const t = this.t;
    if (t - this.waterT > (this.reducedMotion ? 0.4 : 0.12)) {
      this.water.update(t);
      this.waterT = t;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    g.fillStyle = C.seaDeep;
    g.fillRect(0, 0, bw, bh);
    g.translate(-camX, -camY);
    if (this.water.pattern) {
      g.fillStyle = this.water.pattern;
      g.fillRect(camX, camY, bw, bh);
    }
    g.drawImage(this.water.canvas, -MARGIN, -MARGIN);
    g.drawImage(this.terrain.canvas, 0, 0);

    // things floating on the water
    const sx = ((t * 4) % (W + 40)) - 20;
    g.drawImage(this.sail.img, Math.round(sx - this.sail.ax), Math.round(26 + Math.sin(t * 1.1) - this.sail.ay));
    const boatSpots: Array<[number, number]> = [[226, 566], [178, 616]];
    this.boats.forEach((s, i) => {
      const [bx, by] = boatSpots[i];
      const x = bx + Math.sin(t * 0.15 + i * 2) * 14;
      const y = by + Math.round(Math.sin(t * 1.4 + i));
      g.drawImage(s.img, Math.round(x - s.ax), Math.round(y - s.ay));
    });
    const fb = this.ferryBob();
    g.drawImage(this.ferry.img, FERRY_POS.x - this.ferry.ax, FERRY_POS.y - this.ferry.ay + fb);

    // depth-sorted world
    type Drawable = { y: number; draw: () => void };
    const list: Drawable[] = [];
    for (const o of this.objs) {
      list.push({
        y: o.y,
        draw: () => {
          const x0 = o.x - o.sprite.ax, y0 = o.y - o.sprite.ay;
          if (o.place && o.place === this.selected && o.sil) {
            g.globalAlpha = 0.7 + 0.3 * Math.sin(t * 5);
            for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(o.sil, x0 + ox, y0 + oy);
            g.globalAlpha = 1;
          }
          g.drawImage(o.sprite.img, x0, y0);
        },
      });
    }
    for (const w of this.walkers) {
      if (!w.visible) continue;
      list.push({
        y: w.y,
        draw: () => {
          const img = w.sprite();
          const bob = w.state === 'walk' && w.frame % 2 === 1 ? -1 : 0;
          // soft shadow
          g.fillStyle = 'rgba(43,36,56,0.25)';
          g.fillRect(Math.round(w.x) - 4, Math.round(w.y) - 1, 8, 2);
          g.drawImage(img, Math.round(w.x) - 5, Math.round(w.y) - 17 + bob);
        },
      });
    }
    // crabs
    [[150, 488, 0], [228, 494, 1]].forEach(([cx, cy, i]) => {
      const x = cx + Math.sin(t * 0.5 + i * 3) * 10;
      list.push({ y: cy, draw: () => g.drawImage(this.crabFrames[Math.floor(t * 6) % 2], Math.round(x) - 3, cy - 3) });
    });
    list.sort((p, q) => p.y - q.y);
    for (const d of list) d.draw();

    this.drawCinemaBulbs(g, false);
    this.drawMailFlag(g);

    // particles
    for (const p of this.particles) {
      const k = p.life / p.max;
      if (p.kind === 'smoke') {
        g.globalAlpha = 0.55 * (1 - k);
        disc(g, p.x, p.y, Math.round(p.size), k < 0.3 ? '#ffffff' : '#e6e1ea');
      } else {
        g.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
        g.drawImage(this.heartImg, Math.round(p.x), Math.round(p.y + Math.sin(p.life * 6)));
      }
    }
    g.globalAlpha = 1;

    // gulls overhead
    for (const gl of this.gulls) {
      const y = gl.y + Math.sin(t * 0.8 + gl.phase) * 6;
      g.drawImage(this.gullFrames[Math.floor(t * 4 + gl.phase) % 2], Math.round(gl.x), Math.round(y));
    }

    // drifting cloud shadows by day
    const glow = this.lighting.glow;
    if (glow < 0.4) {
      g.save();
      g.globalCompositeOperation = 'multiply';
      g.globalAlpha = 0.1 * (1 - glow / 0.4);
      g.fillStyle = '#6b7a99';
      for (let i = 0; i < 2; i++) {
        const cx = ((t * 3 + i * 170) % (W + 160)) - 80;
        const cy = 160 + i * 230;
        disc(g, cx, cy, 52, '#6b7a99', 22);
        disc(g, cx + 30, cy - 10, 30, '#6b7a99', 14);
      }
      g.restore();
    }

    // evening and night
    this.lighting.tint(g, bw, bh);
    if (glow > 0.02) this.drawLights(g, glow);
  }

  private drawCinemaBulbs(g: CanvasRenderingContext2D, litOnly: boolean) {
    const o = this.placeObjs.get('cinema')!;
    const x0 = o.x - o.sprite.ax, y0 = o.y - o.sprite.ay;
    const step = Math.floor(this.t * 5);
    B.CINEMA_BULBS.forEach(([bx, by], i) => {
      const lit = (i + step) % 3 === 0;
      if (litOnly && !lit) return;
      g.fillStyle = lit ? C.litBright : C.yellowDark;
      g.fillRect(x0 + bx, y0 + by, 1, 1);
    });
  }

  private drawMailFlag(g: CanvasRenderingContext2D) {
    const x = 170, y = 369;
    g.fillStyle = C.outline;
    if (this.hasMail) {
      g.fillRect(x, y, 1, 6);
      const wave = Math.floor(this.t * 3) % 2;
      g.fillStyle = C.red;
      g.fillRect(x + 1, y, 3, 2);
      g.fillRect(x + 4, y + wave, 1, 1);
    } else {
      g.fillRect(x, y + 4, 4, 1);
      g.fillStyle = C.red;
      g.fillRect(x + 4, y + 4, 2, 1);
    }
  }

  private drawLights(g: CanvasRenderingContext2D, glow: number) {
    const t = this.t;
    // emissive pixels
    g.globalAlpha = glow;
    for (const o of this.objs) {
      if (!o.sprite.glow) continue;
      let a = glow;
      if (o.place === 'arcade') a *= 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 3.1);
      g.globalAlpha = a;
      g.drawImage(o.sprite.glow, o.x - o.sprite.ax, o.y - o.sprite.ay);
    }
    if (this.ferry.glow) g.drawImage(this.ferry.glow, FERRY_POS.x - this.ferry.ax, FERRY_POS.y - this.ferry.ay + this.ferryBob());
    g.globalAlpha = glow;
    this.drawCinemaBulbs(g, true);
    g.globalAlpha = 1;

    // halos
    g.save();
    g.globalCompositeOperation = 'lighter';
    const halo = (x: number, y: number, r: number, rgb: string, a: number) => {
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `rgba(${rgb},${a})`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    for (const [x, y] of this.lamps) halo(x, y, 16, '255,196,110', 0.32 * glow);
    halo(234, 346, 26, '255,110,200', (0.22 + 0.06 * Math.sin(t * 9)) * glow);
    halo(52, 350, 24, '255,214,130', 0.22 * glow);
    halo(FERRY_POS.x - 10, FERRY_POS.y - 20, 30, '255,200,120', 0.12 * glow);

    // lighthouse beam
    const lx = 226, ly = 73;
    const ang = t * 0.7;
    const len = 190;
    for (const off of [0, Math.PI]) {
      const a0 = ang + off;
      const grad = g.createRadialGradient(lx, ly, 0, lx, ly, len);
      grad.addColorStop(0, `rgba(255,236,170,${0.34 * glow})`);
      grad.addColorStop(1, 'rgba(255,236,170,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(lx, ly);
      g.arc(lx, ly, len, a0 - 0.13, a0 + 0.13);
      g.closePath();
      g.fill();
    }
    halo(lx, ly, 18, '255,240,190', 0.55 * glow);

    // fireflies
    for (const f of this.fireflies) {
      const blink = Math.sin(t * 2.2 + f.p * 3);
      if (blink < 0.2) continue;
      const x = Math.round(f.x + Math.sin(t * 0.4 + f.p) * 8);
      const y = Math.round(f.y + Math.cos(t * 0.33 + f.p) * 5);
      halo(x, y, 4, '220,255,140', 0.45 * glow * blink);
      g.fillStyle = `rgba(240,255,180,${glow * blink})`;
      g.fillRect(x, y, 1, 1);
    }
    g.restore();
  }
}

export { W, H };
// re-export for the UI
export type { PlaceId, PlaceInfo };
