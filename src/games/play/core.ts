// What the arcade's games share: the little toolbox each game gets, the
// drawing pad, and showing a drawing or a photo.

import type { PlayState, Slot } from '../../net/api';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Any = any;

export interface Ctx {
  s: PlayState;
  /** this game, as the server shows it to you */
  g: Any;
  me: Slot;
  them: Slot;
  /** what went wrong with the last move, if anything */
  err: string;
  /** the other one's name, ready to show */
  their: string;
  /** things only this phone knows while the game is open (what you've drawn so far, …) */
  ui: Record<string, Any>;
  root: HTMLElement;
  /** make a move: goes to /play/<path> with this game and round filled in */
  send(path: string, body?: Record<string, unknown>, then?: () => void): void;
  /** make a small move without redrawing (the picture was already changed by hand) */
  quiet(path: string, body?: Record<string, unknown>): void;
  /** deal the next round */
  next(): void;
  /** draw again after changing `ui` */
  redraw(): void;
  flash(msg: string): void;
  on(sel: string, fn: (el: HTMLElement, e: Event) => void): void;
  /** send a photo for a game and get its key */
  snap(blob: Blob): Promise<string>;
}

export interface Game {
  kind: string;
  name: string;
  icon: string;
  blurb: string;
  cat: 'quick' | 'create' | 'play';
  html(c: Ctx): string;
  wire?(c: Ctx): void;
  /** how often to look for the other one's move (ms) */
  poll?: number;
  /** the game brings its own look: no title above it */
  bare?: boolean;
}

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

// ---------- drawings ----------

export interface Stroke {
  /** which ink */
  c: number;
  /** how thick */
  s: number;
  /** x, y, x, y… on a 300 by 300 sheet */
  p: number[];
}
export const INKS = ['#3a3350', '#e85f6a', '#f2994a', '#f2c94c', '#6fcf97', '#27ae60', '#56ccf2', '#2f80ed', '#bb6bd9', '#b5835a', '#9aa0a6', '#ffffff'];
const SIZES = [3, 6, 12];

/** a drawing as a picture */
export function drawingSvg(strokes: Stroke[] | null | undefined, under?: Stroke[] | null) {
  const path = (k: Stroke, dim = false) => {
    const p = k.p;
    if (p.length < 2) return '';
    let d = `M${p[0]} ${p[1]}`;
    if (p.length === 2) d += `l0.1 0`;
    for (let i = 2; i < p.length; i += 2) d += `L${p[i]} ${p[i + 1]}`;
    return `<path d="${d}" stroke="${INKS[k.c] ?? INKS[0]}" stroke-width="${k.s}"${dim ? ' opacity="0.9"' : ''}/>`;
  };
  return `<svg class="doodle" viewBox="0 0 300 300" role="img" aria-label="A drawing"><rect width="300" height="300" fill="#fffdf8"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">${(under ?? []).map((k) => path(k, true)).join('')}${(strokes ?? []).map((k) => path(k)).join('')}</g></svg>`;
}

/** the pad you draw on; what you draw is kept in `ui.strokes` */
export function padHtml(ui: Record<string, Any>) {
  ui.strokes ??= [];
  ui.ink ??= 0;
  ui.size ??= 1;
  return `
    <div class="pad">
      <canvas width="600" height="600" data-pad aria-label="Drawing pad"></canvas>
      <div class="pad-inks">${INKS.map((c, i) => `<button class="pad-ink ${ui.ink === i ? 'on' : ''}" data-ink="${i}" style="--c:${c}" aria-label="Colour ${i + 1}"></button>`).join('')}</div>
      <div class="pad-tools">
        ${SIZES.map((s, i) => `<button class="pad-size ${ui.size === i ? 'on' : ''}" data-size="${i}" aria-label="Pen size ${i + 1}"><i style="--s:${s + 2}px"></i></button>`).join('')}
        <span></span>
        <button class="g-pill" data-undo>↩ Undo</button>
        <button class="g-pill" data-wipe>Clear</button>
      </div>
    </div>`;
}

export function wirePad(c: Ctx, under?: Stroke[] | null) {
  const cv = c.root.querySelector<HTMLCanvasElement>('[data-pad]');
  if (!cv) return;
  const ui = c.ui;
  const x = cv.getContext('2d')!;
  const line = (k: Stroke) => {
    x.strokeStyle = INKS[k.c] ?? INKS[0];
    x.lineWidth = k.s * 2;
    x.beginPath();
    x.moveTo(k.p[0] * 2, k.p[1] * 2);
    if (k.p.length === 2) x.lineTo(k.p[0] * 2 + 0.2, k.p[1] * 2);
    for (let i = 2; i < k.p.length; i += 2) x.lineTo(k.p[i] * 2, k.p[i + 1] * 2);
    x.stroke();
  };
  const paint = () => {
    x.fillStyle = '#fffdf8';
    x.fillRect(0, 0, 600, 600);
    x.lineCap = x.lineJoin = 'round';
    (under ?? []).forEach(line);
    (ui.strokes as Stroke[]).forEach(line);
  };
  paint();
  let cur: Stroke | null = null;
  const at = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * 300), Math.round(((e.clientY - r.top) / r.height) * 300)];
  };
  cv.addEventListener('pointerdown', (e) => {
    cv.setPointerCapture(e.pointerId);
    cur = { c: ui.ink, s: SIZES[ui.size], p: at(e) };
    ui.strokes.push(cur);
    paint();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!cur) return;
    for (const ev of e.getCoalescedEvents?.() ?? [e]) {
      const [px, py] = at(ev);
      const n = cur.p.length;
      if (Math.hypot(px - cur.p[n - 2], py - cur.p[n - 1]) < 2 || n > 1600) continue;
      cur.p.push(px, py);
    }
    paint();
  });
  const end = () => (cur = null);
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  const mark = (sel: string, key: string) =>
    c.on(sel, (el) => {
      ui[key] = Number(el.dataset[key]);
      c.root.querySelectorAll(sel).forEach((b) => b.classList.toggle('on', b === el));
    });
  mark('[data-ink]', 'ink');
  mark('[data-size]', 'size');
  c.on('[data-undo]', () => {
    ui.strokes.pop();
    paint();
  });
  c.on('[data-wipe]', () => {
    ui.strokes.length = 0;
    paint();
  });
}

export const photo = (key: string, alt = 'A photo') => `<img class="snap" src="/api/snap/${key}" alt="${alt}" />`;
