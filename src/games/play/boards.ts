// The arcade's board games: memory match, sea battle, word duel, the shared
// jigsaw, our island, and the escape room.

import { LOCKS } from '../../shared/escape';
import { esc } from '../base';
import { type Any, type Ctx, type Game } from './core';

const again = (label = 'Play again →') => `<button class="btn primary" data-next>${label}</button>`;
const nextWire = (c: Ctx) => c.on('[data-next]', () => c.next());
const turnLine = (c: Ctx, mine: boolean, first = false) => `<p class="ar-status">${mine ? (first ? 'You go first!' : 'Your turn!') : `${c.their}'s turn…`}</p>`;

// ---------- memory match ----------

const FACES = ['🐚', '⭐', '🍓', '🦀', '🌙', '⛵', '🍦', '🌺'];
const memory: Game = {
  kind: 'memory', name: 'Memory match', icon: '🃏', blurb: 'Find the pairs. A match means go again.', cat: 'play', poll: 2500,
  html(c) {
    const g = c.g;
    const mine = g.found.filter((f: string) => f === c.me).length / 2;
    const theirs = g.found.filter((f: string) => f === c.them).length / 2;
    const myTurn = !g.over && g.turn === c.me;
    const cards = (g.faces as (number | null)[])
      .map((f, i) => {
        const open = f != null;
        const can = myTurn && !g.found[i] && !(g.flip.length < 2 && g.flip.includes(i));
        return `<button class="mm-card ${open ? 'open' : ''} ${g.found[i] ? `got p-${g.found[i]}` : ''}" ${can ? `data-flip="${i}"` : 'disabled'} aria-label="${open ? FACES[f!] : 'A face-down card'}">
          <span class="mm-in"><i class="mm-back">?</i><i class="mm-face">${open ? FACES[f!] : ''}</i></span></button>`;
      })
      .join('');
    return `
      ${g.over ? `<p class="ar-status win">${mine > theirs ? 'You win! 🎉' : mine < theirs ? `${c.their} wins 🏆` : "It's a draw! 🤝"}</p>` : turnLine(c, myTurn)}
      <div class="mm-board">${cards}</div>
      <p class="tiny muted"><span class="ar-key c4 p-${c.me}"></span> You ${mine} · <span class="ar-key c4 p-${c.them}"></span> ${c.their} ${theirs}</p>
      ${g.over ? again() : ''}`;
  },
  wire(c) {
    c.on('[data-flip]', (el) => c.send('flip', { i: Number(el.dataset.flip) }));
    nextWire(c);
  },
};

// ---------- sea battle ----------

const GRID = 6;
const SHIPS = [3, 2, 2, 1];
function randomFleet(): number[][] {
  for (;;) {
    const taken = new Set<number>();
    const out: number[][] = [];
    for (const len of SHIPS) {
      let cells: number[] = [];
      for (let t = 0; t < 60; t++) {
        const flat = Math.random() < 0.5;
        const r = Math.floor(Math.random() * (flat ? GRID : GRID - len + 1));
        const col = Math.floor(Math.random() * (flat ? GRID - len + 1 : GRID));
        cells = Array.from({ length: len }, (_, k) => (flat ? r * GRID + col + k : (r + k) * GRID + col));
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
const battle: Game = {
  kind: 'battle', name: 'Sea battle', icon: '🚢', blurb: 'Hide your boats. Find theirs.', cat: 'play', poll: 2500,
  html(c) {
    const g = c.g;
    const sea = (cells: (i: number) => string, cls: string) => `<div class="sb-sea ${cls}">${Array.from({ length: GRID * GRID }, (_, i) => cells(i)).join('')}</div>`;
    if (!g.ready.me) {
      const fleet: number[][] = (c.ui.fleet ??= randomFleet());
      const set = new Set(fleet.flat());
      return `
        <p class="muted">These are your boats. Shuffle until you like where they hide.</p>
        ${sea((i) => `<i class="${set.has(i) ? 'boat' : ''}"></i>`, 'mine big')}
        <div class="du-opts two"><button class="du-opt" data-shuffle>🔀 Shuffle</button><button class="du-opt go" data-place>⚓ Ready!</button></div>
        <p class="tiny muted">${g.ready.them ? `${c.their} is ready and waiting.` : `${c.their} hasn't set up yet.`}</p>`;
    }
    const mineBoats = new Set((g.fleet as number[][]).flat());
    const atMe = new Map<number, boolean>((g.theirs as Any[]).map((s) => [s.c, s.hit]));
    const mySea = sea((i) => `<i class="${mineBoats.has(i) ? 'boat' : ''} ${atMe.has(i) ? (atMe.get(i) ? 'hit' : 'miss') : ''}"></i>`, 'mine');
    if (!g.ready.them) return `<p class="ar-status">Your boats are out!</p>${mySea}<div class="du-wait"><span>⏳</span><b>Waiting for ${c.their}</b><small>They need to set out their boats.</small></div>`;
    const shots = new Map<number, boolean>((g.mine as Any[]).map((s) => [s.c, s.hit]));
    const sunk = new Set((g.sunk as number[][]).flat());
    const myTurn = !g.over && g.turn === c.me;
    const theirSea = sea(
      (i) =>
        shots.has(i) || sunk.has(i)
          ? `<i class="${shots.get(i) ? 'hit' : shots.has(i) ? 'miss' : ''} ${sunk.has(i) ? 'sunk boat' : ''}"></i>`
          : myTurn
            ? `<button data-fire="${i}" aria-label="Fire"></button>`
            : '<i></i>',
      `theirs big ${myTurn ? 'go' : ''}`,
    );
    return `
      ${g.over ? `<p class="ar-status win">${g.winner === c.me ? 'You sank them all! 🎉' : `${c.their} sank your fleet 🏆`}</p>` : turnLine(c, myTurn)}
      <p class="lv-label">${c.their}'s sea · ${g.sunk.length} of ${SHIPS.length} sunk</p>${theirSea}
      <p class="lv-label">Your sea</p>${mySea}
      ${g.over ? again() : ''}`;
  },
  wire(c) {
    c.on('[data-shuffle]', () => {
      c.ui.fleet = randomFleet();
      c.redraw();
    });
    c.on('[data-place]', () => c.send('place', { ships: c.ui.fleet }));
    c.on('[data-fire]', (el) => c.send('fire', { cell: Number(el.dataset.fire) }));
    nextWire(c);
  },
};

// ---------- word duel ----------

const KEYS = ['qwertyuiop', 'asdfghjkl', '↵zxcvbnm⌫'];
const word: Game = {
  kind: 'word', name: 'Word duel', icon: '🔤', blurb: 'Same secret word. Fewest guesses wins.', cat: 'play',
  html(c) {
    const g = c.g;
    const cur: string = (c.ui.cur ??= '');
    const rows = Array.from({ length: 6 }, (_, r) => {
      const row = g.mine[r];
      const typing = !row && r === g.mine.length && !g.done.me;
      return `<div class="wd-row">${Array.from({ length: 5 }, (_, i) => `<i class="${row ? `m${row.m[i]} set` : typing && cur[i] ? 'typed' : ''}" style="--d:${i * 90}ms">${row ? row.w[i] : typing ? (cur[i] ?? '') : ''}</i>`).join('')}</div>`;
    }).join('');
    const best: Record<string, number> = {};
    for (const row of g.mine) [...row.w].forEach((ch: string, i: number) => (best[ch] = Math.max(best[ch] ?? -1, row.m[i])));
    const kb = KEYS.map((line) => `<div>${[...line].map((k) => `<button class="wd-key ${k.length === 1 && best[k] != null ? `m${best[k]}` : ''} ${k === '↵' || k === '⌫' ? 'wide' : ''}" data-key="${k}">${k === '↵' ? 'enter' : k}</button>`).join('')}</div>`).join('');
    const theirs = (g.theirs as Any[]).map((row) => `<div>${row.m.map((m: number, i: number) => `<i class="m${m}">${row.w ? row.w[i] : ''}</i>`).join('')}</div>`).join('');
    const score = (solved: boolean, n: number) => (solved ? n : 7);
    let end = '';
    if (g.over) {
      const a = score(g.solved.me, g.mine.length), b = score(g.solved.them, g.theirs.length);
      end = `<p class="ar-status win">${a < b ? 'You win! 🎉' : a > b ? `${c.their} wins 🏆` : "It's a draw! 🤝"}</p>${again('New word →')}`;
    } else if (g.done.me) end = `<div class="du-wait"><span>${g.solved.me ? '🎉' : '😅'}</span><b>${g.solved.me ? `Got it in ${g.mine.length}!` : 'Out of guesses'}</b><small>Waiting for ${c.their} to finish…</small></div>`;
    return `
      ${g.word ? `<p class="muted">The word was <b class="wd-word">${g.word}</b></p>` : `<p class="muted">Guess the five-letter word. ${c.their} is guessing the same one.</p>`}
      <div class="wd-grid">${rows}</div>
      ${end}
      ${g.done.me ? '' : `<div class="wd-kb">${kb}</div>`}
      <p class="lv-label">${c.their}${g.done.them ? (g.solved.them ? ` · solved in ${g.theirs.length}` : ' · out of guesses') : g.theirs.length ? ` · ${g.theirs.length} so far` : " · hasn't started"}</p>
      <div class="wd-mini">${theirs || '<small class="muted">Their guesses show here as colours.</small>'}</div>`;
  },
  wire(c) {
    const type = (k: string) => {
      const cur: string = c.ui.cur ?? '';
      if (k === '⌫') c.ui.cur = cur.slice(0, -1);
      else if (k === '↵') {
        if (cur.length < 5) return c.flash('Five letters, please');
        return c.send('guess', { word: cur }, () => (c.ui.cur = ''));
      } else if (cur.length < 5) c.ui.cur = cur + k;
      c.redraw();
    };
    c.on('[data-key]', (el) => type(el.dataset.key!));
    nextWire(c);
  },
};

// ---------- the shared jigsaw ----------

const PUZZLES = ['room-lighthouse', 'room-cinema', 'room-post', 'room-arcade', 'room-travel', 'room-upstairs'];
const jigsaw: Game = {
  kind: 'jigsaw', name: 'Shared jigsaw', icon: '🧩', blurb: 'Solve it together, from both phones.', cat: 'play', poll: 2000,
  html(c) {
    const g = c.g;
    const img = `/art/${PUZZLES[g.p % PUZZLES.length]}.webp`;
    const tiles = (g.perm as number[])
      .map((piece, i) => {
        const col = piece % 4, row = Math.floor(piece / 4);
        const y = ((0.3294 + 0.3 * row) / 1.8647) * 100;
        return `<button class="jg-tile ${piece === i ? 'home' : ''} ${c.ui.sel === i ? 'sel' : ''}" data-tile="${i}" style="background-position:${(col / 3) * 100}% ${y.toFixed(3)}%" aria-label="Piece ${i + 1}"></button>`;
      })
      .join('');
    const left = (g.perm as number[]).filter((p, i) => p !== i).length;
    return `
      <p class="muted">${g.over ? `Solved together in ${g.moves} moves! 🎉` : 'Tap two pieces to swap them. You can both move pieces at once.'}</p>
      <div class="jg-board ${g.over ? 'done' : ''}" style="--img:url(${img})">${tiles}</div>
      <p class="tiny muted">${g.over ? '' : `${left} ${left === 1 ? 'piece' : 'pieces'} to go · ${g.moves} moves`}</p>
      ${g.over ? again('Next picture →') : ''}`;
  },
  wire(c) {
    c.on('[data-tile]', (el) => {
      if (c.g.over) return;
      const i = Number(el.dataset.tile);
      if (c.ui.sel == null || c.ui.sel === i) {
        c.ui.sel = c.ui.sel === i ? null : i;
        return c.redraw();
      }
      const j = c.ui.sel;
      c.ui.sel = null;
      c.send('swap', { i, j, pi: c.g.perm[i], pj: c.g.perm[j] });
    });
    nextWire(c);
  },
};

// ---------- our island ----------

export const ISLAND = ['🌴', '🌳', '🌲', '🌺', '🌻', '🍍', '🥥', '🏠', '🏡', '🛖', '⛺', '🏰', '⛲', '🔥', '🪵', '🪨', '⛰️', '🌋', '🦀', '🐢', '🦜', '🐚', '🐕', '⛵', '🚤', '🏖️', '🎡', '💌', '❤️', '⭐'];
const island: Game = {
  kind: 'island', name: 'Build our island', icon: '🏝️', blurb: 'A little island that is all ours.', cat: 'play', poll: 3000,
  html(c) {
    const g = c.g;
    const brush: number = (c.ui.brush ??= 0);
    const cells = (g.cells as number[]).map((v, i) => `<button class="is-cell" data-cell="${i}" aria-label="Square ${i + 1}">${v >= 0 ? ISLAND[v] ?? '' : ''}</button>`).join('');
    return `
      <div class="is-name">${c.ui.naming ? `<div class="row"><input data-keep="isname" maxlength="30" placeholder="Name our island…" /><button class="btn" data-save-name>Save</button></div>` : `<b>${g.name ? esc(g.name) : 'Our island'}</b><button class="g-link" data-naming>${g.name ? 'rename' : 'give it a name'}</button>`}</div>
      <div class="is-sea"><div class="is-land">${cells}</div></div>
      <div class="is-palette"><button class="is-brush ${brush === -1 ? 'on' : ''}" data-brush="-1" aria-label="Eraser">🧽</button>${ISLAND.map((e, i) => `<button class="is-brush ${brush === i ? 'on' : ''}" data-brush="${i}">${e}</button>`).join('')}</div>
      <p class="tiny muted">Pick something, then tap the island to place it. You both build the same island.</p>`;
  },
  wire(c) {
    c.on('[data-brush]', (el) => {
      c.ui.brush = Number(el.dataset.brush);
      c.root.querySelectorAll('[data-brush]').forEach((b) => b.classList.toggle('on', b === el));
    });
    c.on('[data-cell]', (el) => {
      const i = Number(el.dataset.cell);
      const v = c.g.cells[i] === c.ui.brush ? -1 : c.ui.brush;
      // show it at once; the server catches up
      c.g.cells[i] = v;
      el.textContent = v >= 0 ? ISLAND[v] : '';
      el.classList.remove('plop');
      void el.offsetWidth;
      el.classList.add('plop');
      c.quiet('put', { i, v });
    });
    c.on('[data-naming]', () => {
      c.ui.naming = true;
      c.redraw();
    });
    c.on('[data-save-name]', () => {
      const input = c.root.querySelector<HTMLInputElement>('[data-keep="isname"]')!;
      if (!input.value.trim()) return input.focus();
      c.send('name', { name: input.value }, () => (c.ui.naming = false));
    });
  },
};

// ---------- escape the lighthouse ----------

const escape: Game = {
  kind: 'escape', name: 'Escape the lighthouse', icon: '🗝️', blurb: 'You each see half the clues. Talk!', cat: 'play', poll: 2500,
  html(c) {
    const g = c.g;
    if (g.over) {
      const mins = Math.max(1, Math.round((g.end - g.start) / 60000));
      return `<div class="du-wait"><span>🗼</span><b>You're out! The lamp is lit.</b><small>${LOCKS.length} locks, ${g.tries} wrong ${g.tries === 1 ? 'try' : 'tries'}, about ${mins} ${mins === 1 ? 'minute' : 'minutes'}.</small></div>${again('Swap sides and play again →')}`;
    }
    const lock = LOCKS[g.stage];
    const side = g.first === c.me ? 'a' : 'b';
    const code: string[] = (c.ui.code ??= []);
    if (c.ui.stage !== g.stage) {
      c.ui.stage = g.stage;
      code.length = 0;
    }
    // a wrong try empties the lock, with a little rattle
    const wrong = c.err && c.ui.sent;
    if (wrong) code.length = 0;
    c.ui.sent = false;
    return `
      <div class="st-dots">${LOCKS.map((_, i) => `<i class="${i < g.stage ? 'on' : ''}"></i>`).join('')}</div>
      <p class="lv-label">Lock ${g.stage + 1} of ${LOCKS.length} · ${esc(lock.title)}</p>
      <div class="es-clue"><small>Only you can see this. Tell ${c.their} what you see!</small><p>${esc(lock[side]).replace(/\n/g, '<br>')}</p></div>
      <div class="es-lock ${wrong ? 'no' : ''}">${Array.from({ length: lock.size }, (_, i) => `<i class="${code[i] ? 'set' : ''}">${code[i] ?? ''}</i>`).join('')}</div>
      <div class="es-keys">${lock.keys.map((k) => `<button class="es-key" data-k="${k}">${k}</button>`).join('')}<button class="es-key back" data-k="back" aria-label="Delete">⌫</button></div>
      ${c.err ? `<p class="g-err">${esc(c.err)}</p>` : ''}
      <button class="btn primary" data-try ${code.length === lock.size ? '' : 'disabled'}>Try the lock 🔓</button>
      ${g.tries > 1 ? `<details class="g-past" data-id="hint${g.stage}"><summary>Stuck? A little hint</summary><p class="muted">${esc(lock.hint)}</p></details>` : ''}
      <p class="tiny muted">Either of you can open the lock. Best played side by side or on a call.</p>`;
  },
  wire(c) {
    c.on('[data-k]', (el) => {
      const lock = LOCKS[c.g.stage];
      if (el.dataset.k === 'back') c.ui.code.pop();
      else if (c.ui.code.length < lock.size) c.ui.code.push(el.dataset.k);
      c.redraw();
    });
    c.on('[data-try]', () => ((c.ui.sent = true), c.send('try', { stage: c.g.stage, code: c.ui.code }, () => (c.ui.code = []))));
    nextWire(c);
  },
};

export const BOARD_GAMES: Game[] = [memory, battle, word, jigsaw, island, escape];
