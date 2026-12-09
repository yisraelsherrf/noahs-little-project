// Escape the lighthouse: a little co-op escape room. Each of you sees a
// different half of every puzzle, so you have to talk to get out.
// `a` is what the first of you sees, `b` what the other sees.

export interface Lock {
  title: string;
  a: string;
  b: string;
  /** what the lock looks like: how many symbols, and which you can pick from */
  keys: string[];
  size: number;
  code: string[];
  hint: string;
}

export const LOCKS: Lock[] = [
  {
    title: 'The front door',
    a: 'A note is pinned to your side of the door:\n\n“The keeper counted what he loved, in this order:\n🐚 shells, ⭐ stars, 🕯️ candles, ⚓ anchors.”',
    b: 'You are looking at a dusty shelf. On it you count:\n\n⭐⭐⭐⭐⭐⭐⭐\n🕯️🕯️\n🐚🐚🐚🐚\n⚓⚓⚓⚓⚓⚓⚓⚓⚓',
    keys: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
    size: 4,
    code: ['4', '7', '2', '9'],
    hint: 'One of you knows the order, the other can count.',
  },
  {
    title: 'The signal lamp',
    a: 'The lamp flashes a pattern, over and over:\n\nlong · short · short · long\nshort · short\nlong · long · long\nshort',
    b: 'A brass plate under the lamp reads:\n\nshort = 🌊\nshort · short = 🐟\nlong · long · long = 🌙\nlong · short · short · long = ⛵\nlong · short = 🦀',
    keys: ['🌊', '🐟', '🌙', '⛵', '🦀'],
    size: 4,
    code: ['⛵', '🐟', '🌙', '🌊'],
    hint: 'Read each line of flashes out loud, one at a time.',
  },
  {
    title: 'The keeper’s chest',
    a: 'Four painted tiles are stuck to the lid, left to right:\n\n🟥 🟦 🟨 🟩\n\nUnder them, scratched in the wood: “last comes first”.',
    b: 'Inside your pocket is a torn page:\n\n🟩 = N\n🟨 = E\n🟦 = S\n🟥 = W\n\n“Turn the dial the way the wind goes.”',
    keys: ['N', 'E', 'S', 'W'],
    size: 4,
    code: ['N', 'E', 'S', 'W'],
    hint: '“Last comes first” means read the tiles from right to left.',
  },
  {
    title: 'The spiral stairs',
    a: 'A riddle is carved into the first step:\n\n“Take the steps I have (your friend knows),\nhalve them,\nthen add the number of legs on a crab.”',
    b: 'You counted the stairs on the way up: 48 steps.\n\nA crab painted on the wall is missing two of its legs. It should have ten.',
    keys: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
    size: 2,
    code: ['3', '4'],
    hint: 'A whole crab has ten legs, whatever the painting shows.',
  },
  {
    title: 'The lamp room',
    a: 'The big lamp needs its four lenses back, in the right order.\n\nYou can see the empty holders are labelled:\nDAWN, NOON, DUSK, NIGHT.',
    b: 'The keeper’s diary, last page:\n\n“At noon the light is ☀️.\nNight belongs to ⭐.\nDusk is the colour of 🔥.\nAnd dawn, always, is 🌸.”',
    keys: ['☀️', '⭐', '🔥', '🌸'],
    size: 4,
    code: ['🌸', '☀️', '🔥', '⭐'],
    hint: 'Match each time of day to its picture, in the order on the holders.',
  },
];
