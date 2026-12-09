// The moving parts of every scene: water, stars, birds, the dog breathing, the
// weather through the windows. Positions are on the pictures as they are now.

import type { Effect, Weather } from './stage';

const r = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });

export const LIFE: Record<string, Effect[]> = {
  town: [
    { kind: 'patch', rect: r(0, 0, 0.75, 0.2), move: 'rustle', slow: 7 },
    { kind: 'patch', rect: r(0, 0.72, 0.2, 0.26), move: 'rustle', slow: 5.5 },
    { kind: 'patch', rect: r(0.58, 0.87, 0.22, 0.1), move: 'rustle', slow: 6 },
    { kind: 'water', rect: r(0.66, 0.535, 0.34, 0.075) },
    { kind: 'water', rect: r(0.8, 0.69, 0.2, 0.1) },
    { kind: 'water', rect: r(0.86, 0.268, 0.14, 0.035) },
    { kind: 'patch', rect: r(0.72, 0.6, 0.28, 0.08), move: 'bob' },
    { kind: 'stars', rect: r(0.42, 0.01, 0.58, 0.15), count: 26, night: true },
    { kind: 'birds', rect: r(0, 0.05, 1, 0.16) },
    { kind: 'beam', at: { x: 0.741, y: 0.212 }, size: 0.9 },
  ],
  'town-sea': [
    { kind: 'patch', rect: r(0, 0.17, 0.25, 0.14), move: 'rustle', slow: 7 },
    { kind: 'patch', rect: r(0.8, 0.2, 0.2, 0.12), move: 'rustle', slow: 6 },
    { kind: 'patch', rect: r(0.8, 0.92, 0.2, 0.08), move: 'rustle', slow: 5 },
    { kind: 'water', rect: r(0, 0.7, 0.6, 0.2) },
    { kind: 'water', rect: r(0.06, 0.53, 0.4, 0.055) },
    { kind: 'water', rect: r(0.62, 0.76, 0.38, 0.1) },
    { kind: 'patch', rect: r(0.03, 0.585, 0.36, 0.085), move: 'bob' },
    { kind: 'stars', rect: r(0, 0.01, 1, 0.1), count: 30, night: true },
    { kind: 'birds', rect: r(0, 0.03, 1, 0.14) },
    { kind: 'beam', at: { x: 0.865, y: 0.475 }, size: 1.1 },
  ],
  'town-hill': [
    { kind: 'patch', rect: r(0.3, 0.08, 0.7, 0.16), move: 'rustle', slow: 7 },
    { kind: 'patch', rect: r(0.17, 0.6, 0.25, 0.12), move: 'rustle', slow: 6 },
    { kind: 'patch', rect: r(0.6, 0.75, 0.4, 0.2), move: 'rustle', slow: 5.5 },
    { kind: 'water', rect: r(0, 0.24, 0.6, 0.035) },
    { kind: 'water', rect: r(0, 0.34, 0.2, 0.09) },
    { kind: 'patch', rect: r(0.2, 0.275, 0.2, 0.05), move: 'bob' },
    { kind: 'stars', rect: r(0, 0.01, 0.4, 0.17), count: 20, night: true },
    { kind: 'birds', rect: r(0, 0.14, 0.7, 0.1) },
    { kind: 'beam', at: { x: 0.075, y: 0.56 }, size: 1.1 },
  ],
  'town-cafe': [
    { kind: 'patch', rect: r(0, 0.05, 0.7, 0.17), move: 'rustle', slow: 7 },
    { kind: 'patch', rect: r(0.05, 0.72, 0.3, 0.14), move: 'rustle', slow: 5.5 },
    { kind: 'patch', rect: r(0.6, 0.88, 0.4, 0.12), move: 'rustle', slow: 6 },
    { kind: 'water', rect: r(0.62, 0.25, 0.38, 0.06) },
    { kind: 'water', rect: r(0.86, 0.4, 0.14, 0.1) },
    { kind: 'stars', rect: r(0.55, 0.01, 0.45, 0.15), count: 18, night: true },
    { kind: 'birds', rect: r(0, 0.12, 1, 0.1) },
    { kind: 'beam', at: { x: 0.335, y: 0.235 }, size: 0.8 },
  ],
  'house-inside': [
    { kind: 'patch', rect: r(0.7, 0.69, 0.23, 0.09), move: 'breathe' },
    { kind: 'water', rect: r(0.41, 0.452, 0.27, 0.026), amp: 0.002 },
    { kind: 'window', rect: r(0.4, 0.35, 0.29, 0.2) },
    { kind: 'window', rect: r(0.13, 0.35, 0.09, 0.2) },
    { kind: 'patch', rect: r(0.26, 0.37, 0.1, 0.08), move: 'sway', slow: 7 },
  ],
  'house-kitchen': [
    { kind: 'patch', rect: r(0.06, 0.685, 0.17, 0.11), move: 'wag' },
    { kind: 'water', rect: r(0.56, 0.438, 0.23, 0.02), amp: 0.002 },
    { kind: 'window', rect: r(0.5, 0.345, 0.33, 0.13) },
    { kind: 'patch', rect: r(0.3, 0.36, 0.11, 0.08), move: 'sway', slow: 8 },
    { kind: 'patch', rect: r(0.9, 0.19, 0.1, 0.13), move: 'sway', slow: 9 },
  ],
  'house-upstairs': [
    { kind: 'patch', rect: r(0.38, 0.588, 0.31, 0.068), move: 'breathe', slow: 4.4 },
    { kind: 'zzz', at: { x: 0.46, y: 0.585 } },
    { kind: 'water', rect: r(0.52, 0.452, 0.32, 0.022), amp: 0.002 },
    { kind: 'window', rect: r(0.49, 0.337, 0.38, 0.178), round: true },
  ],
  'lighthouse-inside': [
    { kind: 'water', rect: r(0, 0.492, 0.1, 0.03), amp: 0.002 },
    { kind: 'water', rect: r(0.78, 0.49, 0.2, 0.035), amp: 0.002 },
    { kind: 'stars', rect: r(0.01, 0.305, 0.09, 0.06), count: 6 },
    { kind: 'stars', rect: r(0.76, 0.3, 0.2, 0.06), count: 9 },
    { kind: 'window', rect: r(0, 0.31, 0.1, 0.22) },
    { kind: 'window', rect: r(0.75, 0.31, 0.21, 0.22) },
    { kind: 'patch', rect: r(0.11, 0.34, 0.15, 0.09), move: 'sway', slow: 7 },
    { kind: 'patch', rect: r(0.6, 0.34, 0.14, 0.1), move: 'sway', slow: 8.5 },
  ],
  'travel-inside': [
    { kind: 'water', rect: r(0, 0.435, 0.55, 0.05) },
    { kind: 'water', rect: r(0.12, 0.555, 0.42, 0.1) },
    { kind: 'water', rect: r(0.16, 0.66, 0.3, 0.06) },
    { kind: 'patch', rect: r(0, 0.455, 0.5, 0.1), move: 'bob' },
    { kind: 'birds', rect: r(0.1, 0.3, 0.5, 0.08) },
    { kind: 'patch', rect: r(0, 0.3, 0.12, 0.11), move: 'sway', slow: 6 },
  ],
  'cinema-inside': [{ kind: 'stars', rect: r(0.4, 0.35, 0.36, 0.11), count: 16 }],
  'post-inside': [
    { kind: 'window', rect: r(0, 0.345, 0.27, 0.24) },
    { kind: 'patch', rect: r(0.38, 0.33, 0.2, 0.1), move: 'sway', slow: 7 },
    { kind: 'patch', rect: r(0.25, 0.4, 0.11, 0.07), move: 'sway', slow: 6 },
  ],
  'arcade-inside': [
    { kind: 'window', rect: r(0.29, 0.355, 0.16, 0.1) },
    { kind: 'patch', rect: r(0.62, 0.36, 0.12, 0.08), move: 'sway', slow: 7 },
    { kind: 'patch', rect: r(0.78, 0.2, 0.16, 0.12), move: 'sway', slow: 8 },
  ],
};

/**
 * What the sky is doing today. It follows the season where you two live and is the same
 * on both phones: snow in winter, petals in spring, fireflies on summer evenings,
 * leaves in autumn, and some days are simply clear.
 */
export function todaysWeather(now = new Date()): Weather {
  const m = now.getMonth();
  const day = Math.floor(now.getTime() / 86_400_000);
  // the same number for everyone on the same day
  const roll = ((day * 2654435761) >>> 0) / 4294967296;
  if (m === 11 || m <= 1) return roll < 0.7 ? 'snow' : 'clear';
  if (m <= 4) return roll < 0.45 ? 'petals' : roll < 0.65 ? 'rain' : 'clear';
  if (m <= 7) return roll < 0.75 ? 'fireflies' : 'clear';
  return roll < 0.5 ? 'leaves' : roll < 0.7 ? 'rain' : 'clear';
}

export const WEATHER_LINE: Record<Weather, string> = {
  clear: '',
  snow: '❄️ It is snowing in town today',
  rain: '🌧️ A rainy day in town. Cozy inside.',
  petals: '🌸 Blossom is drifting through town',
  leaves: '🍂 The leaves are falling in town',
  fireflies: '✨ The fireflies come out this evening',
};

/** the part of each evening sky you see without scrolling, where your dreams hang as golden stars */
export const DREAM_SKY: Record<string, { x: number; y: number; w: number; h: number }> = {
  town: r(0.46, 0.155, 0.52, 0.075),
  'town-sea': r(0.05, 0.15, 0.9, 0.035),
  'town-hill': r(0.04, 0.16, 0.92, 0.075),
  'town-cafe': r(0.55, 0.155, 0.42, 0.085),
};
