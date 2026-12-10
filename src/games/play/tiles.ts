// Tile rummy: lay your numbered tiles down in runs and sets, rearrange the
// table as you like, and be the first with an empty rack.
//
// Tiles can be tapped (pick up, then tap where they go) or dragged. Your rack
// keeps the order you put it in. Each colour also has its own shape, so the
// tiles can be told apart without relying on colour alone.

import { arrange, col, cost, FIRST_MOVE, isWild, num, sortRack } from '../../shared/tiles';
import type { Ctx, Game } from './core';

type Work = { table: number[][]; rack: number[]; at: number };

const COLOURS = ['Red', 'Blue', 'Orange', 'Black'];
/** a shape for each colour, so colour is never the only clue */
const SHAPES = ['●', '■', '▲', '◆'];

const tile = (t: number, cls = '', attr = '') =>
  `<button class="tr-tile ${isWild(t) ? 'wild' : `c${col(t)}`} ${cls}" ${attr} aria-label="${isWild(t) ? 'Wild star' : `${COLOURS[col(t)]} ${num(t)}`}"><b>${isWild(t) ? '★' : num(t)}</b>${isWild(t) ? '' : `<i>${SHAPES[col(t)]}</i>`}</button>`;

/** this turn's workbench: the table and your rack as you've moved them so far */
function work(c: Ctx): Work {
  const w = c.ui.work as Work | undefined;
  if (w && w.at === c.g.moves) return w;
  c.ui.sel = [];
  c.ui.hist = [];
  return (c.ui.work = { table: (c.g.table as number[][]).map((g) => [...g]), rack: [...c.g.rack], at: c.g.moves });
}

// ---------- your own rack order, kept on this phone for this round ----------

const ORDER_KEY = 'olw.tiles.order';
function loadOrder(id: number): number[] {
  try {
    const o = JSON.parse(localStorage.getItem(ORDER_KEY) ?? 'null');
    return o && o.id === id && Array.isArray(o.order) ? o.order : [];
  } catch {
    return [];
  }
}
function saveOrder(id: number, order: number[]) {
  try {
    localStorage.setItem(ORDER_KEY, JSON.stringify({ id, order }));
  } catch {
    /* private mode: the order just lasts while the page is open */
  }
}
/** the rack in your order: tiles you've placed before keep their spot, new ones go on the end */
function inOrder(c: Ctx, rack: number[]): number[] {
  const order: number[] = (c.ui.order ??= loadOrder(c.g.id));
  const have = new Set(rack);
  const out = order.filter((t) => have.has(t));
  const known = new Set(out);
  for (const t of rack) if (!known.has(t)) out.push(t);
  // remember the new ones' places too
  for (const t of out) if (!order.includes(t)) order.push(t);
  return out;
}

// ---------- what goes down when the turn ends ----------

/**
 * the table to send: every group that is a proper run or set stays, and
 * anything that isn't goes back to your rack. Null when nothing can go down.
 */
function settle(c: Ctx, w: Work): number[][] | null {
  const orig = c.g.table as number[][];
  const started = new Set<number>(c.g.rack);
  const before = new Set(orig.flat());
  const same = (x: number[], y: number[]) => x.length === y.length && x.every((t) => y.includes(t));
  const firstOk = (table: number[][]) => {
    if (c.g.melded) return true;
    // the first move: groups of your own tiles worth thirty, the table left as it was
    let points = 0;
    for (const gr of table) {
      if (gr.every((t) => started.has(t))) points += arrange(gr)!.points;
      else if (!orig.some((o) => same(o, gr))) return false;
    }
    return points >= FIRST_MOVE;
  };
  const adds = (table: number[][]) => table.flat().some((t) => !before.has(t));
  // first try: keep every good group as you arranged it
  const good = w.table.filter((gr) => arrange(gr));
  const flat = new Set(good.flat());
  if ([...before].every((t) => flat.has(t)) && adds(good) && firstOk(good)) return good;
  // otherwise: the table as it was, plus the good groups made only of your own tiles
  const mine = w.table.filter((gr) => gr.every((t) => started.has(t)) && arrange(gr));
  const back = [...orig.map((g) => [...g]), ...mine];
  if (adds(back) && firstOk(back)) return back;
  return null;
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
    const started = new Set<number>(g.rack);
    const placed = w.table.flat().filter((t) => started.has(t));
    const placedSet = new Set(placed);
    const last = new Set<number>(g.last ?? []);
    const groups = w.table.map((gr, i) => {
      const ok = arrange(gr);
      const touched = gr.some((t) => placedSet.has(t)) || !(g.table as number[][]).some((o) => o.length === gr.length && o.every((t) => gr.includes(t)));
      const state = !ok ? 'bad' : mine && touched ? 'ok' : '';
      return `<div class="tr-group ${state}" ${mine ? `data-into="${i}" data-drop="${i}"` : ''}>${
        state === 'bad' ? '<span class="tr-flag" aria-label="Not a run or a set yet">✗</span>' : state === 'ok' ? '<span class="tr-flag" aria-label="Good group">✓</span>' : ''
      }${(ok?.tiles ?? gr)
        .map((t) => tile(t, `${sel.includes(t) ? 'sel' : ''} ${placedSet.has(t) ? 'placed' : last.has(t) ? 'last' : ''}`, mine ? `data-t="${t}"` : 'disabled'))
        .join('')}</div>`;
    });
    const allOk = w.table.every((gr) => arrange(gr));
    const bad = w.table.filter((gr) => !arrange(gr)).length;
    // the first move has to be worth thirty, from your own tiles
    const points = w.table.reduce((n, gr) => n + (gr.every((t) => started.has(t)) ? (arrange(gr)?.points ?? 0) : 0), 0);
    const need = !g.melded && placed.length ? points < FIRST_MOVE : false;
    const canBack = mine && sel.length > 0 && sel.every((t) => started.has(t)) && sel.some((t) => !w.rack.includes(t));
    let status: string;
    if (g.over) {
      status = `<p class="ar-status win">${g.winner === c.me ? 'You win! 🎉' : g.winner === 'draw' ? "It's a draw! 🤝" : `${c.their} wins 🏆`}</p>`;
    } else status = `<p class="ar-status">${mine ? (g.moves ? 'Your turn!' : 'You go first!') : `${c.their}'s turn…`}</p>`;
    const hint = !mine
      ? 'You can drag your tiles around your rack to sort them while you wait.'
      : !placed.length
        ? g.melded
          ? 'Drag tiles onto the table, or tap tiles then tap where they go.'
          : `Your first move needs ${FIRST_MOVE} points from your own tiles.`
        : need
          ? `${points} of ${FIRST_MOVE} points for your first move.`
          : !allOk
            ? `${bad === 1 ? 'The group marked ✗ is' : `The ${bad} groups marked ✗ are`} not a run or a set yet. If you end your turn now, the good groups stay and the rest come back to your rack.`
            : 'Looks good ✓ End your turn when you are ready.';
    // the turn clock: one minute, and thirty seconds more if you ask
    c.ui.ends = g.over ? null : g.ends;
    c.ui.mine = mine;
    const clock = !g.over && g.ends ? `<p class="tr-clock ${mine ? '' : 'theirs'}"><span class="tr-time" aria-live="off">${left(g.ends)}</span>${mine && g.more ? '<button class="g-pill" data-more>+30s</button>' : ''}</p>` : '';
    const rack = inOrder(c, w.rack);
    const drew = g.drew != null && w.rack.includes(g.drew) ? g.drew : null;
    const hist: unknown[] = c.ui.hist ?? [];
    return `
      ${status}
      ${clock}
      <p class="tiny muted tr-count">${c.their}: ${g.theirCount} ${g.theirCount === 1 ? 'tile' : 'tiles'} · ${g.pool} in the bag${!mine && last.size ? ` · <span class="tr-key last">${c.their}'s last move</span>` : ''}</p>
      <div class="tr-table ${w.table.length ? '' : 'empty'}">
        ${groups.join('') || (mine ? '' : '<p class="tiny">The table is empty. Runs are numbers in a row in one colour. Sets are one number in different colours.</p>')}
        ${mine ? `<button class="tr-new ${sel.length ? 'ready' : ''}" data-into="new" data-drop="new">＋ New group</button>` : ''}
      </div>
      ${mine && last.size && !placed.length ? `<p class="tiny muted tr-legend"><span class="tr-key last">Highlighted</span> = ${c.their}'s last move</p>` : ''}
      <p class="tiny muted tr-hint">${hint}</p>
      ${
        g.over
          ? `${g.theirs?.length ? `<p class="lv-label">${c.their} was left with ${(g.theirs as number[]).reduce((n, t) => n + cost(t), 0)} points</p><div class="tr-rack small">${sortRack(g.theirs, 'colour').map((t) => tile(t, '', 'disabled')).join('')}</div>` : ''}
             <button class="btn primary" data-next>Play again →</button>`
          : `<div class="tr-rack ${canBack ? 'drop' : ''}" data-drop="rack" ${canBack ? 'data-into="rack"' : ''}>${rack.map((t) => tile(t, `${sel.includes(t) ? 'sel' : ''} ${t === drew ? 'drew' : ''}`, `data-t="${t}"`)).join('')}${canBack ? '<span class="tr-back">↓ Back to my rack</span>' : ''}</div>
             <div class="tr-bar">
               <button class="g-pill" data-by="colour">Sort by colour</button>
               <button class="g-pill" data-by="number">Sort 1 2 3</button>
               <span></span>
             </div>
             ${
               mine
                 ? `<div class="tr-bar">
                      ${hist.length ? '<button class="g-pill" data-undo>↶ Undo</button>' : ''}
                      ${placed.length ? '<button class="g-pill" data-reset>⟲ Start over</button>' : ''}
                      <span></span>
                      ${placed.length ? `<button class="btn primary" data-play>End turn</button>` : `<button class="btn primary" data-draw>${g.pool ? 'Draw a tile' : 'Pass'}</button>`}
                    </div>`
                 : ''
             }`
      }
      <details class="g-past" data-id="tr-rules"><summary>How to play</summary><p class="muted">Lay tiles down in groups of three or more: a <b>run</b> (4 5 6 in one colour) or a <b>set</b> (the same number in different colours). Each colour has its own shape too: red ●, blue ■, orange ▲, black ◆. The ★ stands in for any tile. Your first move must add up to ${FIRST_MOVE} from your own tiles. After that you may add to groups on the table and break them up to make new ones. Drag tiles where you want them, or tap them and then tap where they go. Groups marked ✓ are good and groups marked ✗ aren't yet. When you end your turn, or the clock runs out, the good groups stay and anything else comes back to your rack. If nothing could stay, you draw a tile. Each turn has one minute, with 30 seconds more if you ask. First to empty their rack wins.</p></details>`;
  },
  wire(c) {
    const g = c.g;
    const w = work(c);
    const sel: number[] = c.ui.sel;
    const mine = !g.over && g.turn === c.me;
    const started = new Set<number>(g.rack);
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
      // out of time: what's good goes down, and the rest comes back
      if (ui.mine && secs <= 0 && ui.out !== ui.ends) {
        ui.out = ui.ends;
        ui.timeUp?.();
      }
    }, 250);

    /** end the turn: the good groups go down, anything else comes back to the rack */
    const finish = (late: boolean) => {
      const placed = w.table.flat().some((t) => started.has(t));
      const table = placed ? settle(c, w) : null;
      if (table) {
        const kept = new Set(table.flat());
        const back = w.table.flat().filter((t) => started.has(t) && !kept.has(t)).length;
        if (late || back) c.flash(`${late ? "Time's up! " : ''}${back ? `The good groups went down and ${back === 1 ? '1 tile' : `${back} tiles`} came back to your rack` : 'Your tiles went down'}`);
        c.send('play', { table });
      } else {
        c.flash(late ? "Time's up! You drew a tile" : placed ? 'Nothing on the table was right yet, so your tiles came back and you drew one' : 'You drew a tile');
        c.send('draw');
      }
    };
    c.ui.timeUp = () => finish(true);
    c.on('[data-more]', () => c.send('more'));

    // ----- your rack, in your order -----
    c.on('[data-by]', (el) => {
      c.ui.order = sortRack(w.rack, el.dataset.by as 'colour' | 'number');
      saveOrder(g.id, c.ui.order);
      c.redraw();
    });
    /** put tiles in the rack just before another one (or at the end) */
    const reorder = (ts: number[], before: number | null) => {
      const order: number[] = inOrder(c, w.rack).filter((t) => !ts.includes(t));
      const i = before == null ? -1 : order.indexOf(before);
      order.splice(i < 0 ? order.length : i, 0, ...ts);
      c.ui.order = order;
      saveOrder(g.id, order);
    };

    // ----- moving tiles about (only on your turn) -----
    const snapshot = () => {
      c.ui.hist.push(JSON.stringify({ table: w.table, rack: w.rack }));
      if (c.ui.hist.length > 60) c.ui.hist.shift();
    };
    const move = (ts: number[], into: string) => {
      if (into === 'rack') ts = ts.filter((t) => started.has(t));
      if (!ts.length) return;
      const target = into === 'new' || into === 'rack' ? null : w.table[Number(into)];
      if (into !== 'rack' && into !== 'new' && !target) return;
      snapshot();
      w.table = w.table.map((gr) => (gr === target ? gr : gr.filter((t) => !ts.includes(t))));
      w.rack = w.rack.filter((t) => !ts.includes(t));
      if (into === 'rack') w.rack.push(...ts);
      else if (target) target.push(...ts.filter((t) => !target.includes(t)));
      else w.table.push([...ts]);
      w.table = w.table.filter((gr) => gr.length);
      sel.length = 0;
    };
    c.on('[data-undo]', () => {
      const prev = c.ui.hist.pop();
      if (!prev) return;
      const p = JSON.parse(prev) as { table: number[][]; rack: number[] };
      w.table = p.table;
      w.rack = p.rack;
      sel.length = 0;
      c.redraw();
    });
    c.on('[data-reset]', () => {
      c.ui.work = null;
      c.redraw();
    });
    c.on('[data-draw]', () => c.send('draw'));
    c.on('[data-play]', () => finish(false));

    // a tap picks a tile up (or puts it down again); a drag carries it
    let dragged = false;
    c.on('[data-t]', (el, e) => {
      e.stopPropagation();
      if (dragged || !mine) return;
      const t = Number(el.dataset.t);
      const i = sel.indexOf(t);
      if (i >= 0) sel.splice(i, 1);
      else sel.push(t);
      c.redraw();
    });
    c.on('[data-into]', (el) => {
      if (dragged || !sel.length || !mine) return;
      move([...sel], el.dataset.into!);
      c.redraw();
    });

    // ----- dragging -----
    c.root.querySelectorAll<HTMLElement>('.tr-tile[data-t]').forEach((el) => {
      el.addEventListener('pointerdown', (e) => {
        if (e.button > 0) return;
        const t = Number(el.dataset.t);
        const inRack = !!el.closest('.tr-rack');
        if (!mine && !inRack) return;
        const sx = e.clientX, sy = e.clientY;
        let ghost: HTMLElement | null = null;
        let over: HTMLElement | null = null;
        // carry the whole handful if this tile is part of it
        const carry = mine && sel.includes(t) ? [...sel] : [t];
        const hover = (x: number, y: number) => {
          const under = document.elementFromPoint(x, y) as HTMLElement | null;
          let drop = under?.closest<HTMLElement>('[data-drop]') ?? null;
          // not your turn: tiles can only be moved around your own rack
          if (drop && !mine && drop.dataset.drop !== 'rack') drop = null;
          if (drop !== over) {
            over?.classList.remove('hover');
            drop?.classList.add('hover');
            over = drop;
          }
          return under;
        };
        const moveFn = (ev: PointerEvent) => {
          if (ev.pointerId !== e.pointerId) return;
          if (!ghost) {
            if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
            ghost = document.createElement('div');
            ghost.className = 'tr-ghost';
            ghost.innerHTML = carry.map((x) => c.root.querySelector(`.tr-tile[data-t="${x}"]`)?.outerHTML ?? '').join('');
            document.body.appendChild(ghost);
            carry.forEach((x) => c.root.querySelector(`.tr-tile[data-t="${x}"]`)?.classList.add('lifted'));
          }
          ev.preventDefault();
          ghost.style.transform = `translate(${ev.clientX - 20}px, ${ev.clientY - 60}px)`;
          hover(ev.clientX, ev.clientY);
        };
        const end = (ev: PointerEvent) => {
          if (ev.pointerId !== e.pointerId) return;
          window.removeEventListener('pointermove', moveFn);
          window.removeEventListener('pointerup', end);
          window.removeEventListener('pointercancel', end);
          if (!ghost) return;
          const under = ev.type === 'pointerup' ? hover(ev.clientX, ev.clientY) : null;
          ghost.remove();
          over?.classList.remove('hover');
          dragged = true;
          setTimeout(() => (dragged = false), 0);
          const drop = ev.type === 'pointerup' ? over?.dataset.drop : undefined;
          if (drop === 'rack') {
            // back to the rack, or to another spot in it: next to the tile it was dropped on
            const on = under?.closest<HTMLElement>('.tr-rack .tr-tile[data-t]');
            let before: number | null = null;
            if (on) {
              const r = on.getBoundingClientRect();
              const order = inOrder(c, w.rack);
              const k = order.indexOf(Number(on.dataset.t));
              before = ev.clientX < r.left + r.width / 2 ? Number(on.dataset.t) : (order[k + 1] ?? null);
              if (before != null && carry.includes(before)) before = null;
            }
            const toRack = carry.filter((x) => started.has(x));
            if (mine && toRack.some((x) => !w.rack.includes(x))) move(toRack, 'rack');
            reorder(toRack.length ? toRack : carry, before);
          } else if (drop != null && mine) move(carry, drop);
          c.redraw();
        };
        // listen on the whole window, so the drag carries on wherever the finger goes
        window.addEventListener('pointermove', moveFn, { passive: false });
        window.addEventListener('pointerup', end);
        window.addEventListener('pointercancel', end);
      });
    });
  },
};
