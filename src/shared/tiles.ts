// Tile rummy: numbered tiles in four colours, laid down in runs and sets.
// The rules live here so the phone and the server agree on what counts.

/** tiles 0..103 are numbers 1..13 in four colours, twice over; 104 and 105 are the wild stars */
export const TILES = 106;
export const WILD = 104;
export const isWild = (t: number) => t >= WILD;
export const num = (t: number) => (t % 13) + 1;
export const col = (t: number) => Math.floor(t / 13) % 4;
/** what a tile left in your hand costs you at the end */
export const cost = (t: number) => (isWild(t) ? 30 : num(t));
export const FIRST_MOVE = 30;

export type Group = { tiles: number[]; points: number; kind: 'run' | 'set' };

/** put a handful of tiles in order as a run or a set; null if they are neither */
export function arrange(g: number[]): Group | null {
  const real = g.filter((t) => !isWild(t));
  const wilds = g.filter(isWild);
  if (g.length < 3 || !real.length) return null;
  let best: Group | null = null;
  // a set: the same number in different colours
  if (g.length <= 4 && real.every((t) => num(t) === num(real[0])) && new Set(real.map(col)).size === real.length)
    best = { tiles: [...real.sort((a, b) => col(a) - col(b)), ...wilds], points: num(real[0]) * g.length, kind: 'set' };
  // a run: one colour, numbers in a row
  const sorted = [...real].sort((a, b) => num(a) - num(b));
  const one = sorted.every((t) => col(t) === col(sorted[0])) && sorted.every((t, i) => !i || num(t) > num(sorted[i - 1]));
  if (one && g.length <= 13) {
    const lo = num(sorted[0]), hi = num(sorted[sorted.length - 1]);
    const spare = wilds.length - (hi - lo + 1 - sorted.length);
    if (spare >= 0) {
      // spare stars go on the high end while there is room, then the low end
      const up = Math.min(spare, 13 - hi);
      const start = lo - (spare - up);
      if (start >= 1) {
        const w = [...wilds];
        const tiles: number[] = [];
        let points = 0;
        for (let v = start; v < start + g.length; v++) {
          tiles.push(sorted.find((t) => num(t) === v) ?? w.pop()!);
          points += v;
        }
        if (!best || points > best.points) best = { tiles, points, kind: 'run' };
      }
    }
  }
  return best;
}

/** your rack, tidied: by colour then number, or by number then colour */
export function sortRack(rack: number[], by: 'colour' | 'number') {
  const key = (t: number) => (isWild(t) ? 9999 : by === 'colour' ? col(t) * 100 + num(t) : num(t) * 10 + col(t));
  return [...rack].sort((a, b) => key(a) - key(b) || a - b);
}
