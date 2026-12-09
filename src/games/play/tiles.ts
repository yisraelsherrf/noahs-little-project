// Tile rummy: lay your numbered tiles down in runs and sets, rearrange the
// table as you like, and be the first with an empty rack.

import { arrange, col, cost, FIRST_MOVE, isWild, num, sortRack } from '../../shared/tiles';
import type { Ctx, Game } from './core';

type Work = { table: number[][]; rack: number[]; at: number };

const tile = (t: number, cls = '', attr = '') =>
  `<button class="tr-tile ${isWild(t) ? 'wild' : `c${col(t)}`} ${cls}" ${attr} aria-label="${isWild(t) ? 'Wild star' : `${['Red', 'Blue', 'Yellow', 'Green'][col(t)]} ${num(t)}`}"><b>${isWild(t) ? '★' : num(t)}</b></button>`;

/** this turn's workbench: the table and your rack as you've moved them so far */
function work(c: Ctx): Work {
  const w = c.ui.work as Work | undefined;
  if (w && w.at === c.g.moves) return w;
  c.ui.sel = [];
  return (c.ui.work = { table: (c.g.table as number[][]).map((g) => [...g]), rack: [...c.g.rack], at: c.g.moves });
}

const left = (ends: number) => {
  const n = Math.max(0, Math.ceil((ends - Date.now()) / 1000));
  return `⏱ ${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
};

// one ticking clock for whichever table is open
let tick: number | null = null;
let now: { ui: Ctx['ui']; root: HTMLElement } | null = null;

export const tiles: Game = {
  kind: 'tiles', name: 'Tile rummy', icon: '🔢', blurb: 'Runs and sets. First to empty their rack wins.', cat: 'play', poll: 2500,
  html(c) {
    const g = c.g;
    const mine = !g.over && g.turn === c.me;
    const w = work(c);
    const sel: number[] = (c.ui.sel ??= []);
    const by: 'colour' | 'number' = (c.ui.by ??= 'colour');
    const started = new Set<number>(g.rack);
    const placed = w.table.flat().filter((t) => started.has(t));
    const fresh = new Set<number>(mine ? placed : g.last);
    const groups = w.table.map((gr, i) => {
      const ok = arrange(gr);
      return `<div class="tr-group ${ok ? '' : 'bad'}" ${mine && sel.length ? `data-into="${i}"` : ''}>${(ok?.tiles ?? gr)
        .map((t) => tile(t, `${sel.includes(t) ? 'sel' : ''} ${fresh.has(t) ? 'new' : ''}`, mine ? `data-t="${t}"` : 'disabled'))
        .join('')}</div>`;
    });
    const allOk = w.table.every((gr) => arrange(gr));
    // the first move has to be worth thirty, from your own tiles
    const points = w.table.reduce((n, gr) => n + (gr.every((t) => started.has(t)) ? (arrange(gr)?.points ?? 0) : 0), 0);
    const need = !g.melded && placed.length ? points < FIRST_MOVE : false;
    const canBack = sel.length > 0 && sel.every((t) => started.has(t)) && sel.some((t) => !w.rack.includes(t));
    let status: string;
    if (g.over) {
      status = `<p class="ar-status win">${g.winner === c.me ? 'You win! 🎉' : g.winner === 'draw' ? "It's a draw! 🤝" : `${c.their} wins 🏆`}</p>`;
    } else status = `<p class="ar-status">${mine ? (g.moves ? 'Your turn!' : 'You go first!') : `${c.their}'s turn…`}</p>`;
    const hint = !mine
      ? ''
      : !placed.length
        ? g.melded
          ? 'Tap tiles to pick them up, then tap where they go.'
          : `Your first move needs ${FIRST_MOVE} points from your own tiles.`
        : !allOk
          ? 'A group in red is not a run or a set yet.'
          : need
            ? `${points} of ${FIRST_MOVE} points for your first move.`
            : 'Looks good. End your turn when you are ready.';
    // the turn clock: one minute, and thirty seconds more if you ask
    c.ui.ends = g.over ? null : g.ends;
    c.ui.mine = mine;
    const clock = !g.over && g.ends ? `<p class="tr-clock ${mine ? '' : 'theirs'}"><span class="tr-time" aria-live="off">${left(g.ends)}</span>${mine && g.more ? '<button class="g-pill" data-more>+30s</button>' : ''}</p>` : '';
    return `
      ${status}
      ${clock}
      <p class="tiny muted tr-count">${c.their}: ${g.theirCount} ${g.theirCount === 1 ? 'tile' : 'tiles'} · ${g.pool} in the bag</p>
      <div class="tr-table ${w.table.length ? '' : 'empty'}">
        ${groups.join('') || '<p class="tiny">The table is empty. Runs are numbers in a row in one colour. Sets are one number in different colours.</p>'}
        ${mine && sel.length ? '<button class="tr-new" data-into="new">＋ New group</button>' : ''}
      </div>
      ${mine ? `<p class="tiny muted tr-hint">${hint}</p>` : ''}
      ${
        g.over
          ? `${g.theirs?.length ? `<p class="lv-label">${c.their} was left with ${(g.theirs as number[]).reduce((n, t) => n + cost(t), 0)} points</p><div class="tr-rack small">${sortRack(g.theirs, 'colour').map((t) => tile(t, '', 'disabled')).join('')}</div>` : ''}
             <button class="btn primary" data-next>Play again →</button>`
          : `<div class="tr-rack ${canBack ? 'drop' : ''}" ${canBack ? 'data-into="rack"' : ''}>${sortRack(w.rack, by).map((t) => tile(t, sel.includes(t) ? 'sel' : '', mine ? `data-t="${t}"` : 'disabled')).join('')}${canBack ? '<span class="tr-back">↓ Back to my rack</span>' : ''}</div>
             <div class="tr-bar">
               <button class="g-pill" data-by>${by === 'colour' ? 'Sort 1 2 3' : 'Sort by colour'}</button>
               ${mine && placed.length ? '<button class="g-pill" data-reset>↩ Start over</button>' : ''}
               <span></span>
               ${mine ? (placed.length ? `<button class="btn primary" data-play ${allOk && !need ? '' : 'disabled'}>End turn</button>` : `<button class="btn primary" data-draw>${g.pool ? 'Draw a tile' : 'Pass'}</button>`) : ''}
             </div>`
      }
      <details class="g-past" data-id="tr-rules"><summary>How to play</summary><p class="muted">Lay tiles down in groups of three or more: a <b>run</b> (4 5 6 in one colour) or a <b>set</b> (the same number in different colours). The ★ stands in for any tile. Your first move must add up to ${FIRST_MOVE} from your own tiles. After that you may add to groups on the table and break them up to make new ones, as long as every group is still a run or a set when you end your turn. Can't move? Draw a tile. Each turn has one minute, with 30 seconds more if you ask. When time runs out you draw a tile. First to empty their rack wins.</p></details>`;
  },
  wire(c) {
    const g = c.g;
    const w = work(c);
    const sel: number[] = c.ui.sel;
    c.on('[data-next]', () => c.next());
    now = { ui: c.ui, root: c.root };
    tick ??= window.setInterval(() => {
      const { ui, root } = now!;
      if (!root.isConnected) {
        window.clearInterval(tick!);
        tick = null;
        return;
      }
      const el = root.querySelector<HTMLElement>('.tr-time');
      if (!el || !ui.ends) return;
      el.textContent = left(ui.ends);
      const secs = (ui.ends - Date.now()) / 1000;
      el.parentElement!.classList.toggle('low', secs <= 10);
      // out of time: the turn becomes a draw
      if (ui.mine && secs <= 0 && ui.out !== ui.ends) {
        ui.out = ui.ends;
        ui.timeUp?.();
      }
    }, 250);
    c.ui.timeUp = () => {
      c.flash("Time's up! You drew a tile");
      c.send('draw');
    };
    c.on('[data-more]', () => c.send('more'));
    c.on('[data-by]', () => {
      c.ui.by = c.ui.by === 'colour' ? 'number' : 'colour';
      c.redraw();
    });
    if (g.over || g.turn !== c.me) return;
    c.on('[data-t]', (el, e) => {
      e.stopPropagation();
      const t = Number(el.dataset.t);
      const i = sel.indexOf(t);
      if (i >= 0) sel.splice(i, 1);
      else {
        // picking up a whole different place? start the handful again
        sel.push(t);
      }
      c.redraw();
    });
    c.on('[data-into]', (el) => {
      if (!sel.length) return;
      const into = el.dataset.into!;
      const target = into === 'new' || into === 'rack' ? null : w.table[Number(into)];
      w.table = w.table.map((gr) => (gr === target ? gr : gr.filter((t) => !sel.includes(t))));
      w.rack = w.rack.filter((t) => !sel.includes(t));
      if (into === 'rack') w.rack.push(...sel);
      else if (target) target.push(...sel.filter((t) => !target.includes(t)));
      else w.table.push([...sel]);
      w.table = w.table.filter((gr) => gr.length);
      sel.length = 0;
      c.redraw();
    });
    c.on('[data-reset]', () => {
      c.ui.work = null;
      c.redraw();
    });
    c.on('[data-draw]', () => c.send('draw'));
    c.on('[data-play]', () => c.send('play', { table: w.table }));
  },
};
