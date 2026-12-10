// The storybook stage: shows one painted scene full-screen, lets you drag to
// look around, and draws the little living touches on top of the painting
// (lantern glow, twinkling bulbs, chimney smoke, steam, glints on the water).
// Everything on the painting is placed in "scene coordinates": x and y from
// 0 to 1 across the picture, so it stays glued to the art at any screen size.

import { refit } from './refit';
import { DREAM_SKY, LIFE } from './life';

export type Pt = { x: number; y: number };

export type Effect =
  | { kind: 'glow'; at: Pt; size: number; color?: string; night?: boolean; flicker?: boolean }
  | { kind: 'bulbs'; points: Pt[]; size?: number; night?: boolean }
  | { kind: 'smoke'; at: Pt; size?: number }
  | { kind: 'steam'; at: Pt; size?: number }
  | { kind: 'glints'; points: Pt[]; size?: number }
  | { kind: 'pulse'; at: Pt; size: number; colors: string[]; night?: boolean }
  // The moving ones below cover a part of the picture. Their `rect` is written for the
  // picture as it is now (the tall one), so tall() leaves them alone.
  /** water that really moves: thin slices of the painting sliding against each other */
  | { kind: 'water'; rect: Rect; strips?: number; amp?: number }
  /** stars that come and go */
  | { kind: 'stars'; rect: Rect; count: number; night?: boolean }
  /** a piece of the painting that breathes, bobs or sways */
  | { kind: 'patch'; rect: Rect; move: 'breathe' | 'bob' | 'sway' | 'wag' | 'rustle'; slow?: number }
  /** a window: whatever the weather is doing shows through it */
  | { kind: 'window'; rect: Rect; round?: boolean }
  /** a sleeping someone */
  | { kind: 'zzz'; at: Pt }
  /** birds crossing the sky now and then */
  | { kind: 'birds'; rect: Rect }
  /** the lighthouse lamp sweeping round at night */
  | { kind: 'beam'; at: Pt; size: number };

export type Rect = { x: number; y: number; w: number; h: number };
export type Weather = 'clear' | 'snow' | 'rain' | 'petals' | 'leaves' | 'fireflies';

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
  /** under the open sky, even with one picture: snow and rain fall here */
  open?: boolean;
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
    'rect' in fx || fx.kind === 'zzz' || fx.kind === 'beam'
      ? fx
      : 'points' in fx
        ? ({ ...fx, points: fx.points.map(pt) } as Effect)
        : ({ ...fx, at: pt(fx.at) } as Effect),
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
/** the phone asks for less motion */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  private tint!: HTMLElement;
  private fxDay: HTMLDivElement;
  private sky: HTMLCanvasElement;
  private weather: Weather = 'clear';
  private flakes: { x: number; y: number; r: number; v: number; sway: number; ph: number; hue: number }[] = [];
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
  private drag: { id: number; x: number; y: number; sx: number; sy: number; moved: boolean; t: number; edge?: boolean } | null = null;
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
  /** a swipe in from the left edge goes back, like on an iPhone (set where there is a way back) */
  edgeBack = false;
  onEdgeBack: () => void = () => {};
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
    this.tint = el('div', 'night-tint', this.world);
    this.fxDay = el('div', 'fx', this.world);
    this.fxAlways = el('div', 'fx', this.world);
    this.fxNight = el('div', 'fx', this.world);
    this.actors = el('div', 'actors', this.world);
    this.spotLayer = el('div', 'spots', this.world);
    this.sky = el('canvas', 'weather', this.root);
    this.veil = el('div', 'veil on', this.root);

    this.root.addEventListener('pointerdown', (e) => this.down(e));
    this.root.addEventListener('pointermove', (e) => this.move(e));
    this.root.addEventListener('pointerup', (e) => this.up(e));
    // a keyboard or VoiceOver "press" on a name tag comes with no pointer: open it the same way
    this.spotLayer.addEventListener('click', (e) => {
      if (e.detail !== 0 || this.animating) return;
      const tag = (e.target as HTMLElement).closest<HTMLElement>('[data-spot]');
      if (tag) this.onSpot(tag.dataset.spot!);
    });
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
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) this.drawWeather(dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // ---------- building a scene ----------

  /** Swap in a scene (hidden behind the veil). */
  async load(def: SceneDef) {
    def = refit(def);
    const imgs = [def.day, def.night].filter(Boolean) as string[];
    await Promise.all(imgs.map(preload));
    this.def = def;
    this.over = 0;
    this.dayImg.src = def.day;
    this.nightImg.src = def.night ?? '';
    this.nightImg.style.display = def.night ? '' : 'none';
    this.backdrop.style.backgroundImage = `url("${def.night && this.night > 0.5 ? def.night : def.day}")`;
    this.fxDay.innerHTML = '';
    this.fxAlways.innerHTML = '';
    this.fxNight.innerHTML = '';
    this.root.classList.toggle('outdoors', !!def.night || !!def.open);
    this.root.dataset.weather = this.weather;
    this.actors.innerHTML = '';
    this.spotLayer.innerHTML = '';
    for (const fx of [...def.effects, ...(LIFE[def.id] ?? [])]) this.addEffect(fx);
    for (const s of def.spots) this.addSpot(s);
    this.drawDreams();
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
    this.fxDay.style.opacity = (hasNight ? 1 - n : 0).toFixed(3);
    // a room has one picture: at night it is dimmed, and the lamps and fairy lights do the rest
    // rooms and entrances keep their lights on: only the town itself turns to night
    const dim = 0;
    this.tint.style.opacity = '0';
    this.root.style.setProperty('--night', dim.toFixed(3));
    this.root.classList.toggle('is-night', hasNight && n > 0.5);
    if (this.def) this.backdrop.style.backgroundImage = `url("${hasNight && n > 0.5 ? this.def.night : this.def.day}")`;
  }

  private addSpot(s: Spot) {
    if (!s.label) return;
    const b = el('button', 'spot', this.spotLayer);
    b.dataset.spot = s.id;
    b.style.left = `${s.at.x * 100}%`;
    b.style.top = `${s.at.y * 100}%`;
    b.innerHTML = `<span class="spot-icon">${s.icon ?? '✨'}</span><span class="spot-name">${s.label}</span>`;
    this.mark(b);
  }

  // ---------- little signs the app puts on the picture ----------

  /** something waiting at a place: its tag wears a little badge and glows */
  private marks: Record<string, string> = {};
  /** your dreams, as golden stars over the town at night */
  private dreamStars: { id: number; x: number; y: number; done: boolean }[] = [];

  setMarks(marks: Record<string, string>) {
    this.marks = marks;
    this.spotLayer.querySelectorAll<HTMLElement>('[data-spot]').forEach((b) => this.mark(b));
  }

  private mark(b: HTMLElement) {
    const m = this.marks[b.dataset.spot!];
    const had = b.querySelector<HTMLElement>('.spot-news');
    if ((had?.dataset.m ?? '') === (m ?? '')) return;
    had?.remove();
    b.classList.toggle('news', !!m);
    if (m) {
      const badge = el('span', 'spot-news', b);
      badge.textContent = m;
      badge.dataset.m = m;
    }
  }

  setDreamStars(stars: { id: number; x: number; y: number; done: boolean }[]) {
    const same = JSON.stringify(stars) === JSON.stringify(this.dreamStars);
    this.dreamStars = stars;
    if (!same) this.drawDreams();
  }

  /** a shooting star streaks across the evening sky */
  shootingStar() {
    const sky = this.def?.night ? DREAM_SKY[this.def.id] : undefined;
    if (!sky || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const s = el('i', 'shooting-star', this.fxNight);
    // start somewhere along the top of the visible sky and fall down to one side
    const left = Math.random() < 0.5;
    s.style.left = `${(sky.x + sky.w * (left ? 0.15 + Math.random() * 0.3 : 0.55 + Math.random() * 0.3)) * 100}%`;
    s.style.top = `${(sky.y + sky.h * Math.random() * 0.5) * 100}%`;
    s.style.setProperty('--dir', left ? '1' : '-1');
    s.addEventListener('animationend', () => s.remove());
  }

  private drawDreams() {
    this.fxNight.querySelector('.dream-sky')?.remove();
    const sky = this.def?.night ? DREAM_SKY[this.def.id] : undefined;
    if (!sky || !this.dreamStars.length) return;
    const box = this.box(el('div', 'dream-sky', this.fxNight), sky);
    for (const [i, d] of this.dreamStars.slice(0, 30).entries()) {
      const st = el('i', d.done ? 'dream-star done' : 'dream-star', box);
      st.dataset.spot = `dream:${d.id}`;
      st.style.left = `${6 + d.x * 88}%`;
      st.style.top = `${10 + d.y * 80}%`;
      st.style.animationDelay = `${-((i * 1.7) % 5).toFixed(2)}s`;
    }
  }

  private place(e: HTMLElement, at: Pt, size?: number) {
    e.style.left = `${at.x * 100}%`;
    e.style.top = `${at.y * 100}%`;
    if (size !== undefined) e.style.width = `${size * 100}%`;
  }

  private box<E extends HTMLElement>(e: E, r: Rect): E {
    e.style.left = `${r.x * 100}%`;
    e.style.top = `${r.y * 100}%`;
    e.style.width = `${r.w * 100}%`;
    e.style.height = `${r.h * 100}%`;
    return e;
  }

  /** show just this part of a picture inside an element of the same shape */
  private slice(e: HTMLElement, src: string, r: Rect) {
    e.style.backgroundImage = `url("${src}")`;
    e.style.backgroundSize = `${100 / r.w}% ${100 / r.h}%`;
    e.style.backgroundPosition = `${(r.x / Math.max(0.0001, 1 - r.w)) * 100}% ${(r.y / Math.max(0.0001, 1 - r.h)) * 100}%`;
  }

  // ---------- weather ----------

  /** what is falling from the sky today; it shows outdoors and through the windows */
  setWeather(w: Weather) {
    this.weather = w;
    this.root.dataset.weather = w;
    this.flakes = [];
  }

  private drawWeather(dt: number) {
    const cv = this.sky;
    const on = this.weather !== 'clear' && (!!this.def?.night || !!this.def?.open) && !(this.weather === 'fireflies' && this.night < 0.5);
    if (!on) {
      if (cv.width) cv.width = 0;
      return;
    }
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = Math.round(this.vw * dpr), H = Math.round(this.vh * dpr);
    if (cv.width !== W || cv.height !== H) (cv.width = W), (cv.height = H);
    const g = cv.getContext('2d')!;
    g.clearRect(0, 0, W, H);
    const kind = this.weather;
    const want = kind === 'snow' ? 110 : kind === 'rain' ? 90 : kind === 'fireflies' ? 22 : 26;
    while (this.flakes.length < want) {
      const depth = Math.random();
      this.flakes.push({ x: Math.random(), y: Math.random(), r: 0.6 + depth * 2.2, v: 0.04 + depth * 0.09, sway: rand(0.4, 1.4), ph: rand(0, 6.28), hue: rand(0, 1) });
    }
    const t = performance.now() / 1000;
    for (const f of this.flakes) {
      if (kind === 'snow') {
        f.y += f.v * dt;
        const x = (f.x + Math.sin(t * f.sway + f.ph) * 0.012 + t * 0.006 * f.r) % 1;
        g.globalAlpha = 0.45 + f.r * 0.18;
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(x * W, f.y * H, f.r * dpr, 0, 6.3);
        g.fill();
      } else if (kind === 'rain') {
        f.y += (0.9 + f.v * 6) * dt;
        f.x -= 0.12 * dt;
        g.globalAlpha = 0.28 + f.r * 0.08;
        g.strokeStyle = '#dfeeff';
        g.lineWidth = dpr * (0.6 + f.r * 0.25);
        g.beginPath();
        g.moveTo(f.x * W, f.y * H);
        g.lineTo(f.x * W - 5 * dpr, f.y * H + (12 + f.r * 5) * dpr);
        g.stroke();
        if (f.x < 0) f.x += 1;
      } else if (kind === 'fireflies') {
        f.x += Math.sin(t * f.sway * 0.6 + f.ph) * 0.02 * dt;
        f.y += Math.cos(t * f.sway * 0.5 + f.ph * 2) * 0.016 * dt;
        const a = Math.max(0, Math.sin(t * f.sway * 1.4 + f.ph)) * this.night;
        const x = f.x * W, y = (0.35 + f.y * 0.6) * H;
        const rg = g.createRadialGradient(x, y, 0, x, y, 9 * dpr);
        rg.addColorStop(0, `rgba(255, 244, 150, ${a})`);
        rg.addColorStop(1, 'rgba(255, 244, 150, 0)');
        g.globalAlpha = 1;
        g.fillStyle = rg;
        g.fillRect(x - 9 * dpr, y - 9 * dpr, 18 * dpr, 18 * dpr);
        continue;
      } else {
        // petals in spring, leaves in autumn: tumbling as they fall
        f.y += f.v * 0.9 * dt;
        const x = (f.x + Math.sin(t * f.sway * 0.8 + f.ph) * 0.03 + t * 0.012) % 1;
        const s = (3 + f.r * 2.2) * dpr;
        g.save();
        g.translate(x * W, f.y * H);
        g.rotate(t * f.sway + f.ph);
        g.scale(1, Math.abs(Math.sin(t * f.sway * 1.3 + f.ph)) * 0.8 + 0.2);
        g.globalAlpha = 0.85;
        g.fillStyle = kind === 'petals' ? (f.hue < 0.5 ? '#ffd0df' : '#fff0f5') : f.hue < 0.33 ? '#e0892f' : f.hue < 0.66 ? '#c9552b' : '#e8b93a';
        g.beginPath();
        g.ellipse(0, 0, s, s * 0.55, 0, 0, 6.3);
        g.fill();
        g.restore();
      }
      if (f.y > 1.03) (f.y = -0.03), (f.x = Math.random());
    }
    g.globalAlpha = 1;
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
      case 'water': {
        // one set over each picture, so the evening water moves in the evening picture
        const pics: [HTMLElement, string][] = this.def!.night ? [[this.fxDay, this.def!.day], [this.fxNight, this.def!.night]] : [[this.fxAlways, this.def!.day]];
        const n = fx.strips ?? Math.max(6, Math.round(fx.rect.h * 260));
        for (const [into, src] of pics) {
          const box = this.box(el('div', 'fx-water', into), fx.rect);
          for (let i = 0; i < n; i++) {
            const st = el('i', '', box);
            const h = fx.rect.h / n;
            st.style.top = `${(i / n) * 100}%`;
            st.style.height = `${100 / n + 0.6}%`;
            this.slice(st, src, { x: fx.rect.x, y: fx.rect.y + i * h, w: fx.rect.w, h });
            st.style.setProperty('--amp', `${((fx.amp ?? 0.0055) / fx.rect.w) * 100 * (0.6 + (i / n) * 0.8)}%`);
            st.style.animationDuration = `${(3.4 + (i % 3) * 0.5).toFixed(2)}s`;
            st.style.animationDelay = `${(-i * 0.37).toFixed(2)}s`;
          }
        }
        // light catching the tops of the waves
        const top = this.box(el('div', 'fx-sparkles', this.fxAlways), fx.rect);
        const m = Math.round(fx.rect.w * fx.rect.h * 900) + 4;
        for (let i = 0; i < m; i++) {
          const g = el('i', '', top);
          g.style.left = `${rand(4, 96)}%`;
          g.style.top = `${rand(6, 94)}%`;
          g.style.width = `${rand(2.5, 7) / Math.max(0.25, fx.rect.w * 2.4)}%`;
          g.style.animationDuration = `${rand(2.4, 5).toFixed(2)}s`;
          g.style.animationDelay = `${-rand(0, 5).toFixed(2)}s`;
        }
        break;
      }
      case 'stars': {
        const box = this.box(el('div', 'fx-stars', layer), fx.rect);
        for (let i = 0; i < fx.count; i++) {
          const st = el('i', Math.random() < 0.18 ? 'big' : '', box);
          st.style.left = `${rand(0, 100)}%`;
          st.style.top = `${rand(0, 100)}%`;
          st.style.animationDuration = `${rand(1.8, 4.6).toFixed(2)}s`;
          st.style.animationDelay = `${-rand(0, 5).toFixed(2)}s`;
        }
        break;
      }
      case 'patch': {
        const pics: [HTMLElement, string][] = this.def!.night ? [[this.fxDay, this.def!.day], [this.fxNight, this.def!.night]] : [[this.fxAlways, this.def!.day]];
        for (const [into, src] of pics) {
          const p = this.box(el('div', `fx-patch ${fx.move}`, into), fx.rect);
          this.slice(p, src, fx.rect);
          if (fx.slow) p.style.animationDuration = `${fx.slow}s`;
        }
        break;
      }
      case 'window': {
        const w = this.box(el('div', 'fx-window' + (fx.round ? ' round' : ''), this.fxAlways), fx.rect);
        for (let i = 0; i < 26; i++) {
          const f = el('i', '', w);
          f.style.left = `${rand(0, 100)}%`;
          f.style.setProperty('--s', `${rand(0.6, 1.5).toFixed(2)}`);
          f.style.animationDuration = `${rand(3.5, 7.5).toFixed(2)}s`;
          f.style.animationDelay = `${-rand(0, 7).toFixed(2)}s`;
        }
        break;
      }
      case 'zzz': {
        const z = el('div', 'fx-zzz', this.fxAlways);
        this.place(z, fx.at, 0.05);
        for (let i = 0; i < 3; i++) {
          const b = el('i', '', z);
          b.textContent = 'z';
          b.style.animationDelay = `${i * 1.1}s`;
        }
        break;
      }
      case 'birds': {
        const box = this.box(el('div', 'fx-birds', this.fxAlways), fx.rect);
        for (let i = 0; i < 3; i++) {
          const b = el('i', '', box);
          b.innerHTML = '<svg viewBox="0 0 24 10"><path d="M1 6 Q6 0 12 6 Q18 0 23 6" /></svg>';
          b.style.top = `${rand(5, 80)}%`;
          b.style.setProperty('--s', `${rand(0.7, 1.2).toFixed(2)}`);
          b.style.animationDuration = `${rand(26, 44).toFixed(1)}s`;
          b.style.animationDelay = `${-rand(0, 40).toFixed(1)}s`;
        }
        break;
      }
      case 'beam': {
        const b = el('div', 'fx-sweep', this.fxNight);
        this.place(b, fx.at, fx.size);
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
    // the soft blur behind is only needed when the picture doesn't cover the screen; it costs a lot to repaint
    this.backdrop.style.display = this.ww >= this.vw - 1 && this.wh >= this.vh - 1 ? 'none' : '';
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
    if (!this.fitting) {
      this.fitting = true;
      requestAnimationFrame(() => {
        this.fitting = false;
        this.fitTags();
      });
    }
  }

  private fitting = false;
  private tagSize = new WeakMap<HTMLElement, { w: number; h: number }>();

  /**
   * keep every name tag whole on the screen: one near an edge slides inward,
   * and two that would sit on top of each other move apart
   */
  private fitTags() {
    const tags = [...this.spotLayer.querySelectorAll<HTMLElement>('.spot')];
    if (!tags.length) return;
    const pad = 8, gap = 4;
    const boxes = tags.map((b) => {
      let size = this.tagSize.get(b);
      if (!size || !size.w) {
        size = { w: b.offsetWidth, h: b.offsetHeight };
        // measure again once the fonts are in: until then the names are the wrong width
        if (document.fonts.status === 'loaded') this.tagSize.set(b, size);
      }
      const cx = this.tx + (parseFloat(b.style.left) / 100) * this.ww * this.z;
      const cy = this.ty + (parseFloat(b.style.top) / 100) * this.wh * this.z;
      let x = cx - size.w / 2;
      x = Math.max(pad, Math.min(this.vw - pad - size.w, x));
      return { b, cx, cy, x, y: cy - size.h / 2, w: size.w, h: size.h };
    });
    // top to bottom: a tag that overlaps one above it steps down just enough
    const placed: typeof boxes = [];
    for (const t of [...boxes].sort((a, b) => a.y - b.y)) {
      for (let moved = true, n = 0; moved && n < 6; n++) {
        moved = false;
        for (const o of placed) {
          if (t.x < o.x + o.w + gap && o.x < t.x + t.w + gap && t.y < o.y + o.h + gap && o.y < t.y + t.h + gap) {
            t.y = o.y + o.h + gap;
            moved = true;
          }
        }
      }
      placed.push(t);
    }
    for (const t of boxes) {
      const dx = (t.x + t.w / 2 - t.cx) / this.z;
      const dy = (t.y + t.h / 2 - t.cy) / this.z;
      t.b.style.setProperty('--dx', `${dx.toFixed(1)}px`);
      t.b.style.setProperty('--dy', `${dy.toFixed(1)}px`);
    }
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
    // a still copy of the picture we are leaving: it lies on top while the new one is built underneath
    const ghost = el('div', 'stage-spin ghost', this.root);
    ghost.style.transform = this.spin.style.transform;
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
    const from = this.overAngle() / 90;
    const still = calm();
    const sx = -dir * 5;
    // the old view starts drifting the moment you let go, so the turn feels instant;
    // the new picture is built underneath it meanwhile
    const drift = still
      ? null
      : ghost.animate(
          [{ transform: `translate3d(${(from * 28).toFixed(2)}%, 0, 0)` }, { transform: `translate3d(${sx}%, 0, 0)` }],
          { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
        );
    this.over = 0;
    this.spin.style.transform = '';
    this.shade.style.opacity = '0';
    await this.load(def);
    const look = ready();
    if (look) this.centerOn(look);
    // only the picture you can actually see needs to be ready before the fade
    const shown = this.night >= 0.99 && def.night ? [this.nightImg] : this.night <= 0.01 ? [this.dayImg] : [this.dayImg, this.nightImg];
    await Promise.all(shown.map((i) => (i.src && i.style.display !== 'none' && i.decode ? i.decode().catch(() => {}) : null)));
    await new Promise((r) => requestAnimationFrame(r));
    // then a quick melt, run by the phone's graphics chip: only sliding and fading, nothing resized
    const ms = still ? 1 : 300;
    const out = ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' });
    if (!still)
      this.spin.animate([{ transform: `translate3d(${(-sx * 0.5).toFixed(2)}%, 0, 0)` }, { transform: 'translate3d(0, 0, 0)' }], {
        duration: ms + 60,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      });
    this.spotLayer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms + 80, easing: 'ease-out' });
    await out.finished.catch(() => {});
    drift?.cancel();
    ghost.remove();
    this.animating = false;
  }

  /** Dive into a point of the picture and cover the screen. */
  async diveInto(p: Pt) {
    this.animating = true;
    if (calm()) {
      // less motion: no zoom, just a soft fade
      this.veil.classList.remove('on');
      await tween(220, (t) => (this.veil.style.opacity = t.toFixed(3)));
      this.veil.style.opacity = '1';
      this.animating = false;
      return;
    }
    const z0 = this.z, start = this.toScreen(p);
    const z1 = 2.6;
    this.veil.classList.remove('on');
    await tween(
      520,
      (t) => {
        this.z = z0 + (z1 - z0) * t;
        // the point slides to the middle of the screen while we zoom
        const sx = start.x + (this.vw / 2 - start.x) * t;
        const sy = start.y + (this.vh / 2 - start.y) * t;
        this.tx = sx - p.x * this.ww * this.z;
        this.ty = sy - p.y * this.wh * this.z;
        this.apply();
        this.veil.style.opacity = Math.max(0, (t - 0.6) / 0.4).toFixed(3);
      },
      easeIn,
    );
    this.veil.style.opacity = '1';
    this.animating = false;
  }

  /**
   * Pass through the current scene without stopping: it fades in already gliding
   * toward a point (a front door), and fades out again as it gets there.
   */
  async glideThrough(p: Pt, ms = 1200) {
    if (!this.def) return;
    this.animating = true;
    if (calm()) {
      this.centerOn(this.def.focus);
      await tween(200, (t) => (this.veil.style.opacity = (1 - t).toFixed(3)));
      await tween(380, () => {});
      await tween(200, (t) => (this.veil.style.opacity = t.toFixed(3)));
      this.animating = false;
      return;
    }
    const z0 = 1.06, z1 = 2.5;
    this.z = z0;
    this.centerOn(this.def.focus, z0);
    const start = this.toScreen(p);
    await tween(ms, (t) => {
      // a smooth push in, quicker in the middle
      const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      this.z = z0 + (z1 - z0) * e;
      const sx = start.x + (this.vw / 2 - start.x) * e;
      const sy = start.y + (this.vh / 2 - start.y) * e;
      this.tx = sx - p.x * this.ww * this.z;
      this.ty = sy - p.y * this.wh * this.z;
      this.apply();
      this.veil.style.opacity = (t < 0.16 ? 1 - t / 0.16 : t > 0.82 ? (t - 0.82) / 0.18 : 0).toFixed(3);
    });
    this.veil.style.opacity = '1';
    this.animating = false;
  }

  /** Reveal the current scene, settling in from a slight zoom (or from far in, when stepping back out). */
  async reveal(from: { at?: Pt; zoom?: number; to?: Pt } = {}) {
    if (!this.def) return;
    this.animating = true;
    const still = calm();
    const z0 = still ? 1 : (from.zoom ?? 1.18);
    this.centerOn(from.to ?? this.def.focus);
    const gx = this.tx, gy = this.ty;
    // where the view really settles (at normal size the picture stays put), so the settle ends without a jump
    const to = this.toScene(this.vw / 2, this.vh / 2);
    const at = still ? to : (from.at ?? to);
    await tween(
      still ? 260 : from.zoom && from.zoom > 1.5 ? 720 : 520,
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
        this.veil.style.opacity = (1 - Math.min(1, t * 2.4)).toFixed(3);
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
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, t: performance.now(), edge: this.edgeBack && e.clientX < 24 };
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
    // swiping in from the edge to go back: the picture stays put
    if (d.edge) return;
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
    if (lost && this.turnable && !this.pinch && !this.animating) this.setOver(this.over + lost * 0.38);
    this.apply();
  }

  /** how far past the edge you slide before the town turns */
  private get turnDistance() {
    return Math.min(180, this.vw * 0.42);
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
    this.shade.style.opacity = '0';
  }

  /** a picture as one side of a box that turns around its middle */
  private boxSide(deg: number) {
    // sliding past the edge only nudges the picture a little; the turn itself is a fade
    return `translate3d(${((deg / 90) * 28).toFixed(3)}%, 0, 0)`;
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
    if (d.edge && d.moved) {
      const dx = e.clientX - d.sx;
      if (dx > 70 && Math.abs(e.clientY - d.sy) < dx * 0.8) this.onEdgeBack();
      return;
    }
    if (d.moved) {
      // a swipe turns the page: a quick flick, or a slide that's a good way along
      if (this.turnable && this.over && !this.animating) {
        const flick = performance.now() - d.t < 100 && Math.abs(this.vx) > 1100 && Math.abs(this.over) > this.turnDistance * 0.3 && Math.sign(this.vx) === Math.sign(this.over);
        if (flick || Math.abs(this.over) > this.turnDistance * 0.6) {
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
