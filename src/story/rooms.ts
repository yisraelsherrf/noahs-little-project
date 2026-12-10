// The insides of the places around town. Each is one painted room; the
// things you can tap open that place's card, sometimes straight to one part
// of it ("post:write" opens the post office on the writing page). Spots
// starting with "say:" just show a little line. Positions are on the
// original 1360x2048 picture; tall() moves them onto the taller one.

import { tall, type SceneDef } from './stage';

export const HOUSE: SceneDef = tall({
  id: 'house-inside',
  title: 'The living room',
  icon: '🛋️',
  aspect: 1360 / 2048,
  day: '/art/room-house.webp',
  focus: { x: 0.45, y: 0.55 },
  spots: [
    { id: 'house:jar', label: 'Date jar', icon: '🫙', at: { x: 0.19, y: 0.545 }, hit: { x: 0.19, y: 0.67, r: 0.1 } },
    { id: 'house:tray', label: 'Love tray', icon: '💌', at: { x: 0.52, y: 0.615 }, hit: { x: 0.51, y: 0.69, r: 0.09 } },
    { id: 'bottle:open', label: 'Time capsule', icon: '🍾', at: { x: 0.3, y: 0.44 }, hit: { x: 0.3, y: 0.5, r: 0.07 } },
    { id: 'pup:living', label: 'The dog', icon: '🐶', at: { x: 0.76, y: 0.75 }, hit: { x: 0.765, y: 0.82, r: 0.1 } },
  ],
  effects: [
    {
      kind: 'bulbs',
      size: 0.026,
      points: [
        { x: 0.228, y: 0.239 }, { x: 0.257, y: 0.25 }, { x: 0.289, y: 0.257 }, { x: 0.319, y: 0.257 }, { x: 0.344, y: 0.25 }, { x: 0.453, y: 0.255 },
        { x: 0.488, y: 0.261 }, { x: 0.526, y: 0.26 }, { x: 0.561, y: 0.256 }, { x: 0.588, y: 0.239 }, { x: 0.626, y: 0.243 }, { x: 0.658, y: 0.251 },
        { x: 0.697, y: 0.253 }, { x: 0.735, y: 0.247 }, { x: 0.769, y: 0.237 },
      ],
    },
    { kind: 'glow', at: { x: 0.66, y: 0.69 }, size: 0.05, flicker: true },
    { kind: 'glow', at: { x: 0.855, y: 0.36 }, size: 0.05, flicker: true },
    { kind: 'glow', at: { x: 0.63, y: 0.34 }, size: 0.3, color: '255, 196, 140' },
    { kind: 'glints', size: 0.016, points: [{ x: 0.56, y: 0.44 }, { x: 0.62, y: 0.43 }, { x: 0.68, y: 0.445 }, { x: 0.73, y: 0.425 }, { x: 0.6, y: 0.455 }] },
  ],
});

export const KITCHEN: SceneDef = tall({
  id: 'house-kitchen',
  title: 'The kitchen',
  icon: '🍳',
  aspect: 1360 / 2048,
  day: '/art/room-kitchen.webp',
  focus: { x: 0.5, y: 0.55 },
  spots: [
    { id: 'kitchen:book', label: 'Cookbook', icon: '📖', at: { x: 0.6, y: 0.59 }, hit: { x: 0.61, y: 0.66, r: 0.11 } },
    { id: 'kitchen:made', label: 'We made it', icon: '🧲', at: { x: 0.12, y: 0.4 }, hit: { x: 0.12, y: 0.52, r: 0.11 } },
    { id: 'kitchen:pot', label: "What's cooking?", icon: '🥘', at: { x: 0.85, y: 0.45 }, hit: { x: 0.86, y: 0.52, r: 0.08 } },
    { id: 'pup:kitchen', label: 'The dog', icon: '🐶', at: { x: 0.2, y: 0.75 }, hit: { x: 0.2, y: 0.83, r: 0.1 } },
  ],
  effects: [
    {
      kind: 'bulbs',
      size: 0.026,
      points: [
        { x: 0.415, y: 0.275 }, { x: 0.454, y: 0.255 }, { x: 0.489, y: 0.261 }, { x: 0.514, y: 0.268 }, { x: 0.561, y: 0.251 }, { x: 0.589, y: 0.239 },
        { x: 0.62, y: 0.262 }, { x: 0.659, y: 0.251 }, { x: 0.698, y: 0.253 }, { x: 0.736, y: 0.247 }, { x: 0.77, y: 0.237 }, { x: 0.818, y: 0.253 },
      ],
    },
    { kind: 'steam', at: { x: 0.845, y: 0.47 }, size: 0.03 },
    { kind: 'glow', at: { x: 0.62, y: 0.37 }, size: 0.26, color: '255, 196, 140' },
  ],
});

export const UPSTAIRS: SceneDef = tall({
  id: 'house-upstairs',
  title: 'Upstairs',
  icon: '🛏️',
  aspect: 1360 / 2048,
  day: '/art/room-upstairs.webp',
  focus: { x: 0.5, y: 0.55 },
  spots: [
    { id: 'wall:photos', label: 'Memory wall', icon: '📸', at: { x: 0.19, y: 0.34 }, hit: { x: 0.2, y: 0.45, r: 0.16 } },
    { id: 'pup:bed', label: 'The dog', icon: '🐶', at: { x: 0.5, y: 0.6 }, hit: { x: 0.5, y: 0.655, r: 0.1 } },
    { id: 'arcade:shelf', label: 'Plushie shelf', icon: '🧸', at: { x: 0.9, y: 0.5 }, hit: { x: 0.9, y: 0.56, r: 0.08 } },
  ],
  effects: [
    {
      kind: 'bulbs',
      size: 0.026,
      points: [
        { x: 0.165, y: -0.043 }, { x: 0.239, y: -0.042 }, { x: 0.317, y: -0.059 }, { x: 0.497, y: -0.1 }, { x: 0.576, y: -0.073 }, { x: 0.655, y: -0.065 },
        { x: 0.809, y: -0.097 }, { x: 0.058, y: 0.274 }, { x: 0.171, y: 0.299 }, { x: 0.029, y: 0.369 }, { x: 0.328, y: 0.405 }, { x: 0.277, y: 0.458 },
      ],
    },
    { kind: 'glow', at: { x: 0.07, y: 0.66 }, size: 0.12, flicker: true },
    { kind: 'glow', at: { x: 0.64, y: 0.39 }, size: 0.26, color: '255, 196, 140' },
  ],
});

/** the rooms of the beach house, left to right: swipe or use the tabs to move between them */
export const HOUSE_ROOMS: SceneDef[] = [KITCHEN, HOUSE, UPSTAIRS];

export const POST: SceneDef = tall({
  id: 'post-inside',
  title: 'The mail room',
  icon: '📮',
  aspect: 1360 / 2048,
  day: '/art/room-post.webp',
  focus: { x: 0.5, y: 0.55 },
  spots: [
    { id: 'post:mailbox', label: 'Mailbox', icon: '📬', at: { x: 0.69, y: 0.3 }, hit: { x: 0.68, y: 0.41, r: 0.13 } },
    { id: 'post:write', label: 'Write a letter', icon: '✒️', at: { x: 0.2, y: 0.62 }, hit: { x: 0.2, y: 0.7, r: 0.1 } },
    { id: 'post:sent', label: 'Sent letters', icon: '📮', at: { x: 0.72, y: 0.69 }, hit: { x: 0.72, y: 0.78, r: 0.09 } },
  ],
  effects: [
    {
      kind: 'bulbs',
      size: 0.026,
      points: [
        { x: 0.075, y: 0.164 }, { x: 0.125, y: 0.173 }, { x: 0.167, y: 0.177 }, { x: 0.211, y: 0.169 }, { x: 0.238, y: 0.157 }, { x: 0.271, y: 0.175 },
        { x: 0.305, y: 0.195 }, { x: 0.343, y: 0.208 }, { x: 0.366, y: 0.129 }, { x: 0.382, y: 0.215 }, { x: 0.42, y: 0.214 }, { x: 0.459, y: 0.205 },
        { x: 0.487, y: 0.193 }, { x: 0.54, y: 0.198 }, { x: 0.581, y: 0.208 }, { x: 0.626, y: 0.217 }, { x: 0.673, y: 0.219 }, { x: 0.721, y: 0.218 },
        { x: 0.769, y: 0.213 }, { x: 0.812, y: 0.203 }, { x: 0.853, y: 0.188 }, { x: 0.889, y: 0.173 }, { x: 0.883, y: 0.094 }, { x: 0.914, y: 0.078 },
      ],
    },
    { kind: 'glow', at: { x: 0.32, y: 0.275 }, size: 0.12, flicker: true },
    { kind: 'glow', at: { x: 0.86, y: 0.27 }, size: 0.12, flicker: true },
    { kind: 'glow', at: { x: 0.6, y: 0.375 }, size: 0.05, flicker: true },
    { kind: 'glow', at: { x: 0.855, y: 0.365 }, size: 0.05, flicker: true },
    { kind: 'glow', at: { x: 0.15, y: 0.565 }, size: 0.06, flicker: true },
    { kind: 'glow', at: { x: 0.2, y: 0.37 }, size: 0.28, color: '255, 196, 150' },
  ],
});

export const CINEMA: SceneDef = tall({
  id: 'cinema-inside',
  title: 'Inside the cinema',
  icon: '🎬',
  aspect: 1360 / 2048,
  day: '/art/room-cinema.webp',
  focus: { x: 0.5, y: 0.5 },
  spots: [
    { id: 'cinema:list', label: 'Movie list', icon: '🎬', at: { x: 0.49, y: 0.3 }, hit: { x: 0.49, y: 0.36, r: 0.13 } },
    { id: 'cinema:popcorn', label: "Tonight's movie", icon: '🍿', at: { x: 0.15, y: 0.5 }, hit: { x: 0.15, y: 0.6, r: 0.1 } },
    { id: 'cinema:projector', label: 'Suggestions', icon: '📽️', at: { x: 0.82, y: 0.5 }, hit: { x: 0.82, y: 0.56, r: 0.07 } },
  ],
  effects: [
    {
      kind: 'bulbs',
      size: 0.026,
      points: [
        { x: 0.154, y: 0.089 }, { x: 0.223, y: 0.103 }, { x: 0.242, y: 0.161 }, { x: 0.293, y: 0.173 }, { x: 0.3, y: 0.109 }, { x: 0.349, y: 0.178 },
        { x: 0.38, y: 0.106 }, { x: 0.406, y: 0.175 }, { x: 0.459, y: 0.091 }, { x: 0.459, y: 0.164 }, { x: 0.531, y: 0.165 }, { x: 0.539, y: 0.091 },
        { x: 0.584, y: 0.176 }, { x: 0.616, y: 0.107 }, { x: 0.639, y: 0.179 }, { x: 0.693, y: 0.175 }, { x: 0.698, y: 0.114 }, { x: 0.747, y: 0.163 },
        { x: 0.777, y: 0.109 }, { x: 0.852, y: 0.093 },
      ],
    },
    { kind: 'glow', at: { x: 0.06, y: 0.265 }, size: 0.08, flicker: true },
    { kind: 'glow', at: { x: 0.178, y: 0.3 }, size: 0.06, flicker: true },
    { kind: 'glow', at: { x: 0.8, y: 0.3 }, size: 0.06, flicker: true },
    { kind: 'glow', at: { x: 0.935, y: 0.265 }, size: 0.08, flicker: true },
    { kind: 'glow', at: { x: 0.15, y: 0.56 }, size: 0.12, flicker: true },
    { kind: 'glow', at: { x: 0.43, y: 0.34 }, size: 0.16, color: '210, 220, 255' },
    { kind: 'glints', size: 0.016, points: [{ x: 0.53, y: 0.29 }, { x: 0.555, y: 0.36 }, { x: 0.38, y: 0.39 }, { x: 0.6, y: 0.32 }, { x: 0.35, y: 0.3 }] },
  ],
});

export const LIGHTHOUSE: SceneDef = tall({
  id: 'lighthouse-inside',
  title: 'The lamp room',
  icon: '🗼',
  aspect: 1360 / 2048,
  day: '/art/room-lighthouse.webp',
  focus: { x: 0.5, y: 0.55 },
  spots: [
    { id: 'lighthouse:sky', label: 'Our sky', icon: '🔭', at: { x: 0.77, y: 0.4 }, hit: { x: 0.76, y: 0.5, r: 0.1 } },
    { id: 'lighthouse:list', label: 'Wish list', icon: '⭐', at: { x: 0.19, y: 0.6 }, hit: { x: 0.2, y: 0.63, r: 0.08 } },
    { id: 'nights:log', label: 'Dream log', icon: '🌙', at: { x: 0.8, y: 0.72 }, hit: { x: 0.8, y: 0.77, r: 0.1 } },
    { id: 'lighthouse:lamp', label: 'Send a light', icon: '💛', at: { x: 0.5, y: 0.28 }, hit: { x: 0.5, y: 0.42, r: 0.1 } },
  ],
  effects: [
    {
      kind: 'bulbs',
      size: 0.026,
      points: [
        { x: 0.054, y: 0.153 }, { x: 0.061, y: 0.118 }, { x: 0.101, y: 0.182 }, { x: 0.141, y: 0.123 }, { x: 0.161, y: 0.195 }, { x: 0.212, y: 0.188 },
        { x: 0.229, y: 0.117 }, { x: 0.291, y: 0.198 }, { x: 0.307, y: 0.098 }, { x: 0.345, y: 0.218 }, { x: 0.377, y: 0.073 }, { x: 0.406, y: 0.224 },
        { x: 0.434, y: 0.041 }, { x: 0.465, y: 0.213 }, { x: 0.539, y: 0.213 }, { x: 0.578, y: 0.051 }, { x: 0.596, y: 0.221 }, { x: 0.633, y: 0.077 },
        { x: 0.661, y: 0.216 }, { x: 0.7, y: 0.098 }, { x: 0.714, y: 0.197 }, { x: 0.775, y: 0.111 }, { x: 0.791, y: 0.188 }, { x: 0.84, y: 0.195 },
        { x: 0.856, y: 0.117 }, { x: 0.896, y: 0.188 }, { x: 0.94, y: 0.111 }, { x: 0.944, y: 0.163 },
      ],
    },
    { kind: 'glow', at: { x: 0.5, y: 0.42 }, size: 0.32, flicker: true, color: '255, 228, 160' },
    { kind: 'glow', at: { x: 0.275, y: 0.58 }, size: 0.06, flicker: true },
    { kind: 'glow', at: { x: 0.625, y: 0.81 }, size: 0.07, flicker: true },
    { kind: 'glow', at: { x: 0.77, y: 0.75 }, size: 0.04, flicker: true },
    { kind: 'steam', at: { x: 0.725, y: 0.705 }, size: 0.03 },
    { kind: 'glints', size: 0.016, points: [{ x: 0.07, y: 0.52 }, { x: 0.13, y: 0.545 }, { x: 0.88, y: 0.5 }, { x: 0.95, y: 0.52 }, { x: 0.29, y: 0.53 }, { x: 0.66, y: 0.535 }, { x: 0.36, y: 0.55 }] },
  ],
});

export const ARCADE: SceneDef = tall({
  id: 'arcade-inside',
  title: 'Inside the arcade',
  icon: '🕹️',
  aspect: 1360 / 2048,
  day: '/art/room-arcade.webp',
  focus: { x: 0.5, y: 0.55 },
  spots: [
    // one clear way in to every game, on the floor where nothing is painted
    { id: 'arcade:menu', label: 'All games', icon: '🕹️', at: { x: 0.5, y: 0.76 }, hit: { x: 0.5, y: 0.76, r: 0.1 } },
    // the machines themselves have no tags: tap one to play what's on it
    { id: 'arcade:ttt', at: { x: 0.35, y: 0.6 }, hit: { x: 0.35, y: 0.6, r: 0.12 } },
    { id: 'arcade:c4', at: { x: 0.58, y: 0.6 }, hit: { x: 0.58, y: 0.6, r: 0.13 } },
    { id: 'arcade:claw', at: { x: 0.08, y: 0.5 }, hit: { x: 0.08, y: 0.52, r: 0.09 } },
    { id: 'arcade:quick', at: { x: 0.22, y: 0.59 }, hit: { x: 0.22, y: 0.59, r: 0.08 } },
    { id: 'arcade:create', at: { x: 0.86, y: 0.72 }, hit: { x: 0.86, y: 0.72, r: 0.14 } },
  ],
  effects: [
    {
      kind: 'bulbs',
      size: 0.026,
      points: [
        { x: 0.036, y: 0.111 }, { x: 0.104, y: 0.124 }, { x: 0.172, y: 0.131 }, { x: 0.245, y: 0.133 }, { x: 0.322, y: 0.125 }, { x: 0.397, y: 0.107 },
        { x: 0.452, y: 0.204 }, { x: 0.469, y: 0.079 }, { x: 0.508, y: 0.219 }, { x: 0.533, y: 0.044 }, { x: 0.567, y: 0.23 }, { x: 0.608, y: 0.067 },
        { x: 0.631, y: 0.238 }, { x: 0.657, y: 0.099 }, { x: 0.701, y: 0.243 }, { x: 0.728, y: 0.127 }, { x: 0.77, y: 0.243 }, { x: 0.807, y: 0.143 },
        { x: 0.836, y: 0.236 }, { x: 0.893, y: 0.224 }, { x: 0.95, y: 0.207 },
      ],
    },
    { kind: 'glow', at: { x: 0.42, y: 0.53 }, size: 0.12, flicker: true, color: '255, 120, 200' },
    { kind: 'glow', at: { x: 0.63, y: 0.53 }, size: 0.13, flicker: true, color: '120, 200, 255' },
    { kind: 'glow', at: { x: 0.11, y: 0.48 }, size: 0.14, flicker: true, color: '255, 190, 230' },
    { kind: 'glow', at: { x: 0.86, y: 0.49 }, size: 0.07, flicker: true },
    { kind: 'glow', at: { x: 0.31, y: 0.35 }, size: 0.06, flicker: true },
    { kind: 'glow', at: { x: 0.27, y: 0.55 }, size: 0.07, flicker: true },
    { kind: 'glow', at: { x: 0.85, y: 0.72 }, size: 0.12, color: '255, 200, 150' },
  ],
});

export const TRAVEL: SceneDef = tall({
  id: 'travel-inside',
  title: 'On the dock',
  icon: '🛩️',
  aspect: 1360 / 2048,
  day: '/art/room-travel.webp',
  focus: { x: 0.45, y: 0.55 },
  spots: [
    { id: 'travel:globe', label: 'Our globe', icon: '🌍', at: { x: 0.12, y: 0.5 }, hit: { x: 0.12, y: 0.6, r: 0.11 } },
    { id: 'travel:board', label: 'Departures', icon: '🛫', at: { x: 0.76, y: 0.3 }, hit: { x: 0.76, y: 0.38, r: 0.11 } },
    { id: 'travel:passport', label: 'Our passport', icon: '📔', at: { x: 0.7, y: 0.67 }, hit: { x: 0.7, y: 0.74, r: 0.12 } },
    { id: 'travel:plane', label: 'Where next?', icon: '🛩️', at: { x: 0.32, y: 0.27 }, hit: { x: 0.32, y: 0.35, r: 0.12 } },
  ],
  effects: [
    {
      kind: 'bulbs',
      size: 0.026,
      points: [
        { x: 0.12, y: -0.125 }, { x: 0.121, y: 0.13 }, { x: 0.225, y: 0.159 }, { x: 0.247, y: 0.033 }, { x: 0.268, y: -0.039 }, { x: 0.3, y: 0.059 },
        { x: 0.308, y: 0.156 }, { x: 0.334, y: -0.08 }, { x: 0.381, y: 0.148 }, { x: 0.387, y: 0.071 }, { x: 0.407, y: -0.071 }, { x: 0.447, y: 0.17 },
        { x: 0.469, y: -0.08 }, { x: 0.469, y: 0.054 }, { x: 0.516, y: 0.176 }, { x: 0.54, y: 0.087 }, { x: 0.542, y: -0.094 }, { x: 0.607, y: -0.078 },
        { x: 0.61, y: 0.098 }, { x: 0.681, y: 0.089 }, { x: 0.688, y: -0.078 }, { x: 0.75, y: 0.108 }, { x: 0.763, y: -0.091 }, { x: 0.806, y: 0.128 },
        { x: 0.832, y: -0.056 }, { x: 0.939, y: -0.088 },
      ],
    },
    { kind: 'glow', at: { x: 0.57, y: 0.33 }, size: 0.06, flicker: true },
  ],
});

/** the room behind each place's door, by the place's id on the town map */
export const ROOMS: Record<string, SceneDef> = { house: HOUSE, post: POST, cinema: CINEMA, lighthouse: LIGHTHOUSE, arcade: ARCADE, ferry: TRAVEL };

/** what the little "say:" spots say (one is picked at random) */
export const SAYINGS: Record<string, string[]> = {};
