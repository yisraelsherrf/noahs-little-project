// The rooms were repainted (lighter, more modern). Everything you can tap
// and everything that glows or twinkles in them is placed here, straight on
// the new pictures, and replaces the positions written for the old ones.

import type { Effect, SceneDef } from './stage';

type Fit = { spots: Record<string, [number, number]>; effects: Effect[] };
const WARM = '255, 196, 140';

const FIT: Record<string, Fit> = {
  'house-inside': {
    spots: { 'house:jar': [0.11, 0.545], 'house:tray': [0.47, 0.6], 'bottle:open': [0.225, 0.45], 'pup:living': [0.82, 0.672] },
    effects: [
      { kind: 'bulbs', size: 0.024, points: [{ x: 0.996, y: 0.161 }, { x: 0.925, y: 0.173 }, { x: 0.635, y: 0.174 }, { x: 0.7, y: 0.18 }, { x: 0.846, y: 0.181 }, { x: 0.548, y: 0.182 }, { x: 0.484, y: 0.198 }, { x: 0.421, y: 0.212 }, { x: 0.187, y: 0.215 }, { x: 0.356, y: 0.219 }, { x: 0.241, y: 0.22 }, { x: 0.296, y: 0.222 }, { x: 0.968, y: 0.227 }, { x: 0.478, y: 0.257 }] },
      { kind: 'glow', at: { x: 0.63, y: 0.633 }, size: 0.05, flicker: true },
      { kind: 'glow', at: { x: 0.8, y: 0.428 }, size: 0.13, color: WARM },
      { kind: 'glow', at: { x: 0.55, y: 0.42 }, size: 0.3, color: WARM },
      { kind: 'glints', size: 0.016, points: [{ x: 0.46, y: 0.462 }, { x: 0.52, y: 0.458 }, { x: 0.58, y: 0.466 }, { x: 0.64, y: 0.46 }, { x: 0.5, y: 0.47 }] },
    ],
  },
  'house-kitchen': {
    spots: { 'kitchen:book': [0.63, 0.572], 'kitchen:made': [0.09, 0.39], 'kitchen:pot': [0.88, 0.45], 'pup:kitchen': [0.14, 0.672] },
    effects: [
      { kind: 'bulbs', size: 0.024, points: [{ x: 0.283, y: 0.241 }, { x: 0.298, y: 0.249 }, { x: 0.052, y: 0.301 }, { x: 0.602, y: 0.32 }, { x: 0.647, y: 0.323 }, { x: 0.253, y: 0.325 }, { x: 0.26, y: 0.326 }, { x: 0.202, y: 0.327 }, { x: 0.568, y: 0.329 }, { x: 0.731, y: 0.329 }, { x: 0.871, y: 0.331 }, { x: 0.49, y: 0.33 }, { x: 0.265, y: 0.334 }, { x: 0.526, y: 0.335 }, { x: 0.482, y: 0.336 }, { x: 0.562, y: 0.335 }, { x: 0.938, y: 0.338 }, { x: 0.458, y: 0.342 }, { x: 0.938, y: 0.347 }, { x: 0.929, y: 0.349 }, { x: 0.073, y: 0.356 }, { x: 0.918, y: 0.356 }, { x: 0.17, y: 0.357 }] },
      { kind: 'steam', at: { x: 0.925, y: 0.475 }, size: 0.03 },
      { kind: 'glow', at: { x: 0.68, y: 0.42 }, size: 0.26, color: WARM },
      { kind: 'glow', at: { x: 0.285, y: 0.245 }, size: 0.12, flicker: true },
    ],
  },
  'house-upstairs': {
    spots: { 'wall:photos': [0.18, 0.39], 'pup:bed': [0.53, 0.572], 'arcade:shelf': [0.92, 0.5] },
    effects: [
      { kind: 'bulbs', size: 0.024, points: [{ x: 0.451, y: 0.29 }, { x: 0.622, y: 0.331 }, { x: 0.846, y: 0.33 }, { x: 0.512, y: 0.334 }, { x: 0.588, y: 0.337 }, { x: 0.492, y: 0.34 }, { x: 0.736, y: 0.34 }, { x: 0.746, y: 0.341 }, { x: 0.579, y: 0.348 }, { x: 0.789, y: 0.35 }, { x: 0.476, y: 0.353 }, { x: 0.812, y: 0.357 }, { x: 0.826, y: 0.363 }, { x: 0.018, y: 0.364 }, { x: 0.525, y: 0.366 }, { x: 0.066, y: 0.371 }, { x: 0.421, y: 0.379 }, { x: 0.322, y: 0.382 }, { x: 0.221, y: 0.384 }, { x: 0.348, y: 0.386 }, { x: 0.868, y: 0.389 }, { x: 0.257, y: 0.391 }, { x: 0.106, y: 0.4 }, { x: 0.88, y: 0.403 }, { x: 0.248, y: 0.406 }, { x: 0.26, y: 0.411 }, { x: 0.204, y: 0.413 }, { x: 0.111, y: 0.418 }, { x: 0.11, y: 0.428 }, { x: 0.271, y: 0.434 }, { x: 0.33, y: 0.437 }, { x: 0.271, y: 0.445 }, { x: 0.257, y: 0.452 }, { x: 0.219, y: 0.453 }, { x: 0.239, y: 0.456 }, { x: 0.152, y: 0.456 }, { x: 0.145, y: 0.459 }, { x: 0.045, y: 0.46 }, { x: 0.105, y: 0.462 }] },
      { kind: 'glow', at: { x: 0.01, y: 0.645 }, size: 0.14, flicker: true },
      { kind: 'glow', at: { x: 0.585, y: 0.69 }, size: 0.04, flicker: true },
      { kind: 'glow', at: { x: 0.68, y: 0.43 }, size: 0.26, color: WARM },
    ],
  },
  'cinema-inside': {
    spots: { 'cinema:list': [0.5, 0.345], 'cinema:popcorn': [0.16, 0.485], 'cinema:projector': [0.9, 0.5] },
    effects: [
      { kind: 'bulbs', size: 0.024, points: [{ x: 0.707, y: 0.178 }, { x: 0.496, y: 0.189 }, { x: 0.407, y: 0.195 }, { x: 0.972, y: 0.21 }, { x: 0.173, y: 0.216 }, { x: 0.865, y: 0.251 }, { x: 0.321, y: 0.254 }, { x: 0.614, y: 0.26 }, { x: 0.623, y: 0.259 }, { x: 0.56, y: 0.26 }, { x: 0.425, y: 0.275 }, { x: 0.447, y: 0.281 }, { x: 0.718, y: 0.281 }] },
      { kind: 'glow', at: { x: 0.04, y: 0.345 }, size: 0.08, flicker: true },
      { kind: 'glow', at: { x: 0.195, y: 0.365 }, size: 0.06, flicker: true },
      { kind: 'glow', at: { x: 0.955, y: 0.365 }, size: 0.06, flicker: true },
      { kind: 'glow', at: { x: 0.235, y: 0.52 }, size: 0.1, flicker: true },
      { kind: 'glow', at: { x: 0.48, y: 0.385 }, size: 0.16, color: '210, 220, 255' },
      { kind: 'glints', size: 0.016, points: [{ x: 0.62, y: 0.365 }, { x: 0.645, y: 0.41 }, { x: 0.44, y: 0.36 }, { x: 0.71, y: 0.385 }, { x: 0.58, y: 0.425 }] },
    ],
  },
  'lighthouse-inside': {
    spots: { 'lighthouse:sky': [0.73, 0.43], 'lighthouse:list': [0.14, 0.565], 'lighthouse:lamp': [0.43, 0.335] },
    effects: [
      { kind: 'bulbs', size: 0.024, points: [{ x: 0.982, y: 0.243 }, { x: 0.882, y: 0.266 }, { x: 0.03, y: 0.28 }, { x: 0.834, y: 0.284 }, { x: 0.141, y: 0.284 }, { x: 0.221, y: 0.291 }, { x: 0.596, y: 0.304 }, { x: 0.276, y: 0.305 }, { x: 0.53, y: 0.308 }, { x: 0.337, y: 0.309 }] },
      { kind: 'glow', at: { x: 0.43, y: 0.455 }, size: 0.3, flicker: true, color: '255, 228, 160' },
      { kind: 'glow', at: { x: 0.205, y: 0.545 }, size: 0.06, flicker: true },
      { kind: 'glow', at: { x: 0.56, y: 0.71 }, size: 0.07, flicker: true },
      { kind: 'glow', at: { x: 0.705, y: 0.675 }, size: 0.035, flicker: true },
      { kind: 'steam', at: { x: 0.655, y: 0.645 }, size: 0.03 },
      { kind: 'glints', size: 0.016, points: [{ x: 0.03, y: 0.5 }, { x: 0.07, y: 0.51 }, { x: 0.82, y: 0.5 }, { x: 0.9, y: 0.515 }, { x: 0.27, y: 0.51 }, { x: 0.62, y: 0.505 }, { x: 0.95, y: 0.5 }] },
    ],
  },
};

/** put a repainted room's spots and lights where they are on the new picture */
export function refit(def: SceneDef): SceneDef {
  const f = FIT[def.id];
  if (!f) return def;
  return {
    ...def,
    effects: f.effects,
    spots: def.spots.map((s) => {
      const at = f.spots[s.id];
      return at ? { ...s, at: { x: at[0], y: at[1] }, hit: { x: at[0], y: at[1] + 0.05, r: s.hit?.r ?? 0.09 } } : s;
    }),
  };
}
