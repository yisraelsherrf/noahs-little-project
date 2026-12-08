// The six buildings of the town, drawn in a cozy 3/4 top-down view.
// Each building has a day sprite and a "glow" layer that holds only the
// pixels that give off light (windows, signs, lanterns). The glow layer is
// drawn on top of the night tint so lit windows stay warm after dark.

import { C, Ctx, makeCanvas, rect, px, hline, vline, box, rng } from './core';

export interface Sprite {
  img: HTMLCanvasElement;
  glow?: HTMLCanvasElement;
  /** Anchor inside the sprite: the point that sits on the ground (door step). */
  ax: number;
  ay: number;
}

interface Pal {
  base: string;
  dark: string;
  light: string;
}

const ROOF_BLUE: Pal = { base: C.blue, dark: C.blueDark, light: C.blueLight };
const ROOF_RED: Pal = { base: C.red, dark: C.redDark, light: C.redLight };
const ROOF_TEAL: Pal = { base: C.teal, dark: C.tealDark, light: C.tealLight };

/** Shingled roof seen from the front and slightly above: a trapezoid. */
function roof(g: Ctx, x: number, y: number, w: number, h: number, p: Pal, taper = 0.4) {
  for (let r = 0; r < h; r++) {
    const inset = Math.round((h - 1 - r) * taper);
    const x0 = x + inset;
    const rw = w - inset * 2;
    if (rw <= 0) continue;
    if (r === 0) {
      hline(g, x0, y + r, rw, C.outline);
      continue;
    }
    hline(g, x0, y + r, rw, r === 1 ? p.light : p.base);
    // shingle bands
    if (r > 1 && r % 3 === 0) hline(g, x0 + 1, y + r, rw - 2, p.dark);
    if (r > 1 && r % 3 === 1) {
      const off = (Math.floor(r / 3) % 2) * 2;
      for (let cx = x0 + 2 + off; cx < x0 + rw - 2; cx += 4) px(g, cx, y + r, p.dark);
    }
    // left-lit edge, darker right edge
    px(g, x0 + 1, y + r, p.light);
    px(g, x0 + rw - 2, y + r, p.dark);
    px(g, x0, y + r, C.outline);
    px(g, x0 + rw - 1, y + r, C.outline);
  }
  // eave
  hline(g, x, y + h, w, C.outline);
}

/** Front wall with optional clapboard siding and a stone foundation. */
function wall(g: Ctx, x: number, y: number, w: number, h: number, p: Pal, siding = true) {
  box(g, x, y, w, h, p.base);
  if (siding) for (let r = y + 3; r < y + h - 3; r += 3) hline(g, x + 1, r, w - 2, p.dark);
  vline(g, x + 1, y + 1, h - 2, p.light);
  vline(g, x + w - 2, y + 1, h - 2, p.dark);
  vline(g, x + w - 3, y + 1, h - 2, p.dark);
  // shadow under the eave
  hline(g, x + 1, y + 1, w - 2, C.shadow);
  hline(g, x + 1, y + 1, w - 2, p.dark);
  // foundation
  rect(g, x, y + h - 3, w, 3, C.outline);
  rect(g, x + 1, y + h - 3, w - 2, 2, C.stoneDark);
  for (let cx = x + 2; cx < x + w - 2; cx += 4) px(g, cx, y + h - 3, C.stone);
}

interface WinOpts {
  frame?: string;
  shutter?: string;
  flowers?: boolean;
  seed?: number;
  cross?: boolean;
}

function windowAt(g: Ctx, gl: Ctx, x: number, y: number, w: number, h: number, o: WinOpts = {}) {
  const frame = o.frame ?? C.white;
  box(g, x, y, w, h, frame);
  rect(g, x + 2, y + 2, w - 4, h - 4, C.glass);
  px(g, x + 2, y + 2, C.glassLight);
  px(g, x + 3, y + 2, C.glassLight);
  px(g, x + 2, y + 3, C.glassLight);
  // glow: warm interior
  rect(gl, x + 2, y + 2, w - 4, h - 4, C.lit);
  rect(gl, x + 3, y + 3, Math.max(1, w - 6), Math.max(1, h - 6), C.litBright);
  if (o.cross !== false) {
    const mx = x + Math.floor(w / 2);
    const my = y + Math.floor(h / 2);
    vline(g, mx, y + 1, h - 2, frame);
    hline(g, x + 1, my, w - 2, frame);
    vline(gl, mx, y + 2, h - 4, '#c98f3c');
    hline(gl, x + 2, my, w - 4, '#c98f3c');
  }
  if (o.shutter) {
    for (const sx of [x - 3, x + w]) {
      box(g, sx, y, 3, h, o.shutter);
      for (let r = y + 2; r < y + h - 1; r += 2) px(g, sx + 1, r, C.outline);
    }
  }
  if (o.flowers) {
    const r = rng(o.seed ?? x * 31 + y);
    box(g, x - 1, y + h - 1, w + 2, 3, C.wood);
    for (let fx = x; fx < x + w; fx++) {
      if (r() < 0.7) px(g, fx, y + h - 2, r() < 0.5 ? C.leaf : C.leafDark);
      if (r() < 0.45) px(g, fx, y + h - 3, C.flowers[Math.floor(r() * C.flowers.length)]);
    }
  }
}

function doorAt(g: Ctx, gl: Ctx, x: number, y: number, w: number, h: number, color: string, glassTop = true) {
  box(g, x, y, w, h, color);
  vline(g, x + 1, y + 1, h - 2, C.white);
  vline(g, x + w - 2, y + 1, h - 2, C.white);
  hline(g, x + 1, y + 1, w - 2, C.white);
  if (glassTop) {
    rect(g, x + 3, y + 3, w - 6, 3, C.glass);
    px(g, x + 3, y + 3, C.glassLight);
    rect(gl, x + 3, y + 3, w - 6, 3, C.lit);
  }
  rect(g, x + 3, y + 8, w - 6, h - 10, color);
  hline(g, x + 3, y + 8, w - 6, C.outline);
  px(g, x + w - 4, y + Math.floor(h * 0.6), C.yellow);
  // step
  rect(g, x - 2, y + h, w + 4, 2, C.outline);
  rect(g, x - 1, y + h, w + 2, 1, C.stoneLight);
}

function chimney(g: Ctx, x: number, y: number, h: number) {
  box(g, x, y, 7, h, C.redDark);
  for (let r = y + 2; r < y + h; r += 2) hline(g, x + 1, r, 5, (r / 2) % 2 ? C.red : C.redDark);
  rect(g, x - 1, y, 9, 2, C.outline);
  rect(g, x, y, 7, 1, C.stoneDark);
}

// ---------------------------------------------------------------------------

export function beachHouse(): Sprite {
  const W = 88, H = 82;
  const [img, g] = makeCanvas(W, H);
  const [glow, gl] = makeCanvas(W, H);
  const walls: Pal = { base: C.cream, dark: C.creamDark, light: C.white };

  chimney(g, 64, 0, 14);
  roof(g, 2, 8, 84, 24, ROOF_BLUE, 0.45);
  // dormer
  box(g, 35, 12, 18, 14, C.blueDark);
  roof(g, 33, 6, 22, 7, ROOF_BLUE, 0.6);
  windowAt(g, gl, 39, 15, 10, 9, { frame: C.white });

  wall(g, 7, 32, 74, 42, walls);
  // upper floor windows
  windowAt(g, gl, 15, 37, 9, 10, { shutter: C.blue });
  windowAt(g, gl, 40, 37, 9, 10, { shutter: C.blue });
  windowAt(g, gl, 64, 37, 9, 10, { shutter: C.blue });
  // porch roof
  rect(g, 4, 50, 80, 4, C.outline);
  for (let x = 5; x < 83; x++) px(g, x, 51, Math.floor((x - 5) / 4) % 2 ? C.white : C.blueLight);
  for (let x = 5; x < 83; x++) px(g, x, 52, Math.floor((x - 5) / 4) % 2 ? C.creamDark : C.blue);
  hline(g, 5, 54, 78, C.shadow);
  // ground floor
  windowAt(g, gl, 13, 57, 11, 10, { flowers: true, seed: 3 });
  windowAt(g, gl, 64, 57, 11, 10, { flowers: true, seed: 9 });
  doorAt(g, gl, 39, 56, 11, 16, C.blue);
  // porch posts and railing
  for (const x of [8, 31, 56, 79]) {
    rect(g, x, 54, 3, 20, C.outline);
    vline(g, x + 1, 54, 19, C.white);
  }
  for (const [a, b] of [[11, 31], [59, 79]]) {
    rect(g, a, 66, b - a, 2, C.outline);
    hline(g, a, 66, b - a, C.white);
    for (let x = a + 1; x < b; x += 3) vline(g, x, 68, 5, C.white);
  }
  // porch floor
  rect(g, 3, 73, 82, 4, C.outline);
  for (let x = 4; x < 84; x++) {
    px(g, x, 74, (x % 5 === 0) ? C.woodDark : C.woodLight);
    px(g, x, 75, (x % 5 === 0) ? C.woodDark : C.wood);
  }
  // steps
  rect(g, 37, 77, 15, 4, C.outline);
  hline(g, 38, 77, 13, C.woodLight);
  hline(g, 38, 79, 13, C.woodLight);
  return { img, glow, ax: 44, ay: 80 };
}

export function cafe(): Sprite {
  const W = 70, H = 58;
  const [img, g] = makeCanvas(W, H);
  const [glow, gl] = makeCanvas(W, H);
  const walls: Pal = { base: '#f7dcc2', dark: '#dfb894', light: '#fff0de' };

  chimney(g, 10, 2, 10);
  roof(g, 2, 8, 66, 19, ROOF_RED, 0.4);
  wall(g, 5, 27, 60, 27, walls, false);
  // brick accents
  for (let y = 30; y < 50; y += 4) for (let x = 7; x < 62; x += 9) rect(g, x + ((y / 4) % 2) * 4, y, 3, 1, walls.dark);
  windowAt(g, gl, 9, 36, 13, 12, { frame: C.white });
  windowAt(g, gl, 48, 36, 13, 12, { frame: C.white });
  doorAt(g, gl, 30, 38, 10, 14, C.redDark);
  // striped awning with scalloped edge
  rect(g, 3, 29, 64, 7, C.outline);
  for (let x = 4; x < 66; x++) {
    const red = Math.floor((x - 4) / 4) % 2 === 0;
    for (let y = 30; y < 35; y++) px(g, x, y, red ? (y === 30 ? C.redLight : C.red) : (y === 30 ? '#ffffff' : C.white));
    if (((x - 4) % 4) === 1 || ((x - 4) % 4) === 2) px(g, x, 35, red ? C.redDark : C.creamDark);
    else px(g, x, 35, C.outline);
  }
  hline(g, 4, 36, 62, C.shadow);
  // hanging cup sign
  vline(g, 63, 37, 2, C.outline);
  box(g, 60, 39, 8, 7, C.cream);
  rect(g, 62, 41, 3, 3, C.woodDark);
  px(g, 65, 42, C.woodDark);
  // planters
  for (const x of [5, 62]) {
    box(g, x, 49, 4, 4, C.coralDark);
    rect(g, x, 46, 4, 3, C.leaf);
    px(g, x + 1, 46, C.flowers[0]);
    px(g, x + 2, 47, C.flowers[1]);
  }
  return { img, glow, ax: 35, ay: 54 };
}

export function postOffice(): Sprite {
  const W = 62, H = 56;
  const [img, g] = makeCanvas(W, H);
  const [glow, gl] = makeCanvas(W, H);
  const walls: Pal = { base: C.yellow, dark: C.yellowDark, light: C.yellowLight };

  roof(g, 2, 6, 58, 19, ROOF_TEAL, 0.42);
  // little bell tower
  box(g, 26, 0, 10, 8, C.white);
  rect(g, 29, 3, 4, 4, C.outline);
  px(g, 30, 5, C.yellow);
  px(g, 31, 5, C.yellow);
  wall(g, 5, 25, 52, 27, walls);
  // sign board
  box(g, 18, 27, 26, 7, C.white);
  box(g, 27, 28, 8, 5, C.cream);
  px(g, 28, 29, C.red); px(g, 29, 30, C.red); px(g, 30, 31, C.red); px(g, 31, 31, C.red); px(g, 32, 30, C.red); px(g, 33, 29, C.red);
  for (let x = 20; x < 26; x += 2) px(g, x, 30, C.tealDark);
  for (let x = 37; x < 43; x += 2) px(g, x, 30, C.tealDark);
  windowAt(g, gl, 9, 35, 10, 10, { frame: C.white, flowers: true, seed: 4 });
  windowAt(g, gl, 43, 35, 10, 10, { frame: C.white, flowers: true, seed: 8 });
  doorAt(g, gl, 26, 36, 10, 14, C.tealDark);
  return { img, glow, ax: 31, ay: 52 };
}

export function cinema(): Sprite {
  const W = 66, H = 62;
  const [img, g] = makeCanvas(W, H);
  const [glow, gl] = makeCanvas(W, H);

  // stepped art-deco crown
  box(g, 25, 2, 16, 18, C.pink);
  box(g, 19, 9, 28, 11, C.pink);
  for (let x = 27; x < 39; x += 3) vline(g, x, 4, 15, C.pinkDark);
  rect(g, 31, 0, 4, 3, C.yellow);
  px(g, 32, 0, C.yellowLight);
  // main block
  box(g, 4, 18, 58, 42, C.pink);
  vline(g, 5, 19, 40, C.pinkLight);
  rect(g, 59, 19, 2, 40, C.pinkDark);
  hline(g, 5, 21, 54, C.pinkLight);
  hline(g, 5, 23, 54, C.pinkDark);
  // vertical sign
  box(g, 28, 12, 10, 20, C.cream);
  for (let y = 14; y < 30; y += 4) rect(g, 31, y, 4, 2, C.redDark);
  rect(gl, 29, 13, 8, 18, C.litBright);
  for (let y = 14; y < 30; y += 4) rect(gl, 31, y, 4, 2, C.red);
  // marquee
  box(g, 6, 32, 54, 9, C.yellow);
  rect(g, 8, 34, 50, 5, C.cream);
  for (let x = 10; x < 56; x += 4) rect(g, x, 35, 2, 1, C.ink);
  for (let x = 12; x < 54; x += 5) rect(g, x, 37, 3, 1, C.ink);
  rect(gl, 8, 34, 50, 5, C.litBright);
  for (let x = 10; x < 56; x += 4) rect(gl, x, 35, 2, 1, C.ink);
  for (let x = 12; x < 54; x += 5) rect(gl, x, 37, 3, 1, C.ink);
  hline(g, 6, 41, 54, C.shadow);
  // posters
  for (const [x, c1, c2] of [[9, C.teal, C.yellow], [47, C.purple, C.coral]] as const) {
    box(g, x, 44, 10, 13, C.yellowDark);
    rect(g, x + 2, 46, 6, 9, c1);
    disc(g, x + 5, 49, 1, c2);
    rect(g, x + 3, 52, 4, 2, c2);
    rect(gl, x + 2, 46, 6, 9, c1);
  }
  // doors
  box(g, 23, 44, 20, 16, C.outline);
  for (const x of [24, 34]) {
    rect(g, x, 45, 8, 15, C.redDark);
    rect(g, x + 2, 47, 4, 8, C.glass);
    rect(gl, x + 2, 47, 4, 8, C.lit);
  }
  // red carpet step
  rect(g, 21, 60, 24, 2, C.redDark);
  return { img, glow, ax: 33, ay: 61 };
}

/** Marquee bulbs around the cinema sign. Returned so the scene can blink them. */
export const CINEMA_BULBS: Array<[number, number]> = (() => {
  const out: Array<[number, number]> = [];
  for (let x = 7; x < 59; x += 3) out.push([x, 32], [x, 40]);
  return out;
})();

export function arcade(): Sprite {
  const W = 68, H = 56;
  const [img, g] = makeCanvas(W, H);
  const [glow, gl] = makeCanvas(W, H);

  // flat roof seen from above
  box(g, 2, 4, 64, 12, C.purpleDark);
  rect(g, 3, 5, 62, 2, C.purpleLight);
  for (const x of [10, 46]) {
    box(g, x, 6, 10, 7, C.stoneDark);
    hline(g, x + 1, 7, 8, C.stoneLight);
    for (let i = x + 2; i < x + 9; i += 2) px(g, i, 10, C.outline);
  }
  // walls
  box(g, 4, 15, 60, 37, C.purple);
  for (const x of [5, 19, 33, 47, 61]) vline(g, x, 16, 32, C.purpleLight);
  hline(g, 5, 16, 58, C.purpleDark);
  // neon arch
  const arch = (c: Ctx, col: string) => {
    for (let a = 0; a <= 40; a++) {
      const t = (a / 40) * Math.PI;
      const ax = Math.round(34 - Math.cos(t) * 13);
      const ay = Math.round(30 - Math.sin(t) * 11);
      px(c, ax, ay, col);
      px(c, ax, ay + 1, col);
    }
  };
  arch(g, C.pinkLight);
  arch(gl, '#ff8fd0');
  // windows with cabinets inside
  for (const x of [8, 46]) {
    box(g, x, 26, 14, 18, C.outline);
    rect(g, x + 1, 27, 12, 16, '#2a2147');
    for (const [cx, col] of [[x + 2, C.tealLight], [x + 8, C.yellowLight]] as const) {
      rect(g, cx, 31, 4, 11, C.purpleDark);
      rect(g, cx + 1, 32, 2, 3, col);
      rect(gl, cx + 1, 32, 2, 3, col);
      px(g, cx + 1, 37, C.red);
    }
  }
  // doors
  box(g, 27, 34, 14, 16, C.outline);
  rect(g, 28, 35, 6, 15, C.glass);
  rect(g, 35, 35, 5, 15, C.glass);
  rect(gl, 28, 35, 6, 15, '#d9b8ff');
  rect(gl, 35, 35, 5, 15, '#d9b8ff');
  // checkered base
  for (let x = 5; x < 63; x++) {
    px(g, x, 49, (x % 2) ? C.white : C.outline);
    px(g, x, 50, (x % 2) ? C.outline : C.white);
  }
  rect(g, 25, 52, 18, 2, C.purpleDark);
  return { img, glow, ax: 34, ay: 52 };
}

export function lighthouse(): Sprite {
  const W = 52, H = 92;
  const [img, g] = makeCanvas(W, H);
  const [glow, gl] = makeCanvas(W, H);
  const cx = 34;

  // keeper's cottage
  roof(g, 0, 64, 24, 10, ROOF_RED, 0.5);
  wall(g, 2, 74, 20, 16, { base: C.white, dark: C.creamDark, light: '#ffffff' }, false);
  windowAt(g, gl, 6, 78, 7, 7, { frame: C.cream });
  // tower (tapered)
  for (let y = 22; y < 90; y++) {
    const half = Math.round(6 + (y - 22) * 0.055);
    const band = Math.floor((y - 22) / 11) % 2 === 0;
    const base = band ? C.red : C.white;
    const light = band ? C.redLight : '#ffffff';
    const dark = band ? C.redDark : C.creamDark;
    hline(g, cx - half, y, half * 2 + 1, base);
    px(g, cx - half + 1, y, light);
    px(g, cx - half + 2, y, light);
    px(g, cx + half - 1, y, dark);
    px(g, cx + half - 2, y, dark);
    px(g, cx - half, y, C.outline);
    px(g, cx + half, y, C.outline);
  }
  hline(g, cx - 10, 90, 21, C.outline);
  // slit windows
  for (const y of [38, 60]) {
    box(g, cx - 1, y, 3, 5, C.outline);
    px(g, cx, y + 1, C.glass);
    rect(gl, cx, y + 1, 1, 3, C.lit);
  }
  // door
  box(g, cx - 3, 81, 7, 9, C.woodDark);
  px(g, cx + 1, 85, C.yellow);
  // gallery
  rect(g, cx - 10, 19, 21, 4, C.outline);
  hline(g, cx - 9, 20, 19, C.rockLight);
  for (let x = cx - 9; x <= cx + 9; x += 2) vline(g, x, 15, 4, C.outline);
  hline(g, cx - 10, 14, 21, C.outline);
  // lantern room
  box(g, cx - 6, 8, 13, 8, C.outline);
  rect(g, cx - 5, 9, 11, 6, C.glass);
  px(g, cx - 4, 10, C.glassLight);
  rect(gl, cx - 5, 9, 11, 6, C.litBright);
  vline(g, cx, 9, 6, C.outline);
  vline(gl, cx, 9, 6, C.lit);
  // cap
  for (let r = 0; r < 7; r++) {
    const half = r + 1;
    hline(g, cx - half, 1 + r, half * 2 + 1, r === 0 ? C.outline : C.red);
    px(g, cx - half, 1 + r, C.outline);
    px(g, cx + half, 1 + r, C.outline);
    if (r > 0) px(g, cx - half + 1, 1 + r, C.redLight);
  }
  px(g, cx, 0, C.yellow);
  return { img, glow, ax: cx, ay: 90 };
}

// tiny local helper so this file does not depend on draw order elsewhere
function disc(g: Ctx, cx: number, cy: number, r: number, c: string) {
  g.fillStyle = c;
  for (let y = -r; y <= r; y++) {
    const half = Math.round(Math.sqrt(Math.max(0, r * r - y * y)));
    g.fillRect(cx - half, cy + y, half * 2 + 1, 1);
  }
}
