// The other three sides of the town, for turning around it.
// Going right from the front: from the sea, from the hill, from behind the café.
// Each side is its own painting with its own name tags, living touches and paths.

import { tall, type Effect, type Pt, type SceneDef } from './stage';
import { TOWN } from './town';

const lamps = (pts: Pt[], size = 0.1): Effect[] =>
  pts.map((at) => ({ kind: 'glow', at, size, night: true, flicker: true }));
const windows = (pts: Pt[], size = 0.085): Effect[] =>
  pts.map((at) => ({ kind: 'glow', at, size, night: true, color: '255, 196, 120' }));
const lighthouse = (at: Pt, size = 0.12): Effect => ({ kind: 'glow', at, size, night: true, flicker: true, color: '255, 236, 190' });
const arcade = (at: Pt, size = 0.2): Effect => ({ kind: 'pulse', at, size, night: true, colors: ['255, 120, 200', '120, 190, 255', '170, 255, 200'] });
const marquee = (at: Pt, size = 0.2): Effect => ({ kind: 'pulse', at, size, night: true, colors: ['255, 205, 130', '255, 170, 120'] });
const sea = (x0: number, x1: number, y0: number, y1: number, n: number): Effect => {
  // glints scattered evenly (but not in a grid) over a patch of water
  const points: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i * 0.618034) % 1;
    const b = (i * 0.414214 + 0.37) % 1;
    points.push({ x: +(x0 + (x1 - x0) * a).toFixed(3), y: +(y0 + (y1 - y0) * b).toFixed(3) });
  }
  return { kind: 'glints', points };
};
const fountain = (x: number, y: number): Effect => ({
  kind: 'glints',
  size: 0.012,
  points: [{ x: x - 0.012, y: y - 0.01 }, { x: x + 0.01, y }, { x: x - 0.025, y: y + 0.012 }, { x: x + 0.022, y: y + 0.018 }],
});

// points below are written for the original pictures; tall() moves them onto the taller ones
const base = { title: 'Our little town', icon: '🌅', aspect: 1360 / 2048 };

export const TOWN_SEA: SceneDef = tall({
  ...base,
  id: 'town-sea',
  day: '/art/town-sea-day.webp',
  night: '/art/town-sea-evening.webp',
  focus: { x: 0.42, y: 0.5 },
  spots: [
    { id: 'house', label: 'Beach house', icon: '🏡', at: { x: 0.12, y: 0.235 }, hit: { x: 0.13, y: 0.33, r: 0.13 } },
    { id: 'cafe', label: 'Café', icon: '☕', at: { x: 0.44, y: 0.17 }, hit: { x: 0.44, y: 0.28, r: 0.15 } },
    { id: 'cinema', label: 'Cinema', icon: '🎬', at: { x: 0.8, y: 0.115 }, hit: { x: 0.8, y: 0.22, r: 0.13 } },
    { id: 'post', label: 'Post office', icon: '📮', at: { x: 0.69, y: 0.3 }, hit: { x: 0.68, y: 0.38, r: 0.09 } },
    { id: 'fountain', label: 'Wishing fountain', icon: '⛲', at: { x: 0.395, y: 0.405 }, hit: { x: 0.395, y: 0.46, r: 0.08 } },
    { id: 'arcade', label: 'Arcade', icon: '🕹️', at: { x: 0.6, y: 0.505 }, hit: { x: 0.6, y: 0.575, r: 0.12 } },
    { id: 'lighthouse', label: 'Lighthouse', icon: '✨', at: { x: 0.865, y: 0.42 }, hit: { x: 0.865, y: 0.55, r: 0.08 } },
    { id: 'ferry', label: 'Seaplane', icon: '🛩️', at: { x: 0.12, y: 0.62 }, hit: { x: 0.12, y: 0.69, r: 0.1 } },
  ],
  effects: [
    ...lamps([
      { x: 0.285, y: 0.165 }, { x: 0.183, y: 0.205 }, { x: 0.59, y: 0.12 }, { x: 0.608, y: 0.225 }, { x: 0.87, y: 0.31 },
      { x: 0.53, y: 0.395 }, { x: 0.305, y: 0.405 }, { x: 0.045, y: 0.46 }, { x: 0.175, y: 0.48 }, { x: 0.4, y: 0.535 },
      { x: 0.325, y: 0.565 }, { x: 0.545, y: 0.645 }, { x: 0.77, y: 0.6 },
    ]),
    lighthouse({ x: 0.865, y: 0.458 }),
    marquee({ x: 0.78, y: 0.225 }),
    arcade({ x: 0.6, y: 0.6 }),
    ...windows([
      { x: 0.36, y: 0.22 }, { x: 0.45, y: 0.235 }, { x: 0.36, y: 0.275 }, { x: 0.45, y: 0.28 }, { x: 0.155, y: 0.29 },
      { x: 0.12, y: 0.37 }, { x: 0.62, y: 0.355 }, { x: 0.73, y: 0.38 }, { x: 0.785, y: 0.19 }, { x: 0.27, y: 0.095 },
      { x: 0.41, y: 0.12 }, { x: 0.4, y: 0.34 },
    ]),
    { kind: 'smoke', at: { x: 0.383, y: 0.15 }, size: 0.045 },
    { kind: 'smoke', at: { x: 0.517, y: 0.155 }, size: 0.04 },
    { kind: 'smoke', at: { x: 0.097, y: 0.215 }, size: 0.04 },
    { kind: 'smoke', at: { x: 0.705, y: 0.295 }, size: 0.035 },
    sea(0.02, 0.98, 0.76, 0.98, 18),
    fountain(0.395, 0.445),
  ],
  walk: {
    start: 'a1',
    size: [0.03, 0.098],
    nodes: {
      fountain: { x: 0.33, y: 0.49 },
      p1: { x: 0.46, y: 0.505 },
      pl: { x: 0.22, y: 0.49 },
      house: { x: 0.22, y: 0.45 },
      cafe: { x: 0.42, y: 0.405 },
      c1: { x: 0.545, y: 0.43 },
      post: { x: 0.6, y: 0.46 },
      // the cinema's door is hidden behind the post office from here; stop at the lane that leads to it
      cinema: { x: 0.555, y: 0.405 },
      b1: { x: 0.1, y: 0.525 },
      ferry: { x: 0.235, y: 0.61 },
      a1: { x: 0.38, y: 0.565 },
      arcade: { x: 0.47, y: 0.625 },
      w1: { x: 0.36, y: 0.645 },
      w2: { x: 0.56, y: 0.695 },
      lighthouse: { x: 0.76, y: 0.665 },
    },
    edges: [
      'pl-house', 'pl-fountain', 'fountain-p1', 'fountain-cafe', 'p1-cafe', 'p1-c1', 'cafe-c1', 'c1-post', 'c1-cinema', 'pl-b1', 'b1-ferry', 'fountain-a1', 'p1-a1', 'a1-arcade', 'a1-ferry', 'ferry-w1', 'a1-w1', 'w1-w2',
      'arcade-w2', 'w2-lighthouse',
    ],
  },
});

export const TOWN_HILL: SceneDef = tall({
  ...base,
  id: 'town-hill',
  day: '/art/town-hill-day.webp',
  night: '/art/town-hill-evening.webp',
  focus: { x: 0.55, y: 0.45 },
  spots: [
    { id: 'ferry', label: 'Seaplane', icon: '🛩️', at: { x: 0.24, y: 0.2 }, hit: { x: 0.24, y: 0.245, r: 0.1 } },
    { id: 'house', label: 'Beach house', icon: '🏡', at: { x: 0.83, y: 0.15 }, hit: { x: 0.86, y: 0.22, r: 0.12 } },
    { id: 'fountain', label: 'Wishing fountain', icon: '⛲', at: { x: 0.57, y: 0.355 }, hit: { x: 0.57, y: 0.405, r: 0.08 } },
    { id: 'cafe', label: 'Café', icon: '☕', at: { x: 0.86, y: 0.33 }, hit: { x: 0.85, y: 0.42, r: 0.14 } },
    { id: 'arcade', label: 'Arcade', icon: '🕹️', at: { x: 0.18, y: 0.385 }, hit: { x: 0.18, y: 0.45, r: 0.12 } },
    { id: 'post', label: 'Post office', icon: '📮', at: { x: 0.4, y: 0.41 }, hit: { x: 0.41, y: 0.48, r: 0.08 } },
    { id: 'lighthouse', label: 'Lighthouse', icon: '✨', at: { x: 0.09, y: 0.505 }, hit: { x: 0.1, y: 0.66, r: 0.09 } },
    { id: 'cinema', label: 'Cinema', icon: '🎬', at: { x: 0.68, y: 0.565 }, hit: { x: 0.68, y: 0.69, r: 0.15 } },
  ],
  effects: [
    ...lamps([
      { x: 0.47, y: 0.205 }, { x: 0.655, y: 0.19 }, { x: 0.575, y: 0.23 }, { x: 0.6, y: 0.265 }, { x: 0.43, y: 0.32 },
      { x: 0.66, y: 0.315 }, { x: 0.488, y: 0.365 }, { x: 0.62, y: 0.455 }, { x: 0.52, y: 0.51 }, { x: 0.47, y: 0.525 },
      { x: 0.355, y: 0.775 }, { x: 0.435, y: 0.85 },
    ]),
    lighthouse({ x: 0.09, y: 0.56 }, 0.2),
    arcade({ x: 0.17, y: 0.465 }),
    {
      kind: 'bulbs',
      points: [
        { x: 0.49, y: 0.64 }, { x: 0.53, y: 0.61 }, { x: 0.58, y: 0.587 }, { x: 0.63, y: 0.578 }, { x: 0.68, y: 0.585 },
        { x: 0.72, y: 0.595 }, { x: 0.76, y: 0.605 },
      ],
    },
    ...windows([
      { x: 0.825, y: 0.18 }, { x: 0.935, y: 0.205 }, { x: 0.86, y: 0.235 }, { x: 0.84, y: 0.385 }, { x: 0.97, y: 0.4 },
      { x: 0.74, y: 0.42 }, { x: 0.83, y: 0.44 }, { x: 0.955, y: 0.46 }, { x: 0.43, y: 0.475 }, { x: 0.74, y: 0.79 },
      { x: 0.82, y: 0.76 }, { x: 0.91, y: 0.765 }, { x: 0.13, y: 0.66 }, { x: 0.135, y: 0.73 }, { x: 0.15, y: 0.8 },
      { x: 0.24, y: 0.23 },
    ]),
    { kind: 'smoke', at: { x: 0.915, y: 0.32 }, size: 0.045 },
    { kind: 'smoke', at: { x: 0.948, y: 0.285 }, size: 0.04 },
    { kind: 'smoke', at: { x: 0.9, y: 0.14 }, size: 0.035 },
    { kind: 'smoke', at: { x: 0.335, y: 0.405 }, size: 0.035 },
    sea(0.0, 0.4, 0.15, 0.36, 14),
    fountain(0.57, 0.395),
  ],
  walk: {
    start: 'start',
    size: [0.03, 0.1],
    nodes: {
      fountain: { x: 0.5, y: 0.425 },
      p1: { x: 0.63, y: 0.37 },
      house: { x: 0.745, y: 0.305 },
      p2: { x: 0.47, y: 0.36 },
      d1: { x: 0.57, y: 0.305 },
      d2: { x: 0.45, y: 0.265 },
      ferry: { x: 0.33, y: 0.255 },
      w1: { x: 0.33, y: 0.385 },
      arcade: { x: 0.255, y: 0.39 },
      p3: { x: 0.58, y: 0.475 },
      cafe: { x: 0.68, y: 0.51 },
      post: { x: 0.455, y: 0.545 },
      cinema: { x: 0.56, y: 0.575 },
      l1: { x: 0.36, y: 0.61 },
      l2: { x: 0.35, y: 0.76 },
      lighthouse: { x: 0.25, y: 0.8 },
      s1: { x: 0.31, y: 0.88 },
      start: { x: 0.37, y: 0.95 },
    },
    edges: [
      'fountain-p1', 'p1-house', 'fountain-p2', 'p2-d1', 'p1-d1', 'd1-d2', 'd2-ferry', 'p2-w1', 'w1-arcade',
      'fountain-p3', 'p3-cafe', 'p3-post', 'p3-cinema', 'post-cinema', 'post-l1', 'cinema-l1', 'l1-l2',
      'l2-lighthouse', 'l2-s1', 's1-start',
    ],
  },
});

export const TOWN_CAFE: SceneDef = tall({
  ...base,
  id: 'town-cafe',
  day: '/art/town-cafe-day.webp',
  night: '/art/town-cafe-evening.webp',
  focus: { x: 0.48, y: 0.55 },
  spots: [
    { id: 'lighthouse', label: 'Lighthouse', icon: '✨', at: { x: 0.33, y: 0.093 }, hit: { x: 0.33, y: 0.14, r: 0.06 } },
    { id: 'cinema', label: 'Cinema', icon: '🎬', at: { x: 0.17, y: 0.215 }, hit: { x: 0.16, y: 0.32, r: 0.14 } },
    { id: 'post', label: 'Post office', icon: '📮', at: { x: 0.41, y: 0.262 }, hit: { x: 0.42, y: 0.35, r: 0.1 } },
    { id: 'arcade', label: 'Arcade', icon: '🕹️', at: { x: 0.64, y: 0.26 }, hit: { x: 0.64, y: 0.34, r: 0.11 } },
    { id: 'ferry', label: 'Seaplane', icon: '🛩️', at: { x: 0.925, y: 0.29 }, hit: { x: 0.93, y: 0.355, r: 0.09 } },
    { id: 'fountain', label: 'Wishing fountain', icon: '⛲', at: { x: 0.515, y: 0.415 }, hit: { x: 0.515, y: 0.465, r: 0.08 } },
    { id: 'cafe', label: 'Café', icon: '☕', at: { x: 0.25, y: 0.53 }, hit: { x: 0.3, y: 0.65, r: 0.2 } },
    { id: 'house', label: 'Beach house', icon: '🏡', at: { x: 0.86, y: 0.615 }, hit: { x: 0.86, y: 0.78, r: 0.14 } },
  ],
  effects: [
    ...lamps([
      { x: 0.29, y: 0.176 }, { x: 0.238, y: 0.205 }, { x: 0.283, y: 0.233 }, { x: 0.315, y: 0.262 }, { x: 0.76, y: 0.285 },
      { x: 0.79, y: 0.3 }, { x: 0.375, y: 0.375 }, { x: 0.33, y: 0.425 }, { x: 0.64, y: 0.42 }, { x: 0.7, y: 0.385 },
      { x: 0.73, y: 0.455 }, { x: 0.82, y: 0.47 }, { x: 0.535, y: 0.515 }, { x: 0.08, y: 0.81 }, { x: 0.235, y: 0.875 },
      { x: 0.39, y: 0.825 }, { x: 0.835, y: 0.855 },
    ]),
    lighthouse({ x: 0.33, y: 0.115 }, 0.09),
    arcade({ x: 0.64, y: 0.355 }),
    {
      kind: 'bulbs',
      points: [
        { x: 0.12, y: 0.318 }, { x: 0.16, y: 0.315 }, { x: 0.2, y: 0.312 }, { x: 0.24, y: 0.31 }, { x: 0.275, y: 0.312 },
        { x: 0.12, y: 0.362 }, { x: 0.16, y: 0.358 }, { x: 0.2, y: 0.353 }, { x: 0.24, y: 0.348 },
        { x: 0.13, y: 0.255 }, { x: 0.18, y: 0.235 }, { x: 0.23, y: 0.242 },
      ],
    },
    ...windows([
      { x: 0.15, y: 0.295 }, { x: 0.19, y: 0.28 }, { x: 0.22, y: 0.29 }, { x: 0.415, y: 0.32 }, { x: 0.31, y: 0.335 },
      { x: 0.42, y: 0.38 }, { x: 0.14, y: 0.6 }, { x: 0.28, y: 0.635 }, { x: 0.11, y: 0.685 }, { x: 0.29, y: 0.735 },
      { x: 0.49, y: 0.7 }, { x: 0.47, y: 0.82 }, { x: 0.85, y: 0.72 }, { x: 0.785, y: 0.835 }, { x: 0.88, y: 0.9 },
      { x: 0.08, y: 0.16 }, { x: 0.16, y: 0.16 }, { x: 0.93, y: 0.355 },
    ]),
    { kind: 'smoke', at: { x: 0.38, y: 0.52 }, size: 0.05 },
    { kind: 'smoke', at: { x: 0.13, y: 0.505 }, size: 0.045 },
    { kind: 'smoke', at: { x: 0.338, y: 0.26 }, size: 0.035 },
    { kind: 'smoke', at: { x: 0.465, y: 0.265 }, size: 0.035 },
    { kind: 'smoke', at: { x: 0.585, y: 0.255 }, size: 0.035 },
    sea(0.55, 0.99, 0.2, 0.44, 16),
    fountain(0.515, 0.455),
  ],
  walk: {
    start: 'start',
    size: [0.028, 0.09],
    nodes: {
      start: { x: 0.24, y: 0.94 },
      f1: { x: 0.36, y: 0.875 },
      cafe: { x: 0.6, y: 0.86 },
      f3: { x: 0.66, y: 0.79 },
      house: { x: 0.69, y: 0.875 },
      m1: { x: 0.62, y: 0.61 },
      p1: { x: 0.57, y: 0.51 },
      fountain: { x: 0.44, y: 0.48 },
      p2: { x: 0.33, y: 0.45 },
      cinema: { x: 0.22, y: 0.425 },
      post: { x: 0.42, y: 0.41 },
      l1: { x: 0.29, y: 0.37 },
      lighthouse: { x: 0.28, y: 0.25 },
      p3: { x: 0.64, y: 0.45 },
      arcade: { x: 0.645, y: 0.41 },
      w1: { x: 0.73, y: 0.43 },
      w2: { x: 0.79, y: 0.385 },
      ferry: { x: 0.855, y: 0.39 },
    },
    edges: [
      'start-f1', 'f1-cafe', 'cafe-f3', 'f3-house', 'cafe-house', 'f3-m1', 'm1-p1', 'p1-fountain', 'p1-p3',
      'fountain-p2', 'fountain-post', 'p2-cinema', 'p2-post', 'p2-l1', 'l1-lighthouse', 'p3-arcade', 'p3-w1',
      'w1-w2', 'w2-ferry', 'fountain-p3',
    ],
  },
});

/** the four sides in order, turning right */
export const TOWN_SIDES = [TOWN, TOWN_SEA, TOWN_HILL, TOWN_CAFE];
