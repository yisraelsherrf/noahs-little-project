// The storybook stage: shows one painted scene full-screen, lets you drag to
// look around, and draws the little living touches on top of the painting
// (lantern glow, twinkling bulbs, chimney smoke, steam, glints on the water).
// Everything on the painting is placed in "scene coordinates": x and y from
// 0 to 1 across the picture, so it stays glued to the art at any screen size.

export type Pt = { x: number; y: number };

export type Effect =
  | { kind: 'glow'; at: Pt; size: number; color?: string; night?: boolean; flicker?: boolean }
  | { kind: 'bulbs'; points: Pt[]; size?: number; night?: boolean }
  | { kind: 'smoke'; at: Pt; size?: number }
  | { kind: 'steam'; at: Pt; size?: number }
  | { kind: 'glints'; points: Pt[]; size?: number }
  | { kind: 'pulse'; at: Pt; size: number; colors: string[]; night?: boolean };

export interface Spot {
  id: string;
  /** where the name tag points to */
  at: Pt;
  label?: string;
  icon?: string;
  /** a bigger invisible tap area around the thing itself (radius as a share of the picture width) */
  hit?: Pt & { r: number };
}

/** The paths the two of you can walk along in a scene. */
export interface WalkMap {
  /** stops along the paths; a place's own stop has the place's id */
  nodes: Record<string, Pt>;
  /** which stops are joined, written "a-b" */
  edges: string[];
  /** where the two of you stand at first */
  start: string;
  /** how tall the two of you look (share of the picture height) near the top and the bottom of `depth` */
  size: [number, number];
  /** the stretch of the picture (top and bottom y) over which the two of you grow from `size[0]` to `size[1]`; 0.2 to 0.9 if not given */
  depth?: [number, number];
}

export interface SceneDef {
  id: string;
  title: string;
  icon: string;
  /** picture width ÷ height */
  aspect: number;
  day: string;
  night?: string;
  /** where the view starts */
  focus: Pt;
  spots: Spot[];
  effects: Effect[];
  walk?: WalkMap;
  /**
   * the part of the picture (top and bottom y) that must always be in view; the rest is
   * extra painting around it so the picture can fill taller screens edge to edge
   */
  safe?: [number, number];
}

/**
 * The paintings were made taller (new sky painted above, more garden below) so they fill a
 * phone screen. The scenes' points are written for the original picture, which now sits in
 * the middle of the taller one: `tall` moves every point onto the taller picture.
 */
export const TALL = { top: 448 / 2944, share: 2048 / 2944, aspect: 1360 / 2944 };

export function tall(def: SceneDef): SceneDef {
  const y = (v: number) => TALL.top + v * TALL.share;
  const pt = <P extends Pt>(p: P): P => ({ ...p, y: y(p.y) });
  const effects = def.effects.map((fx) =>
    'points' in fx ? ({ ...fx, points: fx.points.map(pt) } as Effect) : ({ ...fx, at: pt(fx.at) } as Effect),
  );
  const w = def.walk;
  return {
    ...def,
    aspect: TALL.aspect,
    focus: pt(def.focus),
    spots: def.spots.map((s) => ({ ...s, at: pt(s.at), hit: s.hit && pt(s.hit) })),
    effects,
    walk: w && {
      ...w,
      nodes: Object.fromEntries(Object.entries(w.nodes).map(([k, p]) => [k, pt(p)])),
      size: [w.size[0] * TALL.share, w.size[1] * TALL.share],
      depth: [y(w.depth?.[0] ?? 0.2), y(w.depth?.[1] ?? 0.9)],
    },
    safe: [y(0), y(1)],
  };
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeIn = (t: number) => t * t * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const sineInOut = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

function tween(ms: number, fn: (t: number) => void, curve = ease) {
  return new Promise<void>((done) => {
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      fn(curve(t));
      if (t < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  });
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent?: HTMLElement) {
  const e = document.createElement(tag);
  e.className = cls;
  parent?.appendChild(e);
  return e;
}

export class Stage {
  readonly root: HTMLDivElement;
  private backdrop: HTMLDivElement;
  /** holds the picture; it swings when the town turns */
  private spin: HTMLDivElement;
  private shade: HTMLDivElement;
  private world: HTMLDivElement;
  private dayImg: HTMLImageElement;
  private nightImg: HTMLImageElement;
  private fxAlways: HTMLDivElement;
  private fxNight: HTMLDivElement;
  readonly actors: HTMLDivElement;
  private spotLayer: HTMLDivElement;
  private veil: HTMLDivElement;

  def: SceneDef | null = null;
  private vw = innerWidth;
  private vh = innerHeight;
  /** size of the picture on screen at zoom 1 */
  ww = 1;
  wh = 1;
  private tx = 0;
  private ty = 0;
  private z = 1;
  private vx = 0;
  private vy = 0;
  private animating = false;
  private night = 0;

  private pointers = new Map<number, Pt>();
  private pinch: { d: number; z: number; mx: number; my: number } | null = null;
  static readonly MAX_ZOOM = 2.6;
  private drag: { id: number; x: number; y: number; sx: number; sy: number; moved: boolean; t: number } | null = null;
  /** time of the last drag, so the camera does not fight your finger */
  lastUserPan = -1e9;
  /** whether sliding past the edge turns to the next side (only the town has sides) */
  turnable = false;
  /** how far past the edge you have slid, in pixels (the picture starts to turn) */
  private over = 0;
  private lastWheel = 0;

  onSpot: (id: string) => void = () => {};
  onTapGround: (p: Pt) => void = () => {};
  onFrame: (dt: number) => void = () => {};
  /** slid far enough past the edge: turn 1 = right, -1 = left */
  onEdgeTurn: (dir: 1 | -1) => void = () => {};

  constructor(parent: HTMLElement) {
    this.root = el('div', 'stage', parent);
    this.backdrop = el('div', 'stage-backdrop', this.root);
    this.spin = el('div', 'stage-spin', this.root);
    this.world = el('div', 'stage-world', this.spin);
    this.shade = el('div', 'stage-shade', this.spin);
    this.dayImg = el('img', 'stage-img', this.world);
    this.nightImg = el('img', 'stage-img night', this.world);
    this.dayImg.alt = this.nightImg.alt = '';
    this.dayImg.draggable = this.nightImg.draggable = false;
    this.fxAlways = el('div', 'fx', this.world);
    this.fxNight = el('div', 'fx', this.world);
    this.actors = el('div', 'actors', this.world);
    this.spotLayer = el('div', 'spots', this.world);
    this.veil = el('div', 'veil on', this.root);

    this.root.addEventListener('pointerdown', (e) => this.down(e));
    this.root.addEventListener('pointermove', (e) => this.move(e));
    this.root.addEventListener('pointerup', (e) => this.up(e));
    this.root.addEventListener('pointercancel', (e) => {
      this.pointers.delete(e.pointerId);
      this.vx = this.vy = 0;
      this.drag = null;
      this.pinch = null;
    });
    this.root.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        if (this.animating) return;
        // a trackpad pinch arrives as a wheel event with ctrl held
        if (e.ctrlKey) return this.zoomAt(e.clientX, e.clientY, this.z * Math.exp(-e.deltaY * 0.01));
        this.lastWheel = performance.now();
        this.panBy(-e.deltaX * 0.8, -e.deltaY);
      },
      { passive: false },
    );
    addEventListener('resize', () => this.layout());
    window.visualViewport?.addEventListener('resize', () => this.layout());

    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.coast(dt);
      this.onFrame(dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // ---------- building a scene ----------

  /** Swap in a scene (hidden behind the veil). */
  async load(def: SceneDef) {
    const imgs = [def.day, def.night].filter(Boolean) as string[];
    await Promise.all(imgs.map(preload));
    this.def = def;
    this.over = 0;
    this.dayImg.src = def.day;
    this.nightImg.src = def.night ?? '';
    this.nightImg.style.display = def.night ? '' : 'none';
    this.backdrop.style.backgroundImage = `url("${def.night && this.night > 0.5 ? def.night : def.day}")`;
    this.fxAlways.innerHTML = '';
    this.fxNight.innerHTML = '';
    this.actors.innerHTML = '';
    this.spotLayer.innerHTML = '';
    for (const fx of def.effects) this.addEffect(fx);
    for (const s of def.spots) this.addSpot(s);
    this.setNight(this.night);
    this.layout();
    this.centerOn(def.focus);
  }

  /** 0 = day picture, 1 = evening picture. Scenes with one picture are always cozy-lit. */
  setNight(n: number) {
    this.night = n;
    const hasNight = !!this.def?.night;
    this.nightImg.style.opacity = hasNight ? n.toFixed(3) : '0';
    this.fxNight.style.opacity = (hasNight ? n : 1).toFixed(3);
    if (this.def) this.backdrop.style.backgroundImage = `url("${hasNight && n > 0.5 ? this.def.night : this.def.day}")`;
  }

  private addSpot(s: Spot) {
    if (!s.label) return;
    const b = el('button', 'spot', this.spotLayer);
    b.dataset.spot = s.id;
    b.style.left = `${s.at.x * 100}%`;
    b.style.top = `${s.at.y * 100}%`;
    b.innerHTML = `<span class="spot-icon">${s.icon ?? '✨'}</span><span class="spot-name">${s.label}</span>`;
  }

  private place(e: HTMLElement, at: Pt, size?: number) {
    e.style.left = `${at.x * 100}%`;
    e.style.top = `${at.y * 100}%`;
    if (size !== undefined) e.style.width = `${size * 100}%`;
  }

  /** a burst of light at a point in the scene (the lamp being lit, the lighthouse shining for you) */
  flash(at: Pt, size: number, opts: { color?: string; times?: number; beam?: boolean } = {}) {
    const add = (cls: string, w: number) => {
      const g = el('div', cls, this.fxAlways);
      this.place(g, at, w);
      g.style.setProperty('--c', opts.color ?? '255, 228, 160');
      g.style.animationIterationCount = String(opts.times ?? 1);
      g.addEventListener('animationend', () => g.remove());
    };
    add('fx-glow shine', size);
    if (opts.beam) add('fx-beam', size * 4);
  }

  private addEffect(fx: Effect) {
    const night = 'night' in fx && fx.night;
    const layer = night ? this.fxNight : this.fxAlways;
    switch (fx.kind) {
      case 'glow': {
        const g = el('div', 'fx-glow' + (fx.flicker ? ' flicker' : ''), layer);
        this.place(g, fx.at, fx.size);
        if (fx.color) g.style.setProperty('--c', fx.color);
        g.style.animationDuration = `${rand(2.2, 4.2).toFixed(2)}s`;
        g.style.animationDelay = `${-rand(0, 4).toFixed(2)}s`;
        break;
      }
      case 'pulse': {
        fx.colors.forEach((c, i) => {
          const g = el('div', 'fx-glow pulse', layer);
          this.place(g, fx.at, fx.size);
          g.style.setProperty('--c', c);
          g.style.animationDuration = `${fx.colors.length * 1.6}s`;
          g.style.animationDelay = `${-i * 1.6}s`;
        });
        break;
      }
      case 'bulbs': {
        for (const p of fx.points) {
          const b = el('div', 'fx-bulb', layer);
          this.place(b, p, fx.size ?? 0.022);
          b.style.animationDuration = `${rand(1.8, 3.6).toFixed(2)}s`;
          b.style.animationDelay = `${-rand(0, 3.6).toFixed(2)}s`;
        }
        break;
      }
      case 'smoke':
      case 'steam': {
        const wrap = el('div', fx.kind === 'smoke' ? 'fx-smoke' : 'fx-steam', layer);
        this.place(wrap, fx.at, fx.size ?? (fx.kind === 'smoke' ? 0.05 : 0.025));
        const n = fx.kind === 'smoke' ? 4 : 3;
        const dur = fx.kind === 'smoke' ? 7 : 3.6;
        for (let i = 0; i < n; i++) {
          const p = el('i', '', wrap);
          p.style.animationDuration = `${dur}s`;
          p.style.animationDelay = `${(-dur * i) / n}s`;
        }
        break;
      }
      case 'glints': {
        for (const p of fx.points) {
          const g = el('div', 'fx-glint', layer);
          this.place(g, p, fx.size ?? 0.018);
          g.style.animationDuration = `${rand(2.6, 5.2).toFixed(2)}s`;
          g.style.animationDelay = `${-rand(0, 5).toFixed(2)}s`;
        }
        break;
      }
    }
  }

  // ---------- camera ----------

  private layout() {
    // the stage's own size: on phones the browser bars make innerHeight unreliable
    this.vw = this.root.clientWidth || innerWidth;
    this.vh = this.root.clientHeight || innerHeight;
    if (!this.def) return;
    const a = this.def.aspect;
    const [s0, s1] = this.def.safe ?? [0, 1];
    // the picture fills the screen edge to edge, like a phone wallpaper (only the extra
    // painting around the main part gets trimmed), but never so big that the main part is
    // cut off: on wide screens it shows whole and a soft blur fills the sides
    this.wh = Math.max(this.vh, Math.min(this.vw / a, this.vh / (s1 - s0)));
    this.ww = this.wh * a;
    this.world.style.width = `${this.ww}px`;
    this.world.style.height = `${this.wh}px`;
    this.clamp();
    this.apply();
  }

  /** screen position of a scene point */
  toScreen(p: Pt): Pt {
    return { x: this.tx + p.x * this.ww * this.z, y: this.ty + p.y * this.wh * this.z };
  }
  toScene(sx: number, sy: number): Pt {
    return { x: (sx - this.tx) / (this.ww * this.z), y: (sy - this.ty) / (this.wh * this.z) };
  }

  centerOn(p: Pt, z = 1) {
    this.z = z;
    this.tx = this.vw / 2 - p.x * this.ww * z;
    this.ty = this.vh / 2 - p.y * this.wh * z;
    this.vx = this.vy = 0;
    if (z === 1) this.clamp();
    this.apply();
  }

  /** gently move the view by this many pixels (used to follow the walkers) */
  nudge(dx: number, dy: number) {
    if (this.animating || this.drag) return;
    this.tx += dx;
    this.ty += dy;
    this.clamp();
    this.apply();
  }

  async panTo(p: Pt, ms = 600) {
    const fx = this.tx, fy = this.ty;
    this.centerOn(p);
    const gx = this.tx, gy = this.ty;
    this.tx = fx;
    this.ty = fy;
    this.animating = true;
    await tween(ms, (t) => {
      this.tx = fx + (gx - fx) * t;
      this.ty = fy + (gy - fy) * t;
      this.apply();
    });
    this.animating = false;
  }

  private clamp() {
    const w = this.ww * this.z, h = this.wh * this.z;
    if (this.z < 1.001) {
      // at normal size the picture stays put, centred on its main part: sliding turns the page instead
      const [s0, s1] = this.def?.safe ?? [0, 1];
      this.tx = (this.vw - w) / 2;
      this.ty = h <= this.vh ? (this.vh - h) / 2 : Math.min(0, Math.max(this.vh - h, this.vh / 2 - ((s0 + s1) / 2) * h));
      return;
    }
    this.tx = w <= this.vw ? (this.vw - w) / 2 : Math.min(0, Math.max(this.vw - w, this.tx));
    this.ty = h <= this.vh ? (this.vh - h) / 2 : Math.min(0, Math.max(this.vh - h, this.ty));
  }

  private apply() {
    this.world.style.transform = `translate3d(${this.tx.toFixed(2)}px, ${this.ty.toFixed(2)}px, 0) scale(${this.z.toFixed(4)})`;
    // name tags keep the same size on screen however far you zoom
    this.world.style.setProperty('--inv', (1 / this.z).toFixed(4));
  }

  // ---------- zoom ----------

  get zoom() {
    return this.z;
  }

  /** zoom to z while keeping the picture point under (sx, sy) in place */
  zoomAt(sx: number, sy: number, z: number) {
    if (this.animating) return;
    const p = this.toScene(sx, sy);
    this.z = Math.min(Stage.MAX_ZOOM, Math.max(1, z));
    this.tx = sx - p.x * this.ww * this.z;
    this.ty = sy - p.y * this.wh * this.z;
    this.lastUserPan = performance.now();
    this.clamp();
    this.apply();
  }

  /** the + and − buttons: a smooth step in or out around the middle of the screen */
  async zoomStep(factor: number) {
    if (this.animating) return;
    const z0 = this.z, z1 = Math.min(Stage.MAX_ZOOM, Math.max(1, z0 * factor));
    await tween(260, (t) => {
      this.zoomAt(this.vw / 2, this.vh / 2, z0 + (z1 - z0) * t);
    });
  }

  // ---------- transitions ----------

  /**
   * Turn to another side of the same place: the picture we leave swings away
   * while the new one swings in from the other side, like walking around.
   * dir 1 turns right, -1 turns left. `ready` runs once the new side is loaded.
   */
  async turn(def: SceneDef, dir: 1 | -1, ready: () => Pt | void) {
    if (this.animating) return;
    this.animating = true;
    this.vx = this.vy = 0;
    await Promise.all(([def.day, def.night].filter(Boolean) as string[]).map(preload));
    // a quick copy of the picture we are leaving
    const ghost = el('div', 'stage-spin ghost', this.root);
    const g = el('div', 'stage-world', ghost);
    g.style.width = this.world.style.width;
    g.style.height = this.world.style.height;
    g.style.transform = this.world.style.transform;
    for (const src of [this.dayImg, this.nightImg]) {
      if (src.style.display === 'none' || !src.src) continue;
      const c = el('img', src.className, g);
      c.src = src.src;
      c.style.opacity = src.style.opacity;
    }
    const ghostShade = el('div', 'stage-shade', ghost);
    // carry on from however far the picture already leans
    const a0 = this.overAngle();
    const side = (deg: number) => this.boxSide(deg);
    ghost.style.transform = side(a0);
    this.over = 0;
    await this.load(def);
    const look = ready();
    if (look) this.centerOn(look);
    // the two pictures are two sides of a box that turns a quarter round
    const a1 = -dir * 90;
    const left = Math.abs(a1 - a0) / 90;
    this.spin.style.transform = side(a0 + dir * 90);
    await tween(
      Math.max(380, 720 * left),
      (t) => {
        const a = a0 + (a1 - a0) * t;
        ghost.style.transform = side(a);
        ghostShade.style.opacity = ((Math.abs(a) / 90) * 0.55).toFixed(3);
        this.spin.style.transform = side(a + dir * 90);
        this.shade.style.opacity = ((Math.abs(a + dir * 90) / 90) * 0.55).toFixed(3);
      },
      a0 ? easeOut : sineInOut,
    );
    ghost.remove();
    this.spin.style.transform = '';
    this.shade.style.opacity = '0';
    this.animating = false;
  }

  /** Dive into a point of the picture and cover the screen. */
  async diveInto(p: Pt) {
    this.animating = true;
    const z0 = this.z, start = this.toScreen(p);
    const z1 = 2.6;
    this.veil.classList.remove('on');
    await tween(
      700,
      (t) => {
        this.z = z0 + (z1 - z0) * t;
        // the point slides to the middle of the screen while we zoom
        const sx = start.x + (this.vw / 2 - start.x) * t;
        const sy = start.y + (this.vh / 2 - start.y) * t;
        this.tx = sx - p.x * this.ww * this.z;
        this.ty = sy - p.y * this.wh * this.z;
        this.apply();
        this.veil.style.opacity = Math.max(0, (t - 0.45) / 0.55).toFixed(3);
      },
      easeIn,
    );
    this.veil.style.opacity = '1';
    this.animating = false;
  }

  /** Reveal the current scene, settling in from a slight zoom (or from far in, when stepping back out). */
  async reveal(from: { at?: Pt; zoom?: number; to?: Pt } = {}) {
    if (!this.def) return;
    this.animating = true;
    const z0 = from.zoom ?? 1.18;
    this.centerOn(from.to ?? this.def.focus);
    const gx = this.tx, gy = this.ty;
    // where the view really settles (at normal size the picture stays put), so the settle ends without a jump
    const to = this.toScene(this.vw / 2, this.vh / 2);
    const at = from.at ?? to;
    await tween(
      from.zoom && from.zoom > 1.5 ? 900 : 650,
      (t) => {
        this.z = z0 + (1 - z0) * t;
        const cx = at.x + (to.x - at.x) * t;
        const cy = at.y + (to.y - at.y) * t;
        this.tx = this.vw / 2 - cx * this.ww * this.z;
        this.ty = this.vh / 2 - cy * this.wh * this.z;
        if (t === 1) {
          this.tx = gx;
          this.ty = gy;
        }
        this.apply();
        this.veil.style.opacity = (1 - Math.min(1, t * 1.6)).toFixed(3);
      },
      easeOut,
    );
    this.veil.style.opacity = '0';
    this.z = 1;
    this.clamp();
    this.apply();
    this.animating = false;
  }

  // ---------- touch ----------

  private down(e: PointerEvent) {
    if ((e.target as HTMLElement).closest('.ui')) return;
    this.root.setPointerCapture(e.pointerId);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 2) {
      // second finger down: start pinching
      const [a, b] = [...this.pointers.values()];
      this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: this.z, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      this.drag = null;
      this.vx = this.vy = 0;
      return;
    }
    if (this.pointers.size > 2) return;
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, t: performance.now() };
    this.vx = this.vy = 0;
  }

  private move(e: PointerEvent) {
    if (this.pointers.has(e.pointerId)) this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pinch && this.pointers.size >= 2 && !this.animating) {
      const [a, b] = [...this.pointers.values()];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      this.tx += mx - this.pinch.mx;
      this.ty += my - this.pinch.my;
      this.pinch.mx = mx;
      this.pinch.my = my;
      this.zoomAt(mx, my, (this.pinch.z * Math.hypot(a.x - b.x, a.y - b.y)) / this.pinch.d);
      return;
    }
    const d = this.drag;
    if (!d || d.id !== e.pointerId || this.animating) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 7) d.moved = true;
    if (!d.moved) return;
    const now = performance.now();
    const dt = Math.max(1, now - d.t);
    this.vx = 0.8 * (dx / dt) * 1000 + 0.2 * this.vx;
    this.vy = 0.8 * (dy / dt) * 1000 + 0.2 * this.vy;
    d.x = e.clientX;
    d.y = e.clientY;
    d.t = now;
    this.panBy(dx, dy);
  }

  /**
   * Move the picture by a finger's (or trackpad's) movement. Past the left or right
   * edge the picture starts to turn instead, and far enough it turns to the next side.
   */
  private panBy(dx: number, dy: number) {
    this.lastUserPan = performance.now();
    if (this.over) {
      if (Math.sign(dx) === Math.sign(this.over)) {
        // still sliding past the edge: the picture resists a little, so a turn only happens on purpose
        this.setOver(this.over + dx * 0.5);
        return this.apply();
      }
      // sliding back undoes the lean first
      const o = this.over + dx;
      if (Math.sign(o) === Math.sign(this.over)) {
        this.setOver(o);
        dx = 0;
      } else {
        this.setOver(0);
        dx = o;
      }
    }
    this.tx += dx;
    this.ty += dy;
    const want = this.tx;
    this.clamp();
    const lost = want - this.tx;
    if (lost && this.turnable && !this.pinch && !this.animating) this.setOver(this.over + lost * 0.5);
    this.apply();
  }

  /** how far past the edge you slide before the town turns */
  private get turnDistance() {
    return Math.min(110, this.vw * 0.22);
  }

  private setOver(v: number) {
    this.over = v;
    if (Math.abs(v) >= this.turnDistance) {
      // slid far enough: let go of the picture and turn
      this.drag = null;
      this.vx = this.vy = 0;
      this.onEdgeTurn(v > 0 ? -1 : 1);
      if (!this.animating) this.over = Math.sign(v) * this.turnDistance * 0.99;
      return;
    }
    this.showOver();
  }

  /** the picture leans a little as you slide past the edge, like the start of a turn */
  private overAngle() {
    return 16 * Math.max(-1, Math.min(1, this.over / this.turnDistance));
  }

  private showOver() {
    const a = this.overAngle();
    this.spin.style.transform = Math.abs(a) < 0.01 ? '' : this.boxSide(a);
    this.shade.style.opacity = (Math.abs(a) / 90 * 0.55).toFixed(3);
  }

  /** a picture as one side of a box that turns around its middle */
  private boxSide(deg: number) {
    const R = Math.min(this.vw, this.ww) / 2;
    this.root.style.perspective = `${Math.max(1100, R * 3.2)}px`;
    return `translateZ(${-R}px) rotateY(${deg.toFixed(2)}deg) translateZ(${R}px)`;
  }

  private up(e: PointerEvent) {
    this.pointers.delete(e.pointerId);
    if (this.pinch) {
      // lifting a finger ends the pinch; don't treat it as a tap
      if (this.pointers.size < 2) this.pinch = null;
      this.drag = null;
      return;
    }
    const d = this.drag;
    this.drag = null;
    if (!d || d.id !== e.pointerId) return;
    if (d.moved) {
      // a swipe turns the page: a quick flick, or a slide that's a good way along
      if (this.turnable && this.over && !this.animating) {
        const flick = performance.now() - d.t < 120 && Math.abs(this.vx) > 450 && Math.sign(this.vx) === Math.sign(this.over);
        if (flick || Math.abs(this.over) > this.turnDistance * 0.35) {
          this.vx = this.vy = 0;
          return this.onEdgeTurn(this.over > 0 ? -1 : 1);
        }
      }
      if (performance.now() - d.t > 80) this.vx = this.vy = 0;
      return;
    }
    if (this.animating) return;
    // a tap: name tags first, then the bigger tap areas, then the ground
    const hitEl = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const tag = hitEl?.closest<HTMLElement>('[data-spot]');
    if (tag) return this.onSpot(tag.dataset.spot!);
    const p = this.toScene(e.clientX, e.clientY);
    const a = this.def?.aspect ?? 1;
    let best: Spot | null = null;
    let bestD = Infinity;
    for (const s of this.def?.spots ?? []) {
      if (!s.hit) continue;
      const dd = Math.hypot(p.x - s.hit.x, (p.y - s.hit.y) / a);
      if (dd < s.hit.r && dd < bestD) {
        best = s;
        bestD = dd;
      }
    }
    if (best) this.onSpot(best.id);
    else this.onTapGround(p);
  }

  private coast(dt: number) {
    if (this.over && !this.drag && !this.animating && performance.now() - this.lastWheel > 150) {
      // let go before the turn: lean back
      this.over *= Math.pow(0.0004, dt);
      if (Math.abs(this.over) < 0.5) this.over = 0;
      this.showOver();
    }
    if (this.drag || this.animating || (Math.abs(this.vx) < 5 && Math.abs(this.vy) < 5)) return;
    this.tx += this.vx * dt;
    this.ty += this.vy * dt;
    const k = Math.pow(0.04, dt);
    this.vx *= k;
    this.vy *= k;
    this.lastUserPan = performance.now();
    this.clamp();
    this.apply();
  }
}

const cache = new Map<string, Promise<void>>();
export function preload(src: string) {
  let p = cache.get(src);
  if (!p) {
    p = new Promise<void>((res) => {
      const i = new Image();
      i.onload = () => (i.decode ? i.decode().catch(() => {}).then(() => res()) : res());
      i.onerror = () => res();
      i.src = src;
    });
    cache.set(src, p);
  }
  return p;
}
