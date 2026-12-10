// Sea battle. You each hide five boats on a 7 by 7 sea (drag a boat to move it,
// tap it to turn it), then take turns dropping bombs on the other one's sea.
// A bomb whistles down, then it is either a splash or an explosion and a fire.

import { type Any, type Ctx, type Game } from './core';

const GRID = 7;
const SHIPS = [4, 3, 3, 2, 2];
const NAMES = ['ferry', 'yacht', 'trawler', 'tugboat', 'rowing boat'];
const boat = (k: number) => `/art/boats/${k}.webp`;

const shape = (cells: number[]) => ({ col: cells[0] % GRID, row: Math.floor(cells[0] / GRID), vert: cells.length > 1 && cells[1] - cells[0] === GRID, n: cells.length });
const cellsOf = (col: number, row: number, vert: boolean, n: number) => Array.from({ length: n }, (_, k) => (vert ? (row + k) * GRID + col : row * GRID + col + k));

function randomFleet(): number[][] {
  for (;;) {
    const taken = new Set<number>();
    const out: number[][] = [];
    for (const len of SHIPS) {
      let cells: number[] = [];
      for (let t = 0; t < 80; t++) {
        const vert = Math.random() < 0.5;
        const row = Math.floor(Math.random() * (vert ? GRID - len + 1 : GRID));
        const col = Math.floor(Math.random() * (vert ? GRID : GRID - len + 1));
        cells = cellsOf(col, row, vert, len);
        if (cells.every((x) => !taken.has(x))) break;
        cells = [];
      }
      if (!cells.length) break;
      cells.forEach((x) => taken.add(x));
      out.push(cells);
    }
    if (out.length === SHIPS.length) return out;
  }
}

const shipHtml = (cells: number[], k: number, cls = '') => {
  const s = shape(cells);
  return `<div class="sb-ship ${s.vert ? 'v' : ''} ${cls}" data-ship="${k}" style="--c:${s.col};--r:${s.row};--n:${s.n}"><img src="${boat(k)}" alt="" draggable="false"></div>`;
};
const SPARKS = Array.from({ length: 10 }, (_, i) => `<b style="--a:${i * 36 + 8}deg;--d:${28 + (i % 3) * 12}px"></b>`).join('');
const mark = (i: number, hit: boolean, fresh: boolean) =>
  `<span class="sb-mark ${hit ? 'hit' : 'miss'} ${fresh ? 'new' : ''}" style="--c:${i % GRID};--r:${Math.floor(i / GRID)}">${hit ? `<i class="sb-fire"></i><i class="sb-smoke"></i>${fresh ? `<i class="sb-flash"></i>${SPARKS}` : ''}` : `<i class="sb-ring"></i>${fresh ? '<i class="sb-ring two"></i><i class="sb-drops"></i>' : ''}`}</span>`;
const WAVES = '<div class="sb-waves"></div><div class="sb-waves two"></div><div class="sb-lines"></div>';

export const battle: Game = {
  kind: 'battle', name: 'Sea battle', icon: '🚢', blurb: 'Hide your fleet. Sink theirs.', cat: 'play', poll: 2500, bare: true,
  html(c) {
    const g = c.g;
    const head = (line: string, sub = '') => `<div class="sb-head"><span>⚓</span><div><b>${line}</b>${sub ? `<small>${sub}</small>` : ''}</div></div>`;
    if (!g.ready.me) {
      const fleet: number[][] = (c.ui.fleet ??= randomFleet());
      return `
        ${head('Hide your fleet', `Drag a boat to move it. Tap it to turn it. A hit earns another go.`)}
        <div class="sb-board placing" data-board>${WAVES}${fleet.map((cells, k) => shipHtml(cells, k, 'live')).join('')}</div>
        <div class="sb-acts"><button class="sb-btn" data-shuffle>🔀 Shuffle</button><button class="sb-btn go" data-place>Ready for battle ⚓</button></div>
        <p class="sb-note">${g.ready.them ? `${c.their} is ready and waiting.` : `${c.their} hasn't set up yet.`}</p>`;
    }
    const fleet: number[][] = g.fleet;
    const atMe: { c: number; hit: boolean }[] = g.theirs;
    const myShots: { c: number; hit: boolean }[] = g.mine;
    // what is new since we last drew gets its splash or explosion
    const seen = (c.ui.seen ??= { mine: new Set(myShots.map((s) => s.c)), theirs: new Set(atMe.map((s) => s.c)), sunk: g.sunk.length });
    const freshIn = atMe.filter((s) => !seen.theirs.has(s.c));
    if (freshIn.length) {
      const s = freshIn[freshIn.length - 1];
      const k = fleet.findIndex((cells) => cells.includes(s.c));
      const down = k >= 0 && fleet[k].every((x) => atMe.some((t) => t.c === x));
      c.ui.note = s.hit ? (down ? `${c.their} sank your ${NAMES[k]}! They go again.` : `${c.their} hit your ${NAMES[k]}! They go again.`) : `${c.their} missed. Phew!`;
    } else if (g.sunk.length > seen.sunk && !g.over) c.ui.note = `You sank their ${NAMES[g.sunk[g.sunk.length - 1].k]}! Go again 🔥`;
    else if (myShots.some((s) => !seen.mine.has(s.c))) c.ui.note = myShots[myShots.length - 1].hit ? 'A hit! Go again 🔥' : 'Splash. Nothing there.';
    const own = `<div class="sb-board own" data-own>${WAVES}${fleet.map((cells, k) => shipHtml(cells, k, cells.every((x) => atMe.some((t) => t.c === x)) ? 'wreck' : '')).join('')}${atMe.map((s) => mark(s.c, s.hit, !seen.theirs.has(s.c))).join('')}</div>`;
    if (!g.ready.them) return `${head('Your fleet is out', `Waiting for ${c.their} to hide theirs.`)}${own.replace('sb-board own', 'sb-board own big')}`;
    const myTurn = !g.over && g.turn === c.me;
    const shot = new Set(myShots.map((s) => s.c));
    const sunkK = new Set<number>((g.sunk as Any[]).map((s) => s.k));
    const target = `
      <div class="sb-board target ${myTurn ? 'go' : ''}" data-board>${WAVES}
        ${(g.sunk as Any[]).map((s) => shipHtml(s.cells, s.k, 'wreck')).join('')}
        ${myShots.map((s) => mark(s.c, s.hit, !seen.mine.has(s.c))).join('')}
        ${myTurn ? `<div class="sb-cells">${Array.from({ length: GRID * GRID }, (_, i) => (shot.has(i) ? '<i></i>' : `<button data-fire="${i}" aria-label="Drop a bomb on row ${Math.floor(i / GRID) + 1}, column ${(i % GRID) + 1}"></button>`)).join('')}</div>` : ''}
      </div>`;
    const title = g.over ? (g.winner === c.me ? 'You sank them all! 🎉' : `${c.their} sank your fleet 🏆`) : myTurn ? 'Your turn: drop a bomb' : `${c.their} is taking aim…`;
    return `
      ${g.over ? `<p class="ar-status win">${title}</p>` : head(title, c.ui.note ?? `Find ${c.their}'s five boats.`)}
      <div class="sb-fleet" aria-label="${sunkK.size} of ${SHIPS.length} sunk">${SHIPS.map((_, k) => `<img src="${boat(k)}" class="${sunkK.has(k) ? 'down' : ''}" alt="">`).join('')}</div>
      ${target}
      <p class="sb-label">Your fleet</p>
      ${own}
      ${g.over ? '<button class="sb-btn go wide" data-next>Play again →</button>' : ''}`;
  },
  wire(c) {
    const g = c.g;
    // anything new has now been shown once
    if (c.ui.seen) {
      (g.mine as Any[]).forEach((s) => c.ui.seen.mine.add(s.c));
      (g.theirs as Any[]).forEach((s) => c.ui.seen.theirs.add(s.c));
      c.ui.seen.sunk = g.sunk.length;
    }
    const board = c.root.querySelector<HTMLElement>('[data-board]');
    // a hit shakes the sea
    c.root.querySelectorAll<HTMLElement>('.sb-mark.hit.new').forEach((m) => {
      const b = m.closest<HTMLElement>('.sb-board')!;
      b.classList.add('shake');
      setTimeout(() => b.classList.remove('shake'), 500);
    });
    c.on('[data-next]', () => c.next());
    c.on('[data-shuffle]', () => {
      c.ui.fleet = randomFleet();
      c.redraw();
    });
    c.on('[data-place]', () => c.send('place', { ships: c.ui.fleet }));
    c.on('[data-fire]', (el) => {
      if (!board || board.dataset.busy) return;
      board.dataset.busy = '1';
      const i = Number(el.dataset.fire);
      const bomb = document.createElement('span');
      bomb.className = 'sb-bomb';
      bomb.style.setProperty('--c', String(i % GRID));
      bomb.style.setProperty('--r', String(Math.floor(i / GRID)));
      bomb.innerHTML = '<i></i>';
      board.appendChild(bomb);
      setTimeout(() => c.send('fire', { cell: i }), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 560);
    });

    // ----- setting out the fleet: drag to move, tap to turn -----
    if (!board || !board.classList.contains("placing")) return;
    const fleet: number[][] = c.ui.fleet;
    const free = (k: number, cells: number[]) => cells.every((x) => !fleet.some((other, j) => j !== k && other.includes(x)));
    const put = (el: HTMLElement, col: number, row: number, vert: boolean) => {
      el.style.setProperty('--c', String(col));
      el.style.setProperty('--r', String(row));
      el.classList.toggle('v', vert);
    };
    board.querySelectorAll<HTMLElement>('[data-ship]').forEach((el) => {
      const k = Number(el.dataset.ship);
      const n = SHIPS[k];
      let drag: { x: number; y: number; col: number; row: number; moved: boolean; to: [number, number] } | null = null;
      el.addEventListener('pointerdown', (e) => {
        const s = shape(fleet[k]);
        drag = { x: e.clientX, y: e.clientY, col: s.col, row: s.row, moved: false, to: [s.col, s.row] };
        el.setPointerCapture(e.pointerId);
        el.classList.add('held');
      });
      el.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const u = board.clientWidth / GRID;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.hypot(dx, dy) > 7) drag.moved = true;
        if (!drag.moved) return;
        const vert = shape(fleet[k]).vert;
        const col = Math.max(0, Math.min(GRID - (vert ? 1 : n), drag.col + Math.round(dx / u)));
        const row = Math.max(0, Math.min(GRID - (vert ? n : 1), drag.row + Math.round(dy / u)));
        drag.to = [col, row];
        put(el, col, row, vert);
        el.classList.toggle('bad', !free(k, cellsOf(col, row, vert, n)));
      });
      const drop = () => {
        if (!drag) return;
        const s = shape(fleet[k]);
        const d = drag;
        drag = null;
        el.classList.remove('held', 'bad');
        if (d.moved) {
          const cells = cellsOf(d.to[0], d.to[1], s.vert, n);
          if (free(k, cells)) fleet[k] = cells;
          else put(el, s.col, s.row, s.vert);
          return;
        }
        // a tap turns the boat, nudging it back onto the sea if it would stick out
        const vert = !s.vert;
        for (const back of [0, 1, 2, 3]) {
          const col = vert ? s.col : Math.max(0, Math.min(GRID - n, s.col - back));
          const row = vert ? Math.max(0, Math.min(GRID - n, s.row - back)) : s.row;
          const cells = cellsOf(col, row, vert, n);
          if (free(k, cells)) {
            fleet[k] = cells;
            put(el, col, row, vert);
            return;
          }
        }
        el.classList.add('nope');
        setTimeout(() => el.classList.remove('nope'), 320);
      };
      el.addEventListener('pointerup', drop);
      el.addEventListener('pointercancel', drop);
    });
  },
};
