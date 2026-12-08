// The café: first its front (the patio under the striped awning), then the
// cozy room inside. Each thing you can tap inside opens one of the café
// activities.

import type { SceneDef } from './stage';

export const CAFE_FRONT: SceneDef = {
  id: 'cafe-front',
  title: 'The café',
  icon: '☕',
  aspect: 1360 / 2048,
  day: '/art/cafe-front.webp',
  focus: { x: 0.5, y: 0.6 },
  spots: [{ id: 'enter', label: 'Go inside', icon: '🚪', at: { x: 0.532, y: 0.585 }, hit: { x: 0.532, y: 0.67, r: 0.1 } }],
  effects: [
    {
      kind: 'bulbs',
      points: [
        { x: 0.022, y: 0.476 }, { x: 0.074, y: 0.473 }, { x: 0.125, y: 0.468 }, { x: 0.169, y: 0.463 }, { x: 0.253, y: 0.452 },
        { x: 0.301, y: 0.444 }, { x: 0.346, y: 0.437 }, { x: 0.512, y: 0.412 }, { x: 0.562, y: 0.402 }, { x: 0.615, y: 0.393 },
        { x: 0.666, y: 0.381 }, { x: 0.72, y: 0.366 }, { x: 0.775, y: 0.351 }, { x: 0.846, y: 0.328 }, { x: 0.894, y: 0.309 },
        { x: 0.944, y: 0.289 }, { x: 0.985, y: 0.264 },
      ],
    },
    { kind: 'glow', at: { x: 0.915, y: 0.396 }, size: 0.22, flicker: true },
    { kind: 'glow', at: { x: 0.253, y: 0.72 }, size: 0.09, flicker: true },
    { kind: 'glow', at: { x: 0.743, y: 0.704 }, size: 0.09, flicker: true },
    { kind: 'glow', at: { x: 0.424, y: 0.674 }, size: 0.06, flicker: true },
    ...[
      { x: 0.39, y: 0.225 }, { x: 0.7, y: 0.24 }, { x: 0.41, y: 0.36 }, { x: 0.72, y: 0.375 }, { x: 0.3, y: 0.62 }, { x: 0.72, y: 0.62 },
      { x: 0.06, y: 0.36 },
    ].map((at) => ({ kind: 'glow' as const, at, size: 0.16, color: '255, 196, 120' })),
    { kind: 'smoke', at: { x: 0.188, y: 0.065 }, size: 0.09 },
    { kind: 'smoke', at: { x: 0.635, y: 0.11 }, size: 0.08 },
    { kind: 'glints', size: 0.025, points: [{ x: 0.9, y: 0.615 }, { x: 0.95, y: 0.64 }, { x: 0.98, y: 0.6 }, { x: 0.88, y: 0.66 }] },
  ],
};

export const CAFE_INSIDE: SceneDef = {
  id: 'cafe-inside',
  title: 'Inside the café',
  icon: '🍰',
  aspect: 1360 / 2048,
  day: '/art/cafe-evening.webp',
  focus: { x: 0.52, y: 0.5 },
  spots: [
    { id: 'reveal', label: 'Blind reveal', icon: '🕯️', at: { x: 0.765, y: 0.445 }, hit: { x: 0.75, y: 0.57, r: 0.17 } },
    { id: 'guess', label: 'Guess my answer', icon: '🎲', at: { x: 0.37, y: 0.395 }, hit: { x: 0.37, y: 0.425, r: 0.07 } },
    { id: 'lives', label: 'Imaginary lives', icon: '📖', at: { x: 0.37, y: 0.3 }, hit: { x: 0.37, y: 0.33, r: 0.07 } },
    { id: 'story', label: "Today's story", icon: '🥐', at: { x: 0.25, y: 0.465 }, hit: { x: 0.22, y: 0.53, r: 0.12 } },
    { id: 'music', label: 'Music', icon: '🎶', at: { x: 0.415, y: 0.485 }, hit: { x: 0.415, y: 0.51, r: 0.05 } },
  ],
  effects: [
    {
      kind: 'bulbs',
      size: 0.028,
      points: [
        { x: 0.18, y: 0.03 }, { x: 0.225, y: 0.055 }, { x: 0.28, y: 0.084 }, { x: 0.35, y: 0.1 }, { x: 0.415, y: 0.108 },
        { x: 0.48, y: 0.11 }, { x: 0.56, y: 0.098 }, { x: 0.63, y: 0.09 }, { x: 0.685, y: 0.085 }, { x: 0.745, y: 0.073 },
        { x: 0.8, y: 0.059 }, { x: 0.865, y: 0.037 }, { x: 0.91, y: 0.014 },
      ],
    },
    // candles and lamps
    ...[
      { x: 0.775, y: 0.476 }, { x: 0.64, y: 0.47 }, { x: 0.03, y: 0.71 }, { x: 0.82, y: 0.855 }, { x: 0.485, y: 0.508 },
    ].map((at) => ({ kind: 'glow' as const, at, size: 0.1, flicker: true })),
    { kind: 'glow', at: { x: 0.14, y: 0.185 }, size: 0.3, color: '255, 214, 150' },
    { kind: 'glow', at: { x: 0.355, y: 0.275 }, size: 0.16, flicker: true },
    // a curl of steam from the cups and the coffee machine
    { kind: 'steam', at: { x: 0.705, y: 0.515 } },
    { kind: 'steam', at: { x: 0.848, y: 0.515 } },
    { kind: 'steam', at: { x: 0.19, y: 0.36 }, size: 0.03 },
    // the sea through the window, and the lighthouse far away
    {
      kind: 'glints',
      size: 0.016,
      points: [{ x: 0.6, y: 0.42 }, { x: 0.68, y: 0.44 }, { x: 0.75, y: 0.41 }, { x: 0.82, y: 0.43 }, { x: 0.9, y: 0.42 }, { x: 0.71, y: 0.455 }],
    },
    { kind: 'glow', at: { x: 0.915, y: 0.338 }, size: 0.06, flicker: true, color: '255, 240, 200' },
  ],
};

/** What each café activity is about. The activities themselves are the next thing to build. */
export const CAFE_ACTIVITIES: Record<string, { icon: string; title: string; text: string }> = {
  reveal: {
    icon: '🕯️',
    title: 'Blind reveal',
    text: 'You both answer the same question in secret, then flip your cards at the same time.',
  },
  guess: {
    icon: '🎲',
    title: 'Guess my answer',
    text: 'One of you answers a question, the other guesses what they said. How well do you know each other?',
  },
  lives: {
    icon: '📖',
    title: 'Imaginary lives',
    text: 'Dream up another life together. If we ran a bakery by the sea, who would do what?',
  },
  story: {
    icon: '🥐',
    title: "Today's story",
    text: 'A fresh little question every day, to tell each other a story from your lives.',
  },
};
