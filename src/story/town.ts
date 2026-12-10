// The town map: one big painting (a day and an evening version) with
// name tags on each place, little living touches, and the two of you
// walking along the cobblestone paths to wherever you tap.
// This is the front; the other three sides are in town-sides.ts.

import type { Looks } from '../net/api';
import { pinsSvg, svgUrl } from '../ui/faces';
import { TALL, tall, type Pt, type SceneDef, type Stage, type WalkMap } from './stage';

export const TOWN: SceneDef = tall({
  id: 'town',
  title: 'Our little town',
  icon: '🌅',
  aspect: 1360 / 2048,
  day: '/art/town-day.webp',
  night: '/art/town-evening.webp',
  focus: { x: 0.47, y: 0.62 },
  spots: [
    { id: 'house', label: 'Beach house', icon: '🏡', at: { x: 0.175, y: 0.53 }, hit: { x: 0.15, y: 0.62, r: 0.15 } },
    { id: 'cafe', label: 'Café', icon: '☕', at: { x: 0.25, y: 0.385 }, hit: { x: 0.2, y: 0.36, r: 0.17 } },
    { id: 'cinema', label: 'Cinema', icon: '🎬', at: { x: 0.44, y: 0.2 }, hit: { x: 0.43, y: 0.27, r: 0.1 } },
    { id: 'post', label: 'Post office', icon: '📮', at: { x: 0.68, y: 0.29 }, hit: { x: 0.67, y: 0.36, r: 0.1 } },
    { id: 'arcade', label: 'Arcade', icon: '🕹️', at: { x: 0.885, y: 0.34 }, hit: { x: 0.9, y: 0.4, r: 0.1 } },
    { id: 'lighthouse', label: 'Lighthouse', icon: '✨', at: { x: 0.745, y: 0.07 }, hit: { x: 0.74, y: 0.14, r: 0.06 } },
    { id: 'fountain', label: 'Wishing fountain', icon: '⛲', at: { x: 0.54, y: 0.468 }, hit: { x: 0.54, y: 0.53, r: 0.08 } },
    { id: 'ferry', label: 'Seaplane', icon: '🛩️', at: { x: 0.9, y: 0.655 }, hit: { x: 0.91, y: 0.71, r: 0.09 } },
  ],
  effects: [
    // lantern posts and lamps
    ...[
      { x: 0.515, y: 0.372 }, { x: 0.654, y: 0.455 }, { x: 0.338, y: 0.51 }, { x: 0.529, y: 0.607 },
      { x: 0.775, y: 0.534 }, { x: 0.5, y: 0.811 }, { x: 0.235, y: 0.66 },
    ].map((at) => ({ kind: 'glow' as const, at, size: 0.11, night: true, flicker: true })),
    { kind: 'glow', at: { x: 0.59, y: 0.396 }, size: 0.07, night: true, flicker: true },
    { kind: 'glow', at: { x: 0.765, y: 0.4 }, size: 0.07, night: true, flicker: true },
    // the lighthouse lamp, the cinema sign and the arcade machines
    { kind: 'glow', at: { x: 0.741, y: 0.099 }, size: 0.12, night: true, flicker: true, color: '255, 236, 190' },
    { kind: 'pulse', at: { x: 0.47, y: 0.27 }, size: 0.2, night: true, colors: ['255, 205, 130', '255, 170, 120'] },
    { kind: 'pulse', at: { x: 0.9, y: 0.43 }, size: 0.2, night: true, colors: ['255, 120, 200', '120, 190, 255', '170, 255, 200'] },
    // warm windows
    ...[
      { x: 0.065, y: 0.375 }, { x: 0.155, y: 0.29 }, { x: 0.22, y: 0.285 }, { x: 0.12, y: 0.555 }, { x: 0.075, y: 0.69 },
      { x: 0.47, y: 0.235 }, { x: 0.64, y: 0.33 }, { x: 0.22, y: 0.46 },
    ].map((at) => ({ kind: 'glow' as const, at, size: 0.09, night: true, color: '255, 196, 120' })),
    // chimney smoke
    { kind: 'smoke', at: { x: 0.115, y: 0.185 } },
    { kind: 'smoke', at: { x: 0.28, y: 0.195 }, size: 0.04 },
    { kind: 'smoke', at: { x: 0.715, y: 0.262 }, size: 0.04 },
    { kind: 'smoke', at: { x: 0.165, y: 0.105 }, size: 0.035 },
    // light dancing on the water and the fountain
    {
      kind: 'glints',
      points: [
        { x: 0.93, y: 0.22 }, { x: 0.97, y: 0.26 }, { x: 0.88, y: 0.29 }, { x: 0.72, y: 0.79 }, { x: 0.83, y: 0.81 },
        { x: 0.93, y: 0.8 }, { x: 0.88, y: 0.86 }, { x: 0.97, y: 0.88 }, { x: 0.92, y: 0.94 }, { x: 0.69, y: 0.84 },
        { x: 0.91, y: 0.6 }, { x: 0.965, y: 0.63 }, { x: 0.78, y: 0.92 }, { x: 0.99, y: 0.75 },
      ],
    },
    { kind: 'glints', size: 0.012, points: [{ x: 0.53, y: 0.5 }, { x: 0.552, y: 0.512 }, { x: 0.515, y: 0.528 }, { x: 0.56, y: 0.535 }] },
  ],
  walk: {
    start: 'start',
    size: [0.03, 0.102],
    nodes: {
      start: { x: 0.43, y: 0.9 },
      s1: { x: 0.45, y: 0.76 },
      p4: { x: 0.5, y: 0.655 },
      p1: { x: 0.385, y: 0.57 },
      p5: { x: 0.43, y: 0.475 },
      p2: { x: 0.55, y: 0.45 },
      p6: { x: 0.665, y: 0.49 },
      p3: { x: 0.65, y: 0.6 },
      cafe: { x: 0.315, y: 0.48 },
      cinema: { x: 0.48, y: 0.348 },
      post: { x: 0.635, y: 0.428 },
      a1: { x: 0.75, y: 0.475 },
      arcade: { x: 0.855, y: 0.468 },
      l1: { x: 0.565, y: 0.365 },
      l2: { x: 0.6, y: 0.28 },
      lighthouse: { x: 0.665, y: 0.218 },
      b1: { x: 0.37, y: 0.68 },
      house: { x: 0.255, y: 0.745 },
      d1: { x: 0.62, y: 0.655 },
      d2: { x: 0.665, y: 0.72 },
      ferry: { x: 0.75, y: 0.735 },
      fountain: { x: 0.475, y: 0.585 },
    },
    edges: [
      'start-s1', 's1-p4', 's1-b1', 'b1-house', 'b1-p4', 'b1-p1', 'p4-p1', 'p4-p3', 'p4-fountain', 'p1-fountain',
      'p1-cafe', 'p1-p5', 'p5-cafe', 'p5-p2', 'p5-cinema', 'p2-cinema', 'p2-post', 'p2-l1', 'l1-cinema', 'l1-post',
      'l1-l2', 'l2-lighthouse', 'p2-p6', 'p3-p6', 'p6-a1', 'post-a1', 'a1-arcade', 'p3-d1', 'p4-d1', 'd1-d2', 'd2-ferry',
    ],
  },
});

// ---------- walking along the paths ----------

/** the places on the map; each has a stop of the same name where a walk there ends */
export const PLACES = ['house', 'cafe', 'cinema', 'post', 'arcade', 'lighthouse', 'fountain', 'ferry'];

const graphs = new WeakMap<WalkMap, Map<string, string[]>>();
function graphOf(map: WalkMap) {
  let g = graphs.get(map);
  if (!g) {
    g = new Map();
    for (const e of map.edges) {
      const [a, b] = e.split('-');
      g.set(a, [...(g.get(a) ?? []), b]);
      g.set(b, [...(g.get(b) ?? []), a]);
    }
    graphs.set(map, g);
  }
  return g;
}

const A = TOWN.aspect;
/** how much larger than life the two of you are drawn */
const BIG = 1.6;
const dist = (p: Pt, q: Pt) => Math.hypot((p.x - q.x) * A, p.y - q.y);

function nearestStop(map: WalkMap, p: Pt, within = Infinity) {
  let key = '';
  let best = within;
  for (const [k, q] of Object.entries(map.nodes)) {
    const d = dist(p, q);
    if (d < best) {
      best = d;
      key = k;
    }
  }
  return key;
}

/** start from whichever stop is closest, then take the shortest way along the paths */
function route(map: WalkMap, from: Pt, goal: string): Pt[] {
  const N = map.nodes;
  const graph = graphOf(map);
  const startKey = nearestStop(map, from) || map.start;
  const D = new Map<string, number>([[startKey, 0]]);
  const prev = new Map<string, string>();
  const todo = new Set(Object.keys(N));
  while (todo.size) {
    let u = '';
    let du = Infinity;
    for (const k of todo) {
      const d = D.get(k) ?? Infinity;
      if (d < du) {
        du = d;
        u = k;
      }
    }
    if (!u || u === goal) break;
    todo.delete(u);
    for (const v of graph.get(u) ?? []) {
      const nd = du + dist(N[u], N[v]);
      if (nd < (D.get(v) ?? Infinity)) {
        D.set(v, nd);
        prev.set(v, u);
      }
    }
  }
  const keys = [goal];
  while (keys[0] !== startKey && prev.has(keys[0])) keys.unshift(prev.get(keys[0])!);
  return keys.map((k) => N[k]);
}

export class Walkers {
  readonly el: HTMLDivElement;
  private img: HTMLImageElement;
  private map: WalkMap = TOWN.walk!;
  pos: Pt = { ...TOWN.walk!.nodes[TOWN.walk!.start] };
  private path: Pt[] = [];
  private arrive: (() => void) | null = null;
  private facing = 1;

  /** show the two of you as face pins of the characters you made, or as the painting until either of you has */
  setLooks(looks: Looks) {
    const src = looks.a || looks.b ? svgUrl(pinsSvg(looks.a ?? null, looks.b ?? null)) : '/art/couple.webp';
    if (this.img.getAttribute('src') !== src) this.img.src = src;
    this.el.classList.toggle('pins', src !== '/art/couple.webp');
    // remembered for the loading screen next time
    try {
      localStorage.setItem('olw.looks', JSON.stringify(looks));
    } catch {
      /* private mode */
    }
  }

  constructor(private stage: Stage) {
    this.el = document.createElement('div');
    this.el.className = 'walkers';
    this.img = document.createElement('img');
    this.img.src = '/art/couple.webp';
    this.img.alt = '';
    this.img.draggable = false;
    this.el.appendChild(this.img);
    const shadow = document.createElement('i');
    this.el.appendChild(shadow);
    this.draw();
  }

  /** place them on a map again (after a scene is rebuilt or the town turns) */
  attach(map: WalkMap, at?: Pt) {
    if (map !== this.map && !at) at = map.nodes[map.start];
    this.map = map;
    if (at) this.pos = { ...at };
    this.path = [];
    this.arrive = null;
    this.el.classList.remove('walking');
    this.stage.actors.appendChild(this.el);
    this.draw();
  }

  get walking() {
    return this.path.length > 0;
  }

  /** the place whose stop is nearest to where the two of you stand */
  nearestPlace() {
    let best = 'fountain';
    let bestD = Infinity;
    for (const p of PLACES) {
      const q = this.map.nodes[p];
      if (!q) continue;
      const d = dist(this.pos, q);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  /** the stop for a place, so the camera can look there */
  doorOf(place: string): Pt | undefined {
    return this.map.nodes[place];
  }

  /** how tall the two of you are drawn right now (as a part of the picture's height) */
  get height() {
    return this.heightAt(this.pos.y);
  }

  /** the way along the paths from somewhere to where the two of you are (for the dog to run over) */
  routeFrom(from: Pt): Pt[] {
    const stop = nearestStop(this.map, this.pos);
    return stop ? route(this.map, from, stop) : [];
  }

  walkTo(place: string, done: () => void) {
    if (!this.map.nodes[place]) return done();
    this.go(route(this.map, this.pos, place), done);
  }

  /** stroll to the path stop nearest a tapped spot (returns false if the tap was nowhere near a path) */
  walkNear(p: Pt) {
    const key = nearestStop(this.map, p, 0.07 * TALL.share);
    if (!key) return false;
    this.go(route(this.map, this.pos, key), null);
    return true;
  }

  private go(path: Pt[], done: (() => void) | null) {
    this.path = path;
    // skip a first stop that is behind us
    if (this.path.length > 1 && dist(this.pos, this.path[0]) < 0.03 * TALL.share) this.path.shift();
    this.arrive = done;
    this.el.classList.toggle('walking', this.path.length > 0);
    if (!this.path.length && done) this.finish();
  }

  private finish() {
    this.path = [];
    this.el.classList.remove('walking');
    const cb = this.arrive;
    this.arrive = null;
    cb?.();
  }

  /** how tall the two of you look at this spot (further up the picture = further away) */
  private heightAt(y: number) {
    const [top, bottom] = this.map.size;
    const [d0, d1] = this.map.depth ?? [0.2, 0.9];
    // a good bit bigger than true to scale, so the two of you are easy to spot
    // …and never tiny, even at the far end of town
    const far = Math.max(top, bottom * 0.52);
    return BIG * (far + (bottom - far) * Math.min(1, Math.max(0, (y - d0) / (d1 - d0))));
  }

  update(dt: number) {
    if (!this.path.length) return;
    // walk a bit slower further away so the pace looks even
    const speed = 0.44 * (this.heightAt(this.pos.y) / (0.1 * BIG));
    let step = speed * dt;
    while (step > 0 && this.path.length) {
      const t = this.path[0];
      const d = dist(this.pos, t);
      const dx = (t.x - this.pos.x) * A;
      if (Math.abs(dx) > 0.004) this.facing = dx > 0 ? -1 : 1;
      if (d <= step) {
        this.pos = { ...t };
        this.path.shift();
        step -= d;
      } else {
        this.pos = { x: this.pos.x + ((t.x - this.pos.x) * step) / d, y: this.pos.y + ((t.y - this.pos.y) * step) / d };
        step = 0;
      }
    }
    this.draw();
    this.follow();
    if (!this.path.length) this.finish();
  }

  private draw() {
    const h = this.heightAt(this.pos.y);
    this.el.style.left = `${this.pos.x * 100}%`;
    this.el.style.top = `${this.pos.y * 100}%`;
    this.el.style.height = `${h * 100}%`;
    this.el.style.zIndex = String(Math.round(this.pos.y * 1000));
    this.img.style.transform = `scaleX(${this.facing})`;
  }

  /** keep the two of you in view while walking, unless someone is dragging the map around */
  private follow() {
    if (performance.now() - this.stage.lastUserPan < 1500) return;
    const s = this.stage.toScreen(this.pos);
    const mx = innerWidth * 0.3, my = innerHeight * 0.3;
    let dx = 0, dy = 0;
    if (s.x < mx) dx = mx - s.x;
    if (s.x > innerWidth - mx) dx = innerWidth - mx - s.x;
    if (s.y < my) dy = my - s.y;
    if (s.y > innerHeight - my) dy = innerHeight - my - s.y;
    if (dx || dy) this.stage.nudge(dx * 0.08, dy * 0.08);
  }
}
