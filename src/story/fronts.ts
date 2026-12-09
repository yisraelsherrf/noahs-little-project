// The front of every place: you walk up, see it from outside, and step in.
// Positions are straight on the pictures.

import { ROOMS } from './rooms';
import { type Effect, type SceneDef } from './stage';


const r = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });
const WARM = '255, 196, 140';
const DOOR: Record<string, { x: number; y: number; title: string; effects: Effect[] }> = {
  house: {
    x: 0.54, y: 0.555, title: 'The beach house',
    effects: [
      { kind: 'glow', at: { x: 0.925, y: 0.49 }, size: 0.2, flicker: true },
      { kind: 'glow', at: { x: 0.465, y: 0.39 }, size: 0.06, flicker: true },
      { kind: 'glow', at: { x: 0.7, y: 0.41 }, size: 0.06, flicker: true },
      { kind: 'glow', at: { x: 0.465, y: 0.555 }, size: 0.06, flicker: true },
      { kind: 'glow', at: { x: 0.33, y: 0.41 }, size: 0.16, color: WARM },
      { kind: 'glow', at: { x: 0.6, y: 0.42 }, size: 0.16, color: WARM },
      { kind: 'glow', at: { x: 0.33, y: 0.29 }, size: 0.1, color: WARM },
      { kind: 'glints', size: 0.02, points: [{ x: 0.86, y: 0.6 }, { x: 0.9, y: 0.615 }, { x: 0.96, y: 0.605 }] },
      { kind: 'patch', rect: r(0, 0.42, 0.15, 0.2), move: 'sway', slow: 6 },
      { kind: 'patch', rect: r(0, 0.66, 0.3, 0.08), move: 'rustle' },
      { kind: 'patch', rect: r(0.6, 0.82, 0.4, 0.18), move: 'rustle' },
    ],
  },
  cinema: {
    x: 0.43, y: 0.6, title: 'The cinema',
    effects: [
      { kind: 'glow', at: { x: 0.53, y: 0.535 }, size: 0.5, color: WARM, flicker: true },
      { kind: 'glow', at: { x: 0.905, y: 0.5 }, size: 0.2, flicker: true },
      { kind: 'glow', at: { x: 0.235, y: 0.63 }, size: 0.14, color: WARM },
      { kind: 'glow', at: { x: 0.74, y: 0.62 }, size: 0.12, color: WARM },
      { kind: 'patch', rect: r(0.04, 0.02, 0.78, 0.19), move: 'rustle' },
      { kind: 'patch', rect: r(0.56, 0.78, 0.44, 0.22), move: 'rustle' },
      { kind: 'patch', rect: r(0, 0.64, 0.15, 0.1), move: 'rustle' },
    ],
  },
  lighthouse: {
    x: 0.43, y: 0.575, title: 'The lighthouse',
    effects: [
      { kind: 'stars', rect: r(0, 0.01, 1, 0.13), count: 16 },
      { kind: 'glow', at: { x: 0.35, y: 0.175 }, size: 0.36, color: '255, 228, 160', flicker: true },
      { kind: 'glow', at: { x: 0.41, y: 0.357 }, size: 0.08, color: WARM },
      { kind: 'glow', at: { x: 0.335, y: 0.595 }, size: 0.07, flicker: true },
      { kind: 'water', rect: r(0.76, 0.56, 0.24, 0.2) },
      { kind: 'water', rect: r(0, 0.565, 0.2, 0.05) },
      { kind: 'patch', rect: r(0, 0.78, 0.36, 0.22), move: 'rustle' },
      { kind: 'patch', rect: r(0.02, 0.61, 0.3, 0.08), move: 'rustle' },
    ],
  },
  post: {
    x: 0.45, y: 0.6, title: 'The post office',
    effects: [
      { kind: 'glow', at: { x: 0.915, y: 0.475 }, size: 0.2, flicker: true },
      { kind: 'glow', at: { x: 0.39, y: 0.345 }, size: 0.1, color: WARM },
      { kind: 'glow', at: { x: 0.69, y: 0.365 }, size: 0.1, color: WARM },
      { kind: 'glow', at: { x: 0.39, y: 0.46 }, size: 0.1, color: WARM },
      { kind: 'glow', at: { x: 0.68, y: 0.465 }, size: 0.1, color: WARM },
      { kind: 'glow', at: { x: 0.72, y: 0.63 }, size: 0.16, color: WARM },
      { kind: 'glow', at: { x: 0.07, y: 0.61 }, size: 0.1, color: WARM },
      { kind: 'patch', rect: r(0, 0, 0.86, 0.22), move: 'rustle' },
      { kind: 'patch', rect: r(0.56, 0.82, 0.44, 0.18), move: 'rustle' },
      { kind: 'patch', rect: r(0, 0.68, 0.2, 0.1), move: 'rustle' },
    ],
  },
  arcade: {
    x: 0.49, y: 0.585, title: 'The arcade',
    effects: [
      { kind: 'glow', at: { x: 0.52, y: 0.42 }, size: 0.36, color: '255, 150, 210', flicker: true },
      { kind: 'glow', at: { x: 0.915, y: 0.5 }, size: 0.12, flicker: true },
      { kind: 'glow', at: { x: 0.27, y: 0.65 }, size: 0.2, color: '255, 170, 220' },
      { kind: 'glow', at: { x: 0.75, y: 0.63 }, size: 0.2, color: '150, 220, 255' },
      { kind: 'glow', at: { x: 0.5, y: 0.67 }, size: 0.2, color: WARM },
      { kind: 'patch', rect: r(0.4, 0, 0.6, 0.18), move: 'rustle' },
      { kind: 'patch', rect: r(0, 0.86, 0.3, 0.14), move: 'rustle' },
      { kind: 'patch', rect: r(0.58, 0.82, 0.42, 0.18), move: 'rustle' },
    ],
  },
  ferry: {
    x: 0.47, y: 0.5, title: 'The seaplane dock',
    effects: [
      { kind: 'birds', rect: r(0, 0.08, 1, 0.1) },
      { kind: 'glow', at: { x: 0.88, y: 0.495 }, size: 0.18, color: '255, 214, 150' },
      { kind: 'glow', at: { x: 0.47, y: 0.58 }, size: 0.16, color: WARM },
      { kind: 'glow', at: { x: 0.555, y: 0.64 }, size: 0.06, flicker: true },
      { kind: 'glow', at: { x: 0.31, y: 0.73 }, size: 0.07, flicker: true },
      { kind: 'water', rect: r(0.8, 0.67, 0.2, 0.12) },
      { kind: 'patch', rect: r(0.63, 0.555, 0.35, 0.1), move: 'bob' },
      { kind: 'patch', rect: r(0.32, 0.27, 0.17, 0.06), move: 'sway', slow: 3.5 },
      { kind: 'patch', rect: r(0, 0.78, 0.36, 0.22), move: 'rustle' },
      { kind: 'patch', rect: r(0.62, 0.76, 0.38, 0.24), move: 'rustle' },
    ],
  },
};

export const FRONTS: Record<string, SceneDef> = Object.fromEntries(
  Object.entries(ROOMS).map(([key, room]) => {
    const d = DOOR[key];
    const def: SceneDef = {
      id: `${key}-front`,
      title: d.title,
      icon: room.icon,
      open: true,
      aspect: 1440 / 2560,
      day: `/art/front-${key}.webp`,
      focus: { x: d.x, y: d.y + 0.04 },
      spots: [{ id: 'enter', label: 'Go inside', icon: '🚪', at: { x: d.x, y: d.y }, hit: { x: d.x, y: d.y + 0.06, r: 0.13 } }],
      effects: d.effects,
    };
    return [key, def];
  }),
);
