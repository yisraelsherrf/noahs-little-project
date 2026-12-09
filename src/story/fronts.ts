// The front of every place: you walk up, see it from outside, and step in.
// Positions are straight on the pictures.

import { ROOMS } from './rooms';
import { TALL, type Effect, type SceneDef } from './stage';


const r = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });
const WARM = '255, 196, 140';
const DOOR: Record<string, { x: number; y: number; title: string; effects: Effect[] }> = {
  house: {
    x: 0.5, y: 0.42, title: 'The beach house',
    effects: [
      { kind: 'glow', at: { x: 0.52, y: 0.43 }, size: 0.16, color: WARM },
      { kind: 'glow', at: { x: 0.13, y: 0.15 }, size: 0.16, color: WARM },
      { kind: 'glow', at: { x: 0.67, y: 0.42 }, size: 0.06, flicker: true },
      { kind: 'patch', rect: r(0, 0.42, 0.24, 0.2), move: 'sway', slow: 6 },
      { kind: 'patch', rect: r(0.08, 0.66, 0.2, 0.1), move: 'sway', slow: 5 },
      { kind: 'patch', rect: r(0.82, 0.6, 0.18, 0.14), move: 'sway', slow: 4.5 },
    ],
  },
  cinema: {
    x: 0.5, y: 0.55, title: 'The cinema',
    effects: [
      { kind: 'stars', rect: r(0, 0.01, 1, 0.2), count: 28 },
      { kind: 'glow', at: { x: 0.5, y: 0.43 }, size: 0.5, color: WARM, flicker: true },
      { kind: 'glow', at: { x: 0.5, y: 0.62 }, size: 0.3, color: WARM },
      { kind: 'glow', at: { x: 0.13, y: 0.6 }, size: 0.08, color: '210, 220, 255' },
      { kind: 'glow', at: { x: 0.88, y: 0.6 }, size: 0.08, color: '210, 220, 255' },
    ],
  },
  lighthouse: {
    x: 0.42, y: 0.5, title: 'The lighthouse',
    effects: [
      { kind: 'stars', rect: r(0, 0.01, 0.3, 0.3), count: 16 },
      { kind: 'stars', rect: r(0.72, 0.01, 0.28, 0.3), count: 16 },
      { kind: 'glow', at: { x: 0.5, y: 0.015 }, size: 0.5, color: '255, 228, 160', flicker: true },
      { kind: 'glow', at: { x: 0.43, y: 0.415 }, size: 0.1, color: WARM },
      { kind: 'glow', at: { x: 0.545, y: 0.535 }, size: 0.06, flicker: true },
      { kind: 'water', rect: r(0.76, 0.47, 0.24, 0.13) },
      { kind: 'water', rect: r(0, 0.52, 0.22, 0.1) },
      { kind: 'patch', rect: r(0.55, 0.86, 0.45, 0.1), move: 'sway', slow: 5 },
    ],
  },
  post: {
    x: 0.5, y: 0.48, title: 'The post office',
    effects: [
      { kind: 'birds', rect: r(0, 0.06, 1, 0.1) },
      { kind: 'glow', at: { x: 0.86, y: 0.56 }, size: 0.3, color: WARM },
      { kind: 'glow', at: { x: 0.5, y: 0.55 }, size: 0.2, color: WARM },
      { kind: 'patch', rect: r(0, 0.28, 0.2, 0.09), move: 'sway', slow: 6 },
      { kind: 'patch', rect: r(0.72, 0.13, 0.28, 0.2), move: 'sway', slow: 7 },
      { kind: 'patch', rect: r(0.12, 0.68, 0.24, 0.16), move: 'sway', slow: 5 },
    ],
  },
  arcade: {
    x: 0.5, y: 0.5, title: 'The arcade',
    effects: [
      { kind: 'stars', rect: r(0, 0.01, 1, 0.2), count: 28 },
      { kind: 'glow', at: { x: 0.5, y: 0.34 }, size: 0.34, color: '255, 150, 210', flicker: true },
      { kind: 'glow', at: { x: 0.5, y: 0.62 }, size: 0.4, color: WARM },
      { kind: 'glow', at: { x: 0.84, y: 0.6 }, size: 0.2, color: '255, 170, 220' },
      { kind: 'glow', at: { x: 0.17, y: 0.6 }, size: 0.2, color: '150, 220, 255' },
    ],
  },
  ferry: {
    x: 0.5, y: 0.47, title: 'The seaplane dock',
    effects: [
      { kind: 'birds', rect: r(0, 0.26, 1, 0.1) },
      { kind: 'water', rect: r(0, 0.52, 0.26, 0.12) },
      { kind: 'water', rect: r(0.82, 0.56, 0.18, 0.14) },
      { kind: 'water', rect: r(0, 0.68, 0.14, 0.2) },
      { kind: 'patch', rect: r(0.72, 0.48, 0.28, 0.08), move: 'bob' },
      { kind: 'patch', rect: r(0.72, 0.27, 0.2, 0.07), move: 'sway', slow: 3.5 },
      { kind: 'glow', at: { x: 0.5, y: 0.52 }, size: 0.16, color: WARM },
      { kind: 'glow', at: { x: 0.585, y: 0.565 }, size: 0.05, flicker: true },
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
      aspect: TALL.aspect,
      day: `/art/front-${key}.webp`,
      focus: { x: d.x, y: d.y + 0.04 },
      spots: [{ id: 'enter', label: 'Go inside', icon: '🚪', at: { x: d.x, y: d.y }, hit: { x: d.x, y: d.y + 0.06, r: 0.13 } }],
      effects: d.effects,
    };
    return [key, def];
  }),
);
