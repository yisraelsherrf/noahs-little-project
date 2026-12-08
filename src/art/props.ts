// Small props: trees, lamps, benches, boats, the ferry and the creatures that
// wander around town. Sprites use the same anchor convention as buildings:
// (ax, ay) is the point that touches the ground or the water line.

import { C, Ctx, makeCanvas, rect, px, hline, vline, box, disc, rng } from './core';
import type { Sprite } from './buildings';

export function pine(seed: number): Sprite {
  const r = rng(seed);
  const h = 22 + Math.floor(r() * 7);
  const W = 16, H = h + 3;
  const [img, g] = makeCanvas(W, H);
  const cx = 8;
  rect(g, cx - 1, h - 4, 3, 5, C.outline);
  vline(g, cx, h - 4, 4, C.woodDark);
  const tiers = 3;
  for (let t = 0; t < tiers; t++) {
    const top = Math.round((t * (h - 6)) / tiers) - 1;
    const bottom = Math.round(((t + 1) * (h - 6)) / tiers) + 3;
    for (let y = Math.max(0, top); y < bottom; y++) {
      const k = (y - top) / (bottom - top);
      const half = Math.max(0, Math.round(k * (3 + t * 1.6)));
      hline(g, cx - half - 1, y, half * 2 + 3, C.outline);
      if (half > 0) {
        hline(g, cx - half, y, half * 2 + 1, C.pine);
        px(g, cx - half, y, C.pineLight);
        if (half > 1) px(g, cx - half + 1, y, C.pineLight);
        px(g, cx + half, y, C.pineDark);
      } else px(g, cx, y, C.pine);
    }
    hline(g, cx - 2 - t, bottom - 1, 5 + t * 2, C.pineDark);
  }
  return { img, ax: cx, ay: H - 2 };
}

export function roundTree(seed: number): Sprite {
  const r = rng(seed);
  const W = 20, H = 22;
  const [img, g] = makeCanvas(W, H);
  rect(g, 9, 13, 3, 8, C.outline);
  vline(g, 10, 13, 7, C.woodDark);
  const blobs: Array<[number, number, number]> = [
    [10, 9, 7],
    [6, 10, 4],
    [14, 10, 4],
    [10, 5, 5],
  ];
  for (const [x, y, rad] of blobs) disc(g, x, y, rad + 1, C.outline);
  for (const [x, y, rad] of blobs) disc(g, x, y, rad, C.leaf);
  for (const [x, y, rad] of blobs) disc(g, x - 1, y - 1, rad - 2, C.leafLight);
  for (let i = 0; i < 18; i++) {
    const x = 4 + Math.floor(r() * 13);
    const y = 3 + Math.floor(r() * 12);
    if (g.getImageData(x, y, 1, 1).data[3] > 0) px(g, x, y, r() < 0.5 ? C.leafDark : C.leafLight);
  }
  // little fruit or blossoms
  if (r() < 0.6) for (let i = 0; i < 4; i++) px(g, 5 + Math.floor(r() * 10), 4 + Math.floor(r() * 9), r() < 0.5 ? C.flowers[0] : C.flowers[5]);
  return { img, ax: 10, ay: 20 };
}

export function palm(seed: number): Sprite {
  const r = rng(seed);
  const W = 22, H = 28;
  const [img, g] = makeCanvas(W, H);
  const lean = r() < 0.5 ? -1 : 1;
  for (let y = 8; y < 27; y++) {
    const x = 11 + Math.round(Math.sin((y - 8) / 9) * 2 * lean);
    rect(g, x - 1, y, 3, 1, C.outline);
    px(g, x, y, y % 3 === 0 ? C.woodDark : C.woodLight);
  }
  const top = 11 + Math.round(Math.sin(0) * 2 * lean);
  const fronds = [
    [-9, 3], [-6, -3], [0, -6], [6, -3], [9, 3], [-4, 5], [4, 5],
  ];
  for (const [dx, dy] of fronds) {
    const steps = 8;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const x = Math.round(top + dx * t);
      const y = Math.round(8 + dy * t + t * t * 3);
      px(g, x, y - 1, C.outline);
      px(g, x, y + 1, C.outline);
      px(g, x, y, t < 0.5 ? C.leafLight : C.leaf);
    }
  }
  disc(g, top, 9, 1, C.woodDark);
  return { img, ax: 11, ay: 26 };
}

export function bush(seed: number): Sprite {
  const r = rng(seed);
  const [img, g] = makeCanvas(12, 9);
  disc(g, 6, 5, 5, C.outline, 3);
  disc(g, 6, 5, 4, C.leaf, 2);
  disc(g, 5, 4, 2, C.leafLight, 1);
  for (let i = 0; i < 3; i++) px(g, 3 + Math.floor(r() * 6), 3 + Math.floor(r() * 3), C.flowers[Math.floor(r() * C.flowers.length)]);
  return { img, ax: 6, ay: 8 };
}

export function lamp(): Sprite {
  const [img, g] = makeCanvas(7, 18);
  const [glow, gl] = makeCanvas(7, 18);
  rect(g, 2, 5, 3, 13, C.outline);
  vline(g, 3, 6, 11, C.ink);
  rect(g, 1, 16, 5, 2, C.outline);
  box(g, 1, 1, 5, 5, C.yellowLight);
  hline(g, 0, 0, 7, C.outline);
  hline(g, 1, 0, 5, C.ink);
  rect(gl, 2, 2, 3, 3, C.litBright);
  return { img, glow, ax: 3, ay: 17 };
}

export function bench(): Sprite {
  const [img, g] = makeCanvas(14, 8);
  box(g, 0, 0, 14, 3, C.wood);
  box(g, 0, 3, 14, 3, C.woodLight);
  vline(g, 1, 6, 2, C.outline);
  vline(g, 12, 6, 2, C.outline);
  return { img, ax: 7, ay: 7 };
}

export function cafeTable(seed: number): Sprite {
  const r = rng(seed);
  const [img, g] = makeCanvas(16, 16);
  const stripe = r() < 0.5;
  // umbrella canopy
  for (let y = 0; y < 5; y++) {
    const half = 2 + y * 1.4;
    for (let x = Math.round(8 - half); x <= Math.round(8 + half); x++) {
      const on = Math.floor((x + (stripe ? 0 : 2)) / 2) % 2 === 0;
      px(g, x, y, on ? C.red : C.white);
    }
  }
  hline(g, 1, 5, 15, C.outline);
  vline(g, 8, 6, 6, C.outline);
  // table + chairs
  box(g, 4, 10, 9, 3, C.white);
  box(g, 0, 11, 3, 4, C.woodLight);
  box(g, 14, 11, 2, 4, C.woodLight);
  px(g, 6, 10, C.coral);
  px(g, 10, 10, C.yellow);
  return { img, ax: 8, ay: 14 };
}

export function mailbox(): Sprite {
  const [img, g] = makeCanvas(9, 14);
  rect(g, 3, 6, 2, 8, C.outline);
  box(g, 0, 0, 8, 7, C.blue);
  hline(g, 1, 1, 6, C.blueLight);
  rect(g, 2, 3, 4, 1, C.outline);
  return { img, ax: 4, ay: 13 };
}

export function beachUmbrella(seed: number): Sprite {
  const r = rng(seed);
  const cols = [[C.coral, C.white], [C.teal, C.white], [C.yellow, C.coral]][Math.floor(r() * 3)];
  const [img, g] = makeCanvas(20, 20);
  for (let y = 0; y < 7; y++) {
    const half = Math.round(2 + y * 1.3);
    for (let x = 10 - half; x <= 10 + half; x++) px(g, x, y, Math.floor((x - 10 + 40) / 3) % 2 ? cols[0] : cols[1]);
    px(g, 10 - half, y, C.outline);
    px(g, 10 + half, y, C.outline);
  }
  hline(g, 1, 7, 19, C.outline);
  vline(g, 10, 8, 11, C.outline);
  return { img, ax: 10, ay: 18 };
}

export function towel(seed: number): Sprite {
  const r = rng(seed);
  const col = [C.pink, C.teal, C.yellow, C.purpleLight][Math.floor(r() * 4)];
  const [img, g] = makeCanvas(9, 15);
  box(g, 0, 0, 9, 15, col);
  for (let y = 2; y < 14; y += 3) hline(g, 1, y, 7, C.white);
  return { img, ax: 4, ay: 14 };
}

export function sandcastle(): Sprite {
  const [img, g] = makeCanvas(14, 11);
  box(g, 1, 4, 12, 7, C.sandDark);
  box(g, 0, 1, 4, 10, C.sandDark);
  box(g, 10, 1, 4, 10, C.sandDark);
  px(g, 1, 0, C.outline); px(g, 3, 0, C.outline); px(g, 11, 0, C.outline); px(g, 13, 0, C.outline);
  rect(g, 6, 7, 2, 3, C.outline);
  vline(g, 12, -2, 0, C.outline);
  px(g, 7, 2, C.red);
  vline(g, 7, 3, 2, C.outline);
  return { img, ax: 7, ay: 10 };
}

export function rowboat(seed: number): Sprite {
  const r = rng(seed);
  const col = [C.red, C.teal, C.white, C.yellow][Math.floor(r() * 4)];
  const [img, g] = makeCanvas(18, 8);
  // hull seen from above
  for (let y = 0; y < 8; y++) {
    const t = Math.abs(y - 3.5) / 4;
    const half = Math.round(8 * Math.sqrt(1 - t * t));
    hline(g, 9 - half, y, half * 2, C.outline);
  }
  for (let y = 1; y < 7; y++) {
    const t = Math.abs(y - 3.5) / 4;
    const half = Math.round(8 * Math.sqrt(1 - t * t)) - 1;
    hline(g, 9 - half, y, half * 2, col);
  }
  for (let y = 2; y < 6; y++) {
    const t = Math.abs(y - 3.5) / 4;
    const half = Math.round(8 * Math.sqrt(1 - t * t)) - 3;
    hline(g, 9 - half, y, half * 2, C.woodLight);
  }
  vline(g, 6, 2, 4, C.woodDark);
  vline(g, 12, 2, 4, C.woodDark);
  return { img, ax: 9, ay: 7 };
}

export function ferry(): Sprite {
  const W = 78, H = 40;
  const [img, g] = makeCanvas(W, H);
  const [glow, gl] = makeCanvas(W, H);
  // hull
  for (let y = 24; y < 38; y++) {
    const inset = y < 30 ? 0 : Math.round((y - 30) * 0.9);
    const x0 = 2 + inset + (y < 28 ? 0 : 0);
    const w = 72 - inset * 2 + (y < 27 ? 2 : 0);
    hline(g, x0, y, w, y < 31 ? C.white : C.red);
    px(g, x0, y, C.outline);
    px(g, x0 + w - 1, y, C.outline);
  }
  hline(g, 2, 24, 74, C.outline);
  hline(g, 3, 31, 70, C.outline);
  hline(g, 9, 37, 60, C.outline);
  // bow point
  for (let i = 0; i < 6; i++) {
    hline(g, 74, 25 + i, 4 - Math.floor(i / 2), C.white);
    px(g, 77 - Math.floor(i / 2), 25 + i, C.outline);
  }
  // portholes
  for (let x = 10; x < 68; x += 7) {
    rect(g, x, 27, 3, 2, C.glass);
    rect(gl, x, 27, 3, 2, C.lit);
  }
  // deck rail
  hline(g, 4, 20, 68, C.outline);
  for (let x = 5; x < 72; x += 3) vline(g, x, 21, 3, C.outline);
  // cabin
  box(g, 12, 9, 44, 15, C.cream);
  rect(g, 12, 7, 46, 3, C.outline);
  hline(g, 13, 8, 44, C.tealLight);
  for (let x = 15; x < 54; x += 7) {
    box(g, x, 12, 5, 6, C.outline);
    rect(g, x + 1, 13, 3, 4, C.glass);
    px(g, x + 1, 13, C.glassLight);
    rect(gl, x + 1, 13, 3, 4, C.litBright);
  }
  // wheelhouse + funnel
  box(g, 40, 1, 14, 9, C.white);
  rect(g, 42, 3, 10, 3, C.glass);
  rect(gl, 42, 3, 10, 3, C.lit);
  box(g, 26, 0, 7, 9, C.red);
  rect(g, 26, 0, 7, 2, C.outline);
  hline(g, 27, 4, 5, C.white);
  // life ring
  disc(g, 64, 15, 3, C.outline);
  disc(g, 64, 15, 2, C.red);
  px(g, 64, 15, C.white);
  px(g, 62, 15, C.white); px(g, 66, 15, C.white);
  // flag
  vline(g, 6, 8, 12, C.outline);
  rect(g, 7, 8, 5, 3, C.coral);
  return { img, glow, ax: 39, ay: 33 };
}

export function sailboat(): Sprite {
  const [img, g] = makeCanvas(16, 20);
  vline(g, 8, 1, 13, C.outline);
  for (let y = 2; y < 13; y++) {
    const w = Math.round((y - 1) * 0.55);
    hline(g, 9, y, w, C.white);
    px(g, 9 + w, y, C.outline);
  }
  for (let y = 5; y < 13; y++) {
    const w = Math.round((y - 4) * 0.45);
    hline(g, 8 - w, y, w, C.cream);
    px(g, 7 - w, y, C.outline);
  }
  rect(g, 2, 14, 13, 3, C.outline);
  hline(g, 3, 14, 11, C.coral);
  hline(g, 4, 15, 9, C.coralDark);
  return { img, ax: 8, ay: 16 };
}

export function gull(frame: number): HTMLCanvasElement {
  const [img, g] = makeCanvas(9, 5);
  if (frame === 0) {
    px(g, 0, 1, C.outline); px(g, 1, 0, C.white); px(g, 2, 0, C.white); px(g, 3, 1, C.white);
    px(g, 4, 2, C.white); px(g, 5, 1, C.white); px(g, 6, 0, C.white); px(g, 7, 0, C.white); px(g, 8, 1, C.outline);
    px(g, 4, 3, C.outline);
  } else {
    px(g, 0, 3, C.outline); px(g, 1, 3, C.white); px(g, 2, 2, C.white); px(g, 3, 2, C.white);
    px(g, 4, 2, C.white); px(g, 5, 2, C.white); px(g, 6, 2, C.white); px(g, 7, 3, C.white); px(g, 8, 3, C.outline);
    px(g, 4, 3, C.outline);
  }
  return img;
}

export function crab(frame: number): HTMLCanvasElement {
  const [img, g] = makeCanvas(7, 4);
  rect(g, 1, 1, 5, 2, C.red);
  px(g, 2, 0, C.outline); px(g, 4, 0, C.outline);
  px(g, 0, frame ? 0 : 1, C.redDark); px(g, 6, frame ? 1 : 0, C.redDark);
  px(g, 1, 3, C.redDark); px(g, 5, 3, C.redDark);
  px(g, frame ? 2 : 3, 3, C.redDark);
  return img;
}

export function heart(): HTMLCanvasElement {
  const [img, g] = makeCanvas(7, 6);
  const rows = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
  rows.forEach((row, y) => [...row].forEach((ch, x) => ch === '#' && px(g, x, y, C.pink)));
  px(g, 1, 1, C.pinkLight);
  px(g, 2, 1, '#ffffff');
  return img;
}

export function drawFlowerPatch(g: Ctx, x: number, y: number, seed: number) {
  const r = rng(seed);
  const col = C.flowers[Math.floor(r() * C.flowers.length)];
  for (let i = 0; i < 7; i++) {
    const fx = x + Math.floor(r() * 7) - 3;
    const fy = y + Math.floor(r() * 5) - 2;
    px(g, fx, fy + 1, C.grassDeep);
    px(g, fx, fy, r() < 0.8 ? col : C.flowers[Math.floor(r() * C.flowers.length)]);
  }
}
