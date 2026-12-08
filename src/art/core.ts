// Shared pixel-art toolkit: palette, canvas helpers and a seeded random source.
// Everything in the town is drawn at "art pixel" resolution and scaled up with
// nearest-neighbour sampling, so every shape here is measured in art pixels.

export const C = {
  outline: '#2b2438',
  ink: '#3b3049',
  shadow: 'rgba(43,36,56,0.28)',

  seaDeep: '#1d5f7e',
  sea: '#237f9c',
  seaMid: '#2f9fb3',
  seaShallow: '#49bfc2',
  seaLight: '#7fdcd2',
  foam: '#eafcf6',

  sand: '#f1d79f',
  sandDark: '#dfbd82',
  sandLight: '#fbe8bd',
  wetSand: '#d2b07a',

  grass: '#72b04c',
  grassDark: '#548f3c',
  grassLight: '#96c95c',
  grassDeep: '#3d7233',

  rock: '#8d817a',
  rockDark: '#5f5662',
  rockLight: '#b3a89c',

  stone: '#cdbfa8',
  stoneDark: '#a69882',
  stoneLight: '#e4d9c5',

  wood: '#a8703f',
  woodDark: '#77492a',
  woodLight: '#c99262',

  white: '#fbf7ee',
  cream: '#f5e8cc',
  creamDark: '#dcc9a3',

  blue: '#4a6fb5',
  blueDark: '#34508a',
  blueLight: '#6f95d8',

  red: '#d9534f',
  redDark: '#a63a3e',
  redLight: '#f08a7a',

  teal: '#2f9c95',
  tealDark: '#21716d',
  tealLight: '#5cc4b4',

  yellow: '#f2c14e',
  yellowDark: '#cf9833',
  yellowLight: '#ffe08a',

  pink: '#ef7aa7',
  pinkDark: '#c1527e',
  pinkLight: '#ffb5d0',

  purple: '#8a6bd1',
  purpleDark: '#5f469e',
  purpleLight: '#b39cf0',

  coral: '#f29a76',
  coralDark: '#c86f52',

  glass: '#3e5c83',
  glassLight: '#8fb4da',
  lit: '#ffcf6b',
  litBright: '#fff0b3',

  pine: '#2e6a4e',
  pineDark: '#204c39',
  pineLight: '#3f8a62',
  leaf: '#4f9a45',
  leafDark: '#3a7638',
  leafLight: '#79bd55',

  flowers: ['#ff7a9c', '#ffd04d', '#ffffff', '#b48cff', '#ff9f5a', '#ff5f6d'],
};

export type Ctx = CanvasRenderingContext2D;

export function makeCanvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  return [c, g];
}

export function rect(g: Ctx, x: number, y: number, w: number, h: number, c: string) {
  if (w <= 0 || h <= 0) return;
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function px(g: Ctx, x: number, y: number, c: string) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), 1, 1);
}

export function hline(g: Ctx, x: number, y: number, w: number, c: string) {
  rect(g, x, y, w, 1, c);
}

export function vline(g: Ctx, x: number, y: number, h: number, c: string) {
  rect(g, x, y, 1, h, c);
}

/** Rectangle with a one-pixel outline. */
export function box(g: Ctx, x: number, y: number, w: number, h: number, fill: string, line = C.outline) {
  rect(g, x, y, w, h, line);
  rect(g, x + 1, y + 1, w - 2, h - 2, fill);
}

/** Filled pixel circle (or ellipse when ry differs). */
export function disc(g: Ctx, cx: number, cy: number, rx: number, c: string, ry = rx) {
  g.fillStyle = c;
  for (let y = -ry; y <= ry; y++) {
    const t = 1 - (y * y) / (ry * ry + 0.0001);
    if (t < 0) continue;
    const half = Math.round(Math.sqrt(t) * rx);
    g.fillRect(Math.round(cx - half), Math.round(cy + y), half * 2 + 1, 1);
  }
}

/** Deterministic PRNG so the town is drawn identically on every visit. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable hash of integer coordinates into [0, 1). */
export function hash2(x: number, y: number, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Draws a sprite's silhouette in a solid colour (used for selection outlines). */
export function silhouette(src: HTMLCanvasElement, color: string): HTMLCanvasElement {
  const [c, g] = makeCanvas(src.width, src.height);
  g.drawImage(src, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
