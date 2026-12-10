// The party games where you both answer the same card in secret, and only
// then see what the other one said.

import { AWARDS, business, DOODLES, EXCUSES, HOME, HUNTS, RANKS, RATHER, RESTAURANT, THIS_THAT, WHO_SAID } from '../../shared/decks';
import { cap, esc } from '../base';
import { shrink } from '../home';
import { type Any, type Ctx, drawingSvg, type Game, padHtml, photo, wirePad } from './core';

interface Duo {
  kind: string;
  name: string;
  icon: string;
  blurb: string;
  cat: Game['cat'];
  /** the card on the table */
  card(p: number): string;
  /** how you answer */
  ask(c: Ctx): string;
  wire?(c: Ctx): void;
  /** an answer, once it can be seen */
  show(v: Any, c: Ctx, by: 'me' | 'them'): string;
  /** the line under the two answers */
  verdict?(c: Ctx): string;
  /** how the running score reads */
  tally?(c: Ctx): string;
}

const RPS = ['✊', '✋', '✌️'];
const RPS_NAME = ['Rock', 'Paper', 'Scissors'];
const same = (c: Ctx) => JSON.stringify(c.g.mine) === JSON.stringify(c.g.theirs);
const matchLine = (c: Ctx) => (same(c) ? 'Same answer! 💛' : 'Different this time 😄');
const sameTally = (c: Ctx) => (c.g.tally.n ? `Same answer ${c.g.tally.same} of ${c.g.tally.n} times` : '');
const options = (list: string[], cls = '') => `<div class="du-opts ${cls}">${list.map((o, i) => `<button class="du-opt" data-pick="${i}">${esc(o)}</button>`).join('')}</div>`;
const pickWire = (c: Ctx) => c.on('[data-pick]', (el) => c.send('answer', { value: Number(el.dataset.pick) }));
const whoAsk = (c: Ctx) =>
  `<div class="du-opts two"><button class="du-opt" data-who="${c.me}">🙋 Me</button><button class="du-opt" data-who="${c.them}">👉 ${c.their}</button></div>`;
const whoWire = (c: Ctx) => c.on('[data-who]', (el) => c.send('answer', { value: el.dataset.who }));
const whoShow = (v: Any, c: Ctx) => `<b>${v === c.me ? 'You' : c.their}</b>`;
const textAsk = (ph: string, max: number) => `<div class="row"><textarea data-keep="ans" rows="2" maxlength="${max}" placeholder="${ph}"></textarea></div><button class="btn primary" data-text>Lock it in 🔒</button>`;
const textWire = (c: Ctx) =>
  c.on('[data-text]', () => {
    const ta = c.root.querySelector<HTMLTextAreaElement>('[data-keep="ans"]')!;
    if (!ta.value.trim()) return ta.focus();
    c.send('answer', { value: ta.value });
  });
const quote = (v: Any) => `<p class="du-quote">${esc(String(v)).replace(/\n/g, '<br>')}</p>`;

const DUOS: Duo[] = [
  {
    kind: 'thisthat', name: 'This or that', icon: '⚖️', blurb: 'Pick one. Did you pick the same?', cat: 'quick',
    card: (p) => `<small>This or that?</small><b>${esc(THIS_THAT[p][0])} <i>or</i> ${esc(THIS_THAT[p][1])}</b>`,
    ask: (c) => options(THIS_THAT[c.g.p], 'two'),
    wire: pickWire,
    show: (v, c) => `<b>${esc(THIS_THAT[c.g.p][v])}</b>`,
    verdict: matchLine, tally: sameTally,
  },
  {
    kind: 'rather', name: 'Would you rather', icon: '🤔', blurb: 'Two choices, no cheating.', cat: 'quick',
    card: () => `<small>Would you rather…</small>`,
    ask: (c) => options(RATHER[c.g.p].map((s) => `…${s}`)),
    wire: pickWire,
    show: (v, c) => `<b>${esc(RATHER[c.g.p][v])}</b>`,
    verdict: matchLine, tally: sameTally,
  },
  {
    kind: 'rps', name: 'Rock paper scissors', icon: '✊', blurb: 'The classic. Settle anything.', cat: 'quick',
    card: () => `<small>Rock, paper, scissors…</small><b>Shoot!</b>`,
    ask: () => `<div class="du-opts three">${RPS.map((e, i) => `<button class="du-opt rps" data-pick="${i}" aria-label="${RPS_NAME[i]}">${e}</button>`).join('')}</div>`,
    wire: pickWire,
    show: (v) => `<span class="rps-big"><i class="rps-fist">✊</i><i class="rps-hand">${RPS[v]}</i></span>`,
    verdict: (c) => {
      const d = (c.g.mine - c.g.theirs + 3) % 3;
      return d === 0 ? 'A draw! Go again 🤝' : d === 1 ? `${RPS_NAME[c.g.mine]} beats ${RPS_NAME[c.g.theirs].toLowerCase()}. You win! 🎉` : `${RPS_NAME[c.g.theirs]} beats ${RPS_NAME[c.g.mine].toLowerCase()}. ${c.their} wins 🏆`;
    },
    tally: (c) => (c.g.tally.n ? `Wins: you ${c.g.tally[c.me]} · ${c.their} ${c.g.tally[c.them]}` : ''),
  },
  {
    kind: 'rank', name: 'Rank and reveal', icon: '🏅', blurb: 'Rank four things. Compare lists.', cat: 'quick',
    card: (p) => `<small>Rank them</small><b>${esc(RANKS[p].t)}</b>`,
    ask: (c) => {
      const order: number[] = (c.ui.order ??= []);
      const items = RANKS[c.g.p].items;
      return `
        <ol class="rk-mine">${[0, 1, 2, 3].map((n) => `<li class="${order[n] == null ? 'empty' : ''}">${order[n] == null ? '' : esc(items[order[n]])}</li>`).join('')}</ol>
        <div class="du-opts wrap">${items.map((it, i) => (order.includes(i) ? '' : `<button class="du-opt small" data-rank="${i}">${esc(it)}</button>`)).join('')}</div>
        <div class="rk-acts">${order.length ? '<button class="g-link" data-unrank>↩ undo</button>' : '<span class="muted tiny">Tap them in order, best first.</span>'}
          ${order.length === 4 ? '<button class="btn primary" data-ranked>Lock it in 🔒</button>' : ''}</div>`;
    },
    wire: (c) => {
      c.on('[data-rank]', (el) => {
        c.ui.order.push(Number(el.dataset.rank));
        c.redraw();
      });
      c.on('[data-unrank]', () => {
        c.ui.order.pop();
        c.redraw();
      });
      c.on('[data-ranked]', () => c.send('answer', { value: c.ui.order }));
    },
    show: (v: number[], c) => `<ol class="rk-list">${v.map((i, n) => `<li class="${c.g.theirs && c.g.mine[n] === c.g.theirs[n] ? 'hit' : ''}">${esc(RANKS[c.g.p].items[i])}</li>`).join('')}</ol>`,
    verdict: (c) => {
      const n = (c.g.mine as number[]).filter((v, i) => v === c.g.theirs[i]).length;
      return n === 4 ? 'The exact same list! 💛' : `${n} of 4 in the same place`;
    },
  },
  {
    kind: 'awards', name: 'Our awards show', icon: '🏆', blurb: 'Most likely to… you or me?', cat: 'quick',
    card: (p) => `<small>🏆 And the award goes to… most likely to</small><b>${esc(AWARDS[p])}</b>`,
    ask: whoAsk, wire: whoWire, show: whoShow,
    verdict: (c) => (same(c) ? `Agreed: it's ${c.g.mine === c.me ? 'you' : c.their}! 🏆` : 'You each blame the other 😂'),
    tally: (c) => (c.g.tally.n ? `Agreed ${c.g.tally.same} of ${c.g.tally.n} times` : ''),
  },
  {
    kind: 'whosaid', name: 'Who said it?', icon: '💬', blurb: 'Which of you would say this?', cat: 'quick',
    card: (p) => `<small>Who would say…</small><b>“${esc(WHO_SAID[p])}”</b>`,
    ask: whoAsk, wire: whoWire, show: whoShow,
    verdict: (c) => (same(c) ? `Definitely ${c.g.mine === c.me ? 'you' : c.their} 😄` : 'Hmm, you disagree!'),
    tally: (c) => (c.g.tally.n ? `Agreed ${c.g.tally.same} of ${c.g.tally.n} times` : ''),
  },
  {
    kind: 'excuse', name: 'Excuse generator', icon: '🙈', blurb: 'Talk your way out of it.', cat: 'create',
    card: (p) => `<small>Quick, your excuse!</small><b>${esc(EXCUSES[p])}</b>`,
    ask: () => textAsk('It wasn’t my fault because…', 200), wire: textWire, show: quote,
  },
  {
    kind: 'business', name: 'Ridiculous business', icon: '💼', blurb: 'Name it and sell it.', cat: 'create',
    card: (p) => `<small>Your new business</small><b>${esc(business(p))}</b>`,
    ask: () => `<div class="row"><input data-keep="bname" maxlength="50" placeholder="What’s it called?" /></div><div class="row"><input data-keep="bslogan" maxlength="100" placeholder="And the slogan?" /></div><button class="btn primary" data-biz>Open for business 🔒</button>`,
    wire: (c) =>
      c.on('[data-biz]', () => {
        const [n, s] = ['bname', 'bslogan'].map((k) => c.root.querySelector<HTMLInputElement>(`[data-keep="${k}"]`)!);
        if (!n.value.trim()) return n.focus();
        if (!s.value.trim()) return s.focus();
        c.send('answer', { value: { name: n.value, slogan: s.value } });
      }),
    show: (v) => `<p class="du-quote"><b>${esc(v.name)}</b><br><i>“${esc(v.slogan)}”</i></p>`,
  },
  {
    kind: 'restaurant', name: 'Our restaurant', icon: '🍽️', blurb: 'Build the place, one answer at a time.', cat: 'create',
    card: (p) => `<small>Our restaurant</small><b>${esc(RESTAURANT[p])}</b>`,
    ask: () => textAsk('Your answer…', 120), wire: textWire, show: quote,
  },
  {
    kind: 'home', name: 'Dream home', icon: '🏡', blurb: 'Design it room by room.', cat: 'create',
    card: (p) => `<small>Our dream home</small><b>${esc(HOME[p].q)}</b>`,
    ask: (c) => options(HOME[c.g.p].o),
    wire: pickWire,
    show: (v, c) => `<b>${esc(HOME[c.g.p].o[v])}</b>`,
    verdict: (c) => (same(c) ? 'Same dream! It goes in the plans 💛' : 'Two ideas… a bigger house then 😄'),
    tally: sameTally,
  },
  {
    kind: 'doodle', name: 'Doodle duel', icon: '✏️', blurb: 'Same thing to draw. Compare!', cat: 'create',
    card: (p) => `<small>Both of you draw</small><b>${esc(DOODLES[p])}</b>`,
    ask: (c) => `${padHtml(c.ui)}<button class="btn primary" data-drawn>Done! 🔒</button>`,
    wire: (c) => {
      wirePad(c);
      c.on('[data-drawn]', () => (c.ui.strokes.length ? c.send('answer', { value: c.ui.strokes }) : c.flash('Draw something first!')));
    },
    show: (v) => drawingSvg(v),
  },
  {
    kind: 'hunt', name: 'Photo scavenger hunt', icon: '📷', blurb: 'Go and find it. Snap it.', cat: 'create',
    card: (p) => `<small>Find and photograph</small><b>${esc(HUNTS[p])}</b>`,
    ask: (c) =>
      c.ui.busy
        ? '<p class="muted">Sending your photo…</p>'
        : `<label class="btn primary du-file">📷 Take the photo<input type="file" accept="image/*" capture="environment" data-shot hidden /></label>
           <label class="g-link du-file">or pick one from your photos<input type="file" accept="image/*" data-shot hidden /></label>`,
    wire: (c) =>
      c.root.querySelectorAll<HTMLInputElement>('[data-shot]').forEach((input) =>
        input.addEventListener('change', async () => {
          const f = input.files?.[0];
          if (!f) return;
          c.ui.busy = true;
          c.redraw();
          try {
            const key = await c.snap(await shrink(f, 1100, 450_000));
            c.ui.busy = false;
            c.send('answer', { value: key });
          } catch (e) {
            c.ui.busy = false;
            c.redraw();
            c.flash(e instanceof Error && e.message !== 'too big' ? e.message : "That picture couldn't be read. Try another?");
          }
        }),
      ),
    show: (v) => photo(v),
  },
];

const SWAP: Record<string, string> = { doodle: 'Something else to draw', hunt: 'Something else to find' };

function html(d: Duo, c: Ctx) {
  const g = c.g;
  const both = g.theirs != null;
  const wide = d.kind === 'doodle' || d.kind === 'hunt' || d.kind === 'rank';
  let body: string;
  if (both) {
    body = `
      <div class="du-reveal ${wide ? 'wide' : ''}">
        <div class="du-side mine"><small>You</small>${d.show(g.mine, c, 'me')}</div>
        <div class="du-side"><small>${c.their}</small>${d.show(g.theirs, c, 'them')}</div>
      </div>
      ${d.verdict ? `<p class="du-verdict">${d.verdict(c)}</p>` : ''}
      <button class="btn primary" data-next>Next card →</button>`;
  } else if (g.mine != null) {
    body = `
      <div class="du-wait"><span>🔒</span><b>Locked in!</b><small>Waiting for ${c.their}… they'll get a nudge.</small></div>
      <div class="du-reveal one ${wide ? 'wide' : ''}"><div class="du-side mine"><small>You</small>${d.show(g.mine, c, 'me')}</div></div>`;
  } else {
    body = `${d.ask(c)}<p class="tiny muted du-status">${g.theirsIn ? `✓ ${c.their} has answered. Your turn!` : `${c.their} hasn't answered yet.`}</p>`;
  }
  const past = (g.past as Any[])
    .map((r) => {
      const pc: Ctx = { ...c, g: { ...g, p: r.p, mine: r[c.me], theirs: r[c.them] } };
      return `<li><div class="du-card mini">${d.card(r.p)}</div><div class="du-reveal ${wide ? 'wide' : ''}">
        <div class="du-side mine"><small>You</small>${d.show(r[c.me], pc, 'me')}</div><div class="du-side"><small>${c.their}</small>${d.show(r[c.them], pc, 'them')}</div></div></li>`;
    })
    .join('');
  // a different card, right on the card, while neither of you has answered it
  const label = SWAP[d.kind] ?? (d.cat === 'create' ? 'Different card' : 'Different question');
  const swap = !both && g.mine == null && !g.theirsIn && d.kind !== 'rps' ? `<button class="g-again" data-swap aria-label="${label}" title="${label}">🔄</button>` : '';
  return `
    <div class="du-card ${both ? '' : 'live'} ${swap ? 'has-again' : ''}" data-card-id="${g.id}">${d.card(g.p)}${swap}</div>
    ${body}
    ${d.tally?.(c) ? `<p class="tiny muted">${d.tally(c)}</p>` : ''}
    ${past ? `<details class="g-past" data-id="past"><summary>Earlier cards (${g.past.length})</summary><ul class="du-past">${past}</ul></details>` : ''}`;
}

export const DUO_GAMES: Game[] = DUOS.map((d) => ({
  kind: d.kind, name: d.name, icon: d.icon, blurb: d.blurb, cat: d.cat,
  html: (c) => html(d, c),
  wire: (c) => {
    if (c.g.mine == null) d.wire?.(c);
    c.on('[data-swap]', () => {
      for (const k of Object.keys(c.ui)) delete c.ui[k];
      c.send('skip');
    });
    c.on('[data-next]', () => c.next());
  },
}));
export { cap };
