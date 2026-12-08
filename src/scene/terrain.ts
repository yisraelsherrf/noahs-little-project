// Builds the island: a static ground canvas (grass, sand, cliffs, streets,
// boardwalk and dock) plus the masks the animated water needs.

import { C, hexToRgb, hash2, rng, makeCanvas } from '../art/core';
import { drawFlowerPatch } from '../art/props';
import { W, H, NODES, EDGES, BOARDWALK, DOCK } from './layout';

/** The coastal water extends this far past the world's edges on every side. */
export const MARGIN = 56;
export const EW = W + MARGIN * 2;
export const EH = H + MARGIN * 2;

export interface Terrain {
  canvas: HTMLCanvasElement;
  /** EW x EH: 1 where the ground canvas is opaque (land, dock), 0 where water shows */
  solid: Uint8Array;
  /** EW x EH: distance from each water pixel to the nearest land, capped */
  waterDist: Uint8Array;
}

function shore(x: number, y: number): boolean {
  const top = 50 + 9 * Math.sin(x * 0.045) + 5 * Math.sin(x * 0.13 + 1.3) + 3 * Math.sin(x * 0.31);
  const bottom = 496 + 6 * Math.sin(x * 0.07 + 2) + 3 * Math.sin(x * 0.23) + 2 * Math.sin(x * 0.51);
  let left = 9 + 4 * Math.sin(y * 0.041) + 2.5 * Math.sin(y * 0.13 + 1) + 1.5 * Math.sin(y * 0.37);
  let right = 279 - (4 * Math.sin(y * 0.05 + 3) + 2.5 * Math.sin(y * 0.15) + 1.5 * Math.sin(y * 0.33 + 2));
  // round the northern headland
  if (y < 110) {
    const k = (110 - y) / 60;
    left += k * k * 26;
    right -= k * k * 14;
  }
  // soften the southern corners into the beach
  if (y > 470) {
    const k = (y - 470) / 26;
    left += k * k * 12;
    right -= k * k * 10;
  }
  return y >= top && y <= bottom && x >= left && x <= right;
}

const ROCKS: Array<[number, number, number]> = [
  [6, 210, 3], [282, 260, 4], [4, 330, 2], [284, 380, 3], [20, 520, 3], [262, 530, 4], [276, 548, 2],
  [150, 534, 2], [200, 600, 3], [24, 60, 4], [262, 58, 3], [272, 74, 2], [140, 40, 2], [10, 600, 3],
];

function inRock(x: number, y: number) {
  for (const [rx, ry, r] of ROCKS) if ((x - rx) ** 2 + ((y - ry) * 1.3) ** 2 <= r * r) return true;
  return false;
}

/** Pixels belonging to streets, with a flag for stair rows. */
function buildStreets(): { mask: Uint8Array; stairs: Uint8Array } {
  const mask = new Uint8Array(W * H);
  const stairs = new Uint8Array(W * H);
  for (const e of EDGES) {
    if (!e.width) continue;
    const [ax, ay] = NODES[e.a];
    const [bx, by] = NODES[e.b];
    const len = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    const half = e.width / 2;
    for (let i = 0; i <= len; i++) {
      const t = len === 0 ? 0 : i / len;
      const cx = ax + (bx - ax) * t;
      const cy = ay + (by - ay) * t;
      for (let dy = -half; dy < half; dy++)
        for (let dx = -half; dx < half; dx++) {
          const x = Math.round(cx + dx), y = Math.round(cy + dy);
          if (x < 0 || y < 0 || x >= W || y >= H) continue;
          mask[y * W + x] = 1;
          if (e.stairs) stairs[y * W + x] = 1;
        }
    }
  }
  return { mask, stairs };
}

export function buildTerrain(): Terrain {
  const land = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) if (shore(x, y) || inRock(x, y)) land[y * W + x] = 2 - (inRock(x, y) && !shore(x, y) ? 1 : 0);
  // land: 2 = island, 1 = offshore rock

  // true straight-line distances, so depth bands and cliffs follow the coast
  // in smooth curves instead of diamond shapes
  const landDist = edt(W, H, (i) => !land[i]);

  const { mask: street, stairs } = buildStreets();
  const [canvas, g] = makeCanvas(W, H);
  const img = g.createImageData(W, H);
  const d = img.data;
  const rgb = (hex: string) => hexToRgb(hex);
  const P = {
    grass: rgb(C.grass), grassDark: rgb(C.grassDark), grassLight: rgb(C.grassLight), grassDeep: rgb(C.grassDeep),
    sand: rgb(C.sand), sandDark: rgb(C.sandDark), sandLight: rgb(C.sandLight), wet: rgb(C.wetSand),
    rock: rgb(C.rock), rockDark: rgb(C.rockDark), rockLight: rgb(C.rockLight),
    stone: rgb(C.stone), stoneDark: rgb(C.stoneDark), stoneLight: rgb(C.stoneLight), edge: rgb('#8b7d69'),
  };
  const set = (i: number, c: [number, number, number]) => {
    d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255;
  };

  const beachTop = BOARDWALK.y + BOARDWALK.h;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!land[i]) continue;
      const n = hash2(x, y, 7);
      const dist = landDist[i];
      if (land[i] === 1) {
        // offshore rock: lit top-left, dark bottom-right
        const below = y + 1 < H && !land[i + W];
        set(i, below || dist <= 1 ? P.rockDark : n < 0.25 ? P.rockLight : P.rock);
        continue;
      }
      const isBeach = y >= beachTop - 2 || (y > 300 && dist <= 3);
      if (isBeach) {
        if (dist <= 2) set(i, P.wet);
        else set(i, n < 0.07 ? P.sandDark : n > 0.95 ? P.sandLight : P.sand);
        continue;
      }
      // grass with a rocky rim (cliffs) toward the water
      const southFacing = y + 3 < H && !land[i + W * 3];
      if (dist <= 1) { set(i, P.rockDark); continue; }
      if (dist <= (southFacing ? 5 : 3)) {
        const band = southFacing && dist <= 4;
        set(i, band ? (n < 0.3 ? P.rockDark : P.rock) : n < 0.35 ? P.rockLight : P.rock);
        continue;
      }
      if (dist === (southFacing ? 6 : 4)) { set(i, P.grassDeep); continue; }
      let c = P.grass;
      if (n < 0.06) c = P.grassDark;
      else if (n > 0.94) c = P.grassLight;
      // soft large-scale variation so the lawn isn't flat
      const big = Math.sin(x * 0.06 + y * 0.03) + Math.sin(y * 0.05 - x * 0.02);
      if (big > 1.3 && n < 0.5) c = P.grassLight;
      if (big < -1.4 && n < 0.5) c = P.grassDark;
      set(i, c);
    }
  }

  // streets: cobblestones with a darker kerb; stairs get step lines
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (!street[i]) continue;
      const edge = !street[i - 1] || !street[i + 1] || !street[i - W] || !street[i + W];
      if (edge) { set(i, P.edge); continue; }
      if (stairs[i]) {
        set(i, y % 3 === 0 ? P.stoneDark : y % 3 === 1 ? P.stoneLight : P.stone);
        continue;
      }
      const row = Math.floor(y / 2);
      const mortar = y % 2 === 0 || (x + (row % 2) * 2) % 4 === 0;
      const n = hash2(x >> 2, row, 3);
      set(i, mortar ? P.stoneDark : n < 0.2 ? P.stoneLight : P.stone);
    }
  }
  g.putImageData(img, 0, 0);

  // grass tufts and flower patches (avoid streets and the beach)
  const r = rng(42);
  for (let k = 0; k < 420; k++) {
    const x = 6 + Math.floor(r() * (W - 12));
    const y = 60 + Math.floor(r() * (beachTop - 70));
    const i = y * W + x;
    if (land[i] !== 2 || street[i] || landDist[i] < 7) continue;
    if (r() < 0.22) drawFlowerPatch(g, x, y, k);
    else {
      g.fillStyle = C.grassDeep;
      g.fillRect(x, y, 1, 1);
      g.fillRect(x + 2, y, 1, 1);
      g.fillStyle = C.grassDark;
      g.fillRect(x + 1, y - 1, 1, 1);
    }
  }
  // dune grass along the top of the beach
  for (let x = 10; x < W - 10; x += 3) {
    if (r() < 0.5) continue;
    const y = beachTop + 2 + Math.floor(r() * 3);
    if (land[y * W + x] !== 2) continue;
    g.fillStyle = C.grassDark;
    g.fillRect(x, y, 1, 2);
    g.fillRect(x + 1, y - 1, 1, 3);
    g.fillStyle = C.grassLight;
    g.fillRect(x + 1, y - 1, 1, 1);
  }
  // shells and pebbles on the sand
  for (let k = 0; k < 40; k++) {
    const x = Math.floor(r() * W), y = beachTop + 6 + Math.floor(r() * 60);
    const i = y * W + x;
    if (land[i] !== 2 || landDist[i] < 4) continue;
    g.fillStyle = r() < 0.5 ? C.white : C.coral;
    g.fillRect(x, y, 1, 1);
  }

  drawBoardwalk(g);
  drawDock(g);

  // final opacity mask (the dock covers water)
  const solid = new Uint8Array(W * H);
  const out = g.getImageData(0, 0, W, H).data;
  for (let i = 0; i < W * H; i++) solid[i] = out[i * 4 + 3] > 0 ? 1 : 0;
  // widen both masks by the margin so the shallows never stop at a straight edge
  const extSolid = new Uint8Array(EW * EH);
  const extLand = new Uint8Array(EW * EH);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const e = (y + MARGIN) * EW + (x + MARGIN);
      extSolid[e] = solid[y * W + x];
      extLand[e] = land[y * W + x] ? 1 : 0;
    }
  const waterDist = edt(EW, EH, (i) => extLand[i] > 0);
  return { canvas, solid: extSolid, waterDist };
}

/**
 * Euclidean distance transform (Felzenszwalb & Huttenlocher). Returns, for
 * every pixel, the distance to the nearest pixel where `source` is true,
 * rounded and capped at 255.
 */
function edt(W: number, H: number, source: (i: number) => boolean): Uint8Array {
  const INF = 1e9;
  const n = Math.max(W, H);
  const f = new Float64Array(n), d = new Float64Array(n), z = new Float64Array(n + 1);
  const v = new Int32Array(n);
  const grid = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) grid[i] = source(i) ? 0 : INF;

  const pass = (len: number, get: (k: number) => number, put: (k: number, val: number) => void) => {
    for (let q = 0; q < len; q++) f[q] = get(q);
    let k = 0;
    v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < len; q++) {
      let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) {
        k--;
        s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      }
      k++;
      v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < len; q++) {
      while (z[k + 1] < q) k++;
      d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
    }
    for (let q = 0; q < len; q++) put(q, d[q]);
  };
  for (let x = 0; x < W; x++) pass(H, (y) => grid[y * W + x], (y, val) => (grid[y * W + x] = val));
  for (let y = 0; y < H; y++) pass(W, (x) => grid[y * W + x], (x, val) => (grid[y * W + x] = val));

  const out = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) out[i] = Math.min(255, Math.round(Math.sqrt(grid[i])));
  return out;
}

function drawBoardwalk(g: CanvasRenderingContext2D) {
  const { x, y, w, h } = BOARDWALK;
  // posts into the sand
  g.fillStyle = C.woodDark;
  for (let px = x + 4; px < x + w; px += 18) g.fillRect(px, y + h, 2, 3);
  g.fillStyle = C.outline;
  g.fillRect(x, y - 1, w, h + 2);
  for (let py = y; py < y + h; py++) {
    for (let px = x + 1; px < x + w - 1; px++) {
      const seam = (px - x) % 5 === 0;
      const n = hash2(Math.floor((px - x) / 5), 1, 9);
      g.fillStyle = seam ? C.woodDark : py === y ? C.woodLight : n < 0.3 ? C.woodLight : n > 0.8 ? '#9a6638' : C.wood;
      g.fillRect(px, py, 1, 1);
    }
  }
  // nails and a railing shadow
  g.fillStyle = C.woodDark;
  for (let px = x + 3; px < x + w; px += 5) {
    g.fillRect(px, y + 2, 1, 1);
    g.fillRect(px, y + h - 3, 1, 1);
  }
  g.fillStyle = 'rgba(43,36,56,0.25)';
  g.fillRect(x, y + h, w, 2);
}

function drawDock(g: CanvasRenderingContext2D) {
  const { x, y, w, h } = DOCK;
  g.fillStyle = C.outline;
  g.fillRect(x - 1, y, w + 2, h + 1);
  for (let py = y; py < y + h; py++) {
    for (let px = x; px < x + w; px++) {
      const seam = (py - y) % 4 === 0;
      const n = hash2(1, Math.floor((py - y) / 4), 5);
      g.fillStyle = seam ? C.woodDark : px === x ? C.woodLight : n < 0.3 ? C.woodLight : C.wood;
      g.fillRect(px, py, 1, 1);
    }
  }
  // pilings
  for (let py = y + 20; py < y + h; py += 22) {
    for (const px of [x - 2, x + w]) {
      g.fillStyle = C.outline;
      g.fillRect(px, py - 1, 3, 5);
      g.fillStyle = C.woodLight;
      g.fillRect(px + 1, py, 1, 3);
    }
  }
  // rope bollards at the end
  g.fillStyle = C.outline;
  g.fillRect(x + 1, y + h - 6, 3, 3);
  g.fillRect(x + w - 4, y + h - 6, 3, 3);
}
