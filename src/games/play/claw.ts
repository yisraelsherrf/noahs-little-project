// The claw machine: the claw slides back and forth, you tap to drop it, and
// if it closes around a plushie (and doesn't let go on the way up!) it's
// yours. What you win sits on the shelf upstairs in the beach house.

import { localDay } from '../../shared/stories';
import { type Any, type Ctx, type Game } from './core';

export const PRIZES: { e: string; n: string; rare?: boolean }[] = [
  { e: '🧸', n: 'Teddy' }, { e: '🐰', n: 'Bunny' }, { e: '🦊', n: 'Fox' }, { e: '🐼', n: 'Panda' }, { e: '🐸', n: 'Frog' }, { e: '🐧', n: 'Penguin' },
  { e: '🐱', n: 'Kitten' }, { e: '🐶', n: 'Puppy' }, { e: '🐨', n: 'Koala' }, { e: '🐥', n: 'Chick' }, { e: '🐢', n: 'Turtle' }, { e: '🐙', n: 'Octopus' },
  { e: '🦖', n: 'Dino' }, { e: '🐳', n: 'Whale' }, { e: '🦁', n: 'Lion' }, { e: '🦆', n: 'Duck' },
  { e: '🦄', n: 'Unicorn', rare: true }, { e: '🐉', n: 'Dragon', rare: true }, { e: '👑', n: 'Golden crown', rare: true }, { e: '💖', n: 'Heart of gold', rare: true },
];
const COINS = 5;
const coinKey = () => `olw.claw.${localDay()}`;
const coinsLeft = () => Math.max(0, COINS - Number(localStorage.getItem(coinKey()) ?? 0));

/** what is in the machine this time */
/** the pile at the back: just there to make the machine look full */
const BACK: [number, string, number][] = [[70, '🧸', -12], [100, '🐰', 8], [131, '🦄', -6], [163, '🐼', 14], [196, '🐥', -10], [228, '🐙', 6], [258, '🐻', -14]];

function stock() {
  const xs = [78, 112, 146, 180, 214, 248];
  return xs.map((x, i) => {
    const rare = Math.random() < 0.12;
    const pool = PRIZES.map((p, k) => ({ p, k })).filter(({ p }) => !!p.rare === rare);
    return { x: x + Math.random() * 10 - 5, y: i % 2 ? 6 : 0, prize: pool[Math.floor(Math.random() * pool.length)].k, tilt: Math.round(Math.random() * 30 - 15) };
  });
}

function shelfHtml(c: Ctx) {
  const prizes: { by: string; prize: number }[] = c.g.prizes;
  const count = new Map<number, number>();
  prizes.forEach((p) => count.set(p.prize, (count.get(p.prize) ?? 0) + 1));
  const mine = prizes.filter((p) => p.by === c.me).length;
  return `
    <p class="lv-label">Our plushie shelf · ${count.size} of ${PRIZES.length}</p>
    <ul class="cl-shelf">${PRIZES.map((p, i) => `<li class="${count.has(i) ? 'got' : ''} ${p.rare ? 'rare' : ''}" title="${count.has(i) ? p.n : '?'}"><span>${count.has(i) ? p.e : '?'}</span>${(count.get(i) ?? 0) > 1 ? `<i>×${count.get(i)}</i>` : ''}<small>${count.has(i) ? p.n : '???'}</small></li>`).join('')}</ul>
    <p class="tiny muted">${prizes.length ? `You won ${mine} · ${c.their} won ${prizes.length - mine}` : 'Nothing won yet. The claw is waiting!'}</p>`;
}

export const shelf: Game = {
  kind: 'shelf', name: 'Plushie shelf', icon: '🧸', blurb: 'Everything you two have won.', cat: 'play', poll: 15000,
  html: (c) => `<p class="muted">Everything the two of you have won from the claw machine at the arcade.</p>${shelfHtml(c)}`,
};

export const claw: Game = {
  kind: 'claw', name: 'Claw machine', icon: '🕹️', blurb: 'Five coins a day. Win a plushie!', cat: 'play', poll: 20000,
  html(c) {
    const items: Any[] = (c.ui.items ??= stock());
    const left = coinsLeft();
    return `
      <div class="cl-machine" data-machine>
        <div class="cl-glass">
          <div class="cl-rail"></div>
          <div class="cl-claw" data-claw><i class="cl-rope"></i><i class="cl-head"><b></b><b></b></i><span class="cl-held" data-held></span></div>
          ${BACK.map(([x, e, t]) => `<span class="cl-back" style="left:${x}px;--tilt:${t}deg">${e}</span>`).join('')}
          ${items.map((it, i) => (it.gone ? '' : `<span class="cl-prize" data-prize="${i}" style="left:${it.x}px;bottom:${it.y + 10}px;--tilt:${it.tilt}deg">${PRIZES[it.prize].e}</span>`)).join('')}
          <div class="cl-chute"></div>
        </div>
        <div class="cl-base"><span class="cl-coins" aria-label="${left} coins left">${'🪙'.repeat(left)}<i>${'🪙'.repeat(COINS - left)}</i></span>
          <button class="cl-drop" data-drop ${left ? '' : 'disabled'}>${left ? 'DROP' : 'No coins'}</button></div>
      </div>
      <p class="du-verdict cl-say" data-say>${c.ui.say ?? (left ? 'Tap DROP when the claw is over a plushie!' : 'Out of coins for today. Five more tomorrow! 🪙')}</p>
      ${shelfHtml(c)}`;
  },
  wire(c) {
    const m = c.root.querySelector<HTMLElement>('[data-machine]');
    if (!m) return;
    const clawEl = m.querySelector<HTMLElement>('[data-claw]')!;
    const held = m.querySelector<HTMLElement>('[data-held]')!;
    const say = c.root.querySelector<HTMLElement>('[data-say]')!;
    const btn = m.querySelector<HTMLButtonElement>('[data-drop]')!;
    const items: Any[] = c.ui.items;
    const st = (c.ui.claw ??= { x: 150, dir: 1, y: 0, phase: 'slide', t: 0 });
    if (st.phase !== 'slide') st.phase = 'slide', (st.y = 0);
    const DEPTH = 196, LEFT = 40, RIGHT = 262, CHUTE = 30;
    let last = performance.now();
    let grabbed: number | null = null;
    let slipAt = 0;
    const place = () => {
      clawEl.style.transform = `translateX(${st.x}px)`;
      clawEl.style.setProperty('--drop', `${st.y}px`);
    };
    const finish = (won: number | null) => {
      st.phase = 'slide';
      clawEl.classList.remove('shut');
      held.textContent = '';
      if (won != null) {
        const p = PRIZES[items[won].prize];
        c.ui.say = `${p.rare ? '🌟 A rare one! ' : ''}You won the ${p.n} ${p.e}`;
        items[won].gone = true;
        if (items.every((i) => i.gone)) c.ui.items = null;
        c.send('claw', { prize: items[won].prize });
      } else {
        say.textContent = c.ui.say = grabbed != null ? 'Nooo, it slipped! So close 😫' : 'The claw closes on thin air… try again!';
        if (!coinsLeft()) c.redraw();
        else btn.disabled = false;
      }
    };
    const frame = (now: number) => {
      if (!m.isConnected) return;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (st.phase === 'slide') {
        st.x += st.dir * 118 * dt;
        if (st.x > RIGHT) (st.x = RIGHT), (st.dir = -1);
        if (st.x < LEFT + 30) (st.x = LEFT + 30), (st.dir = 1);
      } else if (st.phase === 'down') {
        st.y = Math.min(DEPTH, st.y + 250 * dt);
        if (st.y >= DEPTH) {
          st.phase = 'grab';
          st.t = 0;
          clawEl.classList.add('shut');
          // the closest plushie under the claw, if it is close enough
          let best: number | null = null, gap = 99;
          items.forEach((it, i) => {
            const d = Math.abs(it.x - st.x);
            if (!it.gone && d < gap) (gap = d), (best = i);
          });
          grabbed = gap <= 13 ? best : null;
          // a sloppy grab is more likely to slip on the way up
          slipAt = grabbed != null && Math.random() < 0.12 + (gap / 13) * 0.5 ? DEPTH * (0.35 + Math.random() * 0.4) : 0;
        }
      } else if (st.phase === 'grab') {
        st.t += dt;
        if (st.t > 0.35) {
          st.phase = 'up';
          if (grabbed != null) {
            held.textContent = PRIZES[items[grabbed].prize].e;
            m.querySelector<HTMLElement>(`[data-prize="${grabbed}"]`)!.style.visibility = 'hidden';
          }
        }
      } else if (st.phase === 'up') {
        st.y = Math.max(0, st.y - 170 * dt);
        if (slipAt && st.y < slipAt && held.textContent) {
          // it slips and tumbles back
          held.textContent = '';
          clawEl.classList.remove('shut');
          const el = m.querySelector<HTMLElement>(`[data-prize="${grabbed}"]`)!;
          el.style.visibility = '';
          el.classList.add('fell');
          slipAt = -1;
        }
        if (st.y <= 0) {
          if (grabbed != null && slipAt >= 0 && held.textContent) st.phase = 'carry';
          else finish(null);
        }
      } else if (st.phase === 'carry') {
        st.x = Math.max(CHUTE, st.x - 150 * dt);
        if (st.x <= CHUTE) {
          st.phase = 'release';
          st.t = 0;
          clawEl.classList.remove('shut');
          held.classList.add('drop');
        }
      } else if (st.phase === 'release') {
        st.t += dt;
        if (st.t > 0.55) {
          held.classList.remove('drop');
          finish(grabbed);
        }
      }
      place();
      requestAnimationFrame(frame);
    };
    place();
    requestAnimationFrame(frame);
    btn.addEventListener('click', () => {
      if (st.phase !== 'slide' || !coinsLeft()) return;
      localStorage.setItem(coinKey(), String(COINS - coinsLeft() + 1));
      const coins = m.querySelector<HTMLElement>('.cl-coins')!;
      coins.innerHTML = `${'🪙'.repeat(coinsLeft())}<i>${'🪙'.repeat(COINS - coinsLeft())}</i>`;
      btn.disabled = true;
      say.textContent = 'Down it goes…';
      st.phase = 'down';
      grabbed = null;
    });
  },
};
