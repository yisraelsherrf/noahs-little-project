// Pixel avatars built from a small set of choices. The same code draws the
// characters walking around town and, later, the preview in the avatar editor.
//
// Each sprite is 10 x 18 art pixels. Templates use one letter per pixel:
//   O outline  S skin  K skin shade  E eye  H hair  D stubble
//   T top      U top shade  P trousers  B shoes  . transparent / keep

import { C, makeCanvas } from './core';

export type HairStyle = 'short' | 'long' | 'bun' | 'curly' | 'wavy';
export type FacialHair = 'none' | 'stubble' | 'mustache' | 'beard';
export type Dir = 'down' | 'up' | 'left' | 'right';

export interface Look {
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  eyes: string;
  facialHair: FacialHair;
  top: string;
  bottom: string;
  shoes: string;
}

export const SKIN_TONES = ['#ffe0c7', '#f6c9a4', '#e8b08a', '#c98d64', '#a5694a', '#7a4a33', '#5a3524'];
export const HAIR_COLORS = ['#2b2026', '#4a3226', '#7a4b2e', '#a8683a', '#d9a75c', '#efd9a0', '#b3423a', '#8f8f99', '#e8e6e3'];
export const EYE_COLORS = ['#2b2438', '#4a3226', '#3b6fa0', '#3f7a4f', '#7a6a3a'];
export const TOP_COLORS = [C.teal, C.coral, C.blue, C.pink, C.yellow, C.purple, C.red, C.white, C.leaf];

const BASE: Record<'down' | 'up' | 'side', string[]> = {
  down: [
    '..........',
    '..........',
    '...OOOO...',
    '..OSSSSO..',
    '.OSSSSSSO.',
    '.OSSSSSSO.',
    '.OSESSESO.',
    '.OSKSSKSO.',
    '..OSSSSO..',
    '.OOTTTTOO.',
    'OTTTTTTUUO',
    'OTTTTTTUUO',
    'OSTTTTTUSO',
    '.OTTTTTUO.',
    '.OPPPPPPO.',
  ],
  up: [
    '..........',
    '..........',
    '...OOOO...',
    '..OSSSSO..',
    '.OSSSSSSO.',
    '.OSSSSSSO.',
    '.OSSSSSSO.',
    '.OSSSSSSO.',
    '..OSSSSO..',
    '.OOTTTTOO.',
    'OTTTTTTUUO',
    'OTTTTTTUUO',
    'OSTTTTTUSO',
    '.OTTTTTUO.',
    '.OPPPPPPO.',
  ],
  side: [
    '..........',
    '..........',
    '...OOOO...',
    '..OSSSSO..',
    '..OSSSSSO.',
    '..OSSSSSO.',
    '..OSSSSEO.',
    '..OSSSSSSO',
    '...OSSSOO.',
    '..OOTTTO..',
    '..OTTTUO..',
    '..OTTTUO..',
    '..OTSTUO..',
    '..OTTTUO..',
    '..OPPPPO..',
  ],
};

// Legs: [stand, stepA, stepB] for front/back, and [stand, stride] for side.
const LEGS_FRONT = [
  ['.OPPOOPPO.', '.OBBOOBBO.', '..OO..OO..'],
  ['.OBBOOPPO.', '..OO.OBBO.', '......OO..'],
  ['.OPPOOBBO.', '.OBBO.OO..', '..OO......'],
];
const LEGS_SIDE = [
  ['..OPPPPO..', '..OBBBBO..', '...OOOO...'],
  ['.OPPOOPPO.', 'OBBO..OBBO', '.OO....OO.'],
];

type Mask = Record<number, string>;

const HAIR: Record<HairStyle, Record<'down' | 'up' | 'side', Mask>> = {
  short: {
    down: { 1: '...OOOO...', 2: '..OHHHHO..', 3: '.OHHHHHHO.', 4: '.OHHHHHHO.', 5: '.OH....HO.' },
    up: { 1: '...OOOO...', 2: '..OHHHHO..', 3: '.OHHHHHHO.', 4: '.OHHHHHHO.', 5: '.OHHHHHHO.', 6: '.OHHHHHHO.', 7: '.OHHHHHHO.' },
    side: { 1: '...OOOO...', 2: '..OHHHHO..', 3: '..OHHHHHO.', 4: '..OHHH....', 5: '..OHH.....', 6: '..OH......' },
  },
  long: {
    down: {
      1: '...OOOO...', 2: '..OHHHHO..', 3: '.OHHHHHHO.', 4: '.OHHHHHHO.', 5: '.OH....HO.',
      6: '.OH....HO.', 7: '.OH....HO.', 8: '.OHO..OHO.', 9: '.OHO..OHO.', 10: '.OHO...HO.', 11: '..O.....O.',
    },
    up: {
      1: '...OOOO...', 2: '..OHHHHO..', 3: '.OHHHHHHO.', 4: '.OHHHHHHO.', 5: '.OHHHHHHO.', 6: '.OHHHHHHO.',
      7: '.OHHHHHHO.', 8: '.OHHHHHHO.', 9: '.OHHHHHHO.', 10: '.OHHHHHHO.', 11: '..OOOOOO..',
    },
    side: {
      1: '...OOOO...', 2: '..OHHHHO..', 3: '..OHHHHHO.', 4: '..OHHH....', 5: '..OHH.....', 6: '..OHH.....',
      7: '..OHH.....', 8: '..OHHO....', 9: '..OHHO....', 10: '..OHO.....', 11: '...O......',
    },
  },
  bun: {
    down: { 0: '...OOOO...', 1: '...OHHO...', 2: '..OOHHOO..', 3: '.OHHHHHHO.', 4: '.OHHHHHHO.', 5: '.OH....HO.' },
    up: { 0: '...OOOO...', 1: '...OHHO...', 2: '..OOHHOO..', 3: '.OHHHHHHO.', 4: '.OHHHHHHO.', 5: '.OHHHHHHO.', 6: '.OHHHHHHO.', 7: '.OHHHHHHO.' },
    side: { 1: '.OOOOOO...', 2: 'OHHOHHHO..', 3: 'OHHHHHHHO.', 4: '.OOHHH....', 5: '..OHH.....', 6: '..OH......' },
  },
  curly: {
    down: { 1: '..O.OO.O..', 2: '.OHOHHOHO.', 3: 'OHHHHHHHHO', 4: 'OHHHHHHHHO', 5: 'OHH....HHO', 6: '.OH....HO.', 7: '.OH....HO.', 8: '..O....O..' },
    up: { 1: '..O.OO.O..', 2: '.OHOHHOHO.', 3: 'OHHHHHHHHO', 4: 'OHHHHHHHHO', 5: 'OHHHHHHHHO', 6: 'OHHHHHHHHO', 7: '.OHHHHHHO.', 8: '..OOOOOO..' },
    side: { 1: '..O.OO.O..', 2: '.OHOHHOHO.', 3: 'OHHHHHHHO.', 4: 'OHHHH.....', 5: 'OHHH......', 6: 'OHHO......', 7: '.OO.......' },
  },
  wavy: {
    down: { 1: '...OOOO...', 2: '..OHHHHO..', 3: '.OHHHHHHO.', 4: 'OHHHHHHHHO', 5: 'OHH....HHO', 6: 'OH......HO', 7: 'OH......HO', 8: 'OHO....OHO', 9: '.O......O.' },
    up: { 1: '...OOOO...', 2: '..OHHHHO..', 3: '.OHHHHHHO.', 4: 'OHHHHHHHHO', 5: 'OHHHHHHHHO', 6: 'OHHHHHHHHO', 7: 'OHHHHHHHHO', 8: 'OHHHHHHHHO', 9: '.OOOOOOOO.' },
    side: { 1: '...OOOO...', 2: '..OHHHHO..', 3: '.OHHHHHHO.', 4: 'OHHHH.....', 5: 'OHHH......', 6: 'OHH.......', 7: 'OHH.......', 8: 'OHHO......', 9: '.OO.......' },
  },
};

const FACIAL: Record<FacialHair, Record<'down' | 'side', Mask>> = {
  none: { down: {}, side: {} },
  stubble: { down: { 7: '..D.DD.D..', 8: '...DDDD...' }, side: { 7: '.....D.D..', 8: '....DDD...' } },
  mustache: { down: { 7: '...HHHH...' }, side: { 7: '......HH..' } },
  beard: { down: { 7: '.OHHHHHHO.', 8: '..OHHHHO..' }, side: { 7: '....HHHHO.', 8: '...OHHHO..' } },
};

function mix(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

const cache = new Map<string, HTMLCanvasElement>();

export function avatarSprite(look: Look, dir: Dir, frame: number): HTMLCanvasElement {
  const key = `${JSON.stringify(look)}|${dir}|${frame}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const view = dir === 'left' || dir === 'right' ? 'side' : dir;
  const rows = BASE[view].slice();
  const legs = view === 'side' ? LEGS_SIDE[frame % 2] : LEGS_FRONT[frame % 3];
  rows.push(...legs);

  const grid = rows.map((r) => r.split(''));
  const apply = (m: Mask) => {
    for (const [k, row] of Object.entries(m)) {
      const y = Number(k);
      if (!grid[y]) continue;
      [...row].forEach((ch, x) => {
        if (ch !== '.') grid[y][x] = ch;
      });
    }
  };
  if (view !== 'up') apply(FACIAL[look.facialHair][view === 'side' ? 'side' : 'down']);
  apply(HAIR[look.hairStyle][view]);
  if (view === 'side' && frame % 2 === 1) {
    // arm swings forward while striding
    grid[12][4] = 'T';
    grid[12][5] = 'S';
  }

  const colors: Record<string, string> = {
    O: C.outline,
    S: look.skin,
    K: mix(look.skin, '#e0607a', 0.25),
    E: look.eyes,
    H: look.hair,
    D: mix(look.skin, look.hair, 0.45),
    T: look.top,
    U: mix(look.top, C.outline, 0.25),
    P: look.bottom,
    B: look.shoes,
  };

  const [c, g] = makeCanvas(10, 18);
  grid.forEach((row, y) =>
    row.forEach((ch, x) => {
      const col = colors[ch];
      if (!col) return;
      g.fillStyle = col;
      g.fillRect(x, y, 1, 1);
    }),
  );

  let out = c;
  if (dir === 'left') {
    const [m, mg] = makeCanvas(10, 18);
    mg.translate(10, 0);
    mg.scale(-1, 1);
    mg.drawImage(c, 0, 0);
    out = m;
  }
  cache.set(key, out);
  return out;
}

export const DEFAULT_LOOKS: [Look, Look] = [
  {
    skin: SKIN_TONES[1],
    hair: HAIR_COLORS[1],
    hairStyle: 'short',
    eyes: EYE_COLORS[1],
    facialHair: 'stubble',
    top: C.teal,
    bottom: '#3f4a6b',
    shoes: C.outline,
  },
  {
    skin: SKIN_TONES[2],
    hair: HAIR_COLORS[3],
    hairStyle: 'wavy',
    eyes: EYE_COLORS[2],
    facialHair: 'none',
    top: C.coral,
    bottom: '#f5e8cc',
    shoes: C.redDark,
  },
];
