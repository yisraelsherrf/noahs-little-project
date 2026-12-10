// The claw machine. You steer the claw with the red joystick (left and right,
// and to the back or front of the machine), then press GRAB. The claw swings on
// its cable, opens, drops, closes, and if it has a good hold the plushie comes
// up with it and is carried to the chute. A sloppy grab can slip. What you win
// sits on the shelf upstairs in the beach house.

import { localDay } from '../../shared/stories';
import { type Any, type Ctx, type Game } from './core';

export const PRIZES: { e: string; n: string; rare?: boolean; art?: false }[] = [
  { e: '🧸', n: 'Teddy' }, { e: '🐰', n: 'Bunny' }, { e: '🦊', n: 'Fox' }, { e: '🐼', n: 'Panda' }, { e: '🐸', n: 'Frog' }, { e: '🐧', n: 'Penguin' },
  { e: '🐱', n: 'Kitten' }, { e: '🐶', n: 'Puppy' }, { e: '🐨', n: 'Koala' }, { e: '🐥', n: 'Chick' }, { e: '🐢', n: 'Turtle' }, { e: '🐙', n: 'Octopus' },
  { e: '🦖', n: 'Dino' }, { e: '🐳', n: 'Whale' }, { e: '🦁', n: 'Lion' }, { e: '🦆', n: 'Duck' },
  { e: '🦄', n: 'Unicorn', rare: true }, { e: '🐉', n: 'Dragon', rare: true }, { e: '👑', n: 'Golden crown', rare: true }, { e: '💖', n: 'Heart of gold', rare: true },
  // newer arrivals (drawn from their emoji until they get a painting of their own)
  { e: '🦉', n: 'Owl', art: false }, { e: '🐹', n: 'Hamster', art: false }, { e: '🦔', n: 'Hedgehog', art: false }, { e: '🐝', n: 'Bee', art: false },
  { e: '🦋', n: 'Butterfly', art: false }, { e: '🐞', n: 'Ladybug', art: false }, { e: '🦦', n: 'Otter', art: false }, { e: '🦩', n: 'Flamingo', art: false },
  { e: '🐿️', n: 'Squirrel', art: false }, { e: '🍓', n: 'Strawberry', art: false }, { e: '🍩', n: 'Donut', art: false }, { e: '🐻‍❄️', n: 'Polar bear', art: false },
  { e: '🌈', n: 'Rainbow', rare: true, art: false }, { e: '🪐', n: 'Little planet', rare: true, art: false },
];
/** a prize as a picture: its painting, or its emoji for the newer ones */
const prizeImg = (i: number, cls = '') =>
  PRIZES[i].art === false ? `<span class="cl-emo ${cls}" role="img" aria-label="${PRIZES[i].n}">${PRIZES[i].e}</span>` : `<img class="${cls}" src="${plush(i)}" alt="${PRIZES[i].n}" loading="lazy">`;
export const plush = (i: number) => `/art/plush/${i}.webp`;
const COINS = 5;
const coinKey = () => `olw.claw.${localDay()}`;
const coinsLeft = () => Math.max(0, COINS - Number(localStorage.getItem(coinKey()) ?? 0));

const pics: HTMLImageElement[] = [];
function pic(i: number) {
  if (!pics[i]) {
    pics[i] = new Image();
    if (PRIZES[i].art !== false) pics[i].src = plush(i);
  }
  return pics[i];
}

// the inside of the machine, in its own units: x across, z from the back (0) to the front (1)
const W = 300, H = 300;
const X0 = 40, X1 = 262;
const floorY = (z: number) => 186 + z * 86;
const scaleAt = (z: number) => 0.8 + z * 0.3;
const CHUTE = { x: 58, z: 0.86 };
/** how near the claw has to land to a plushie to pick it up */
const REACH = 30;
/** the plushie the claw would pick up if it dropped right now */
function under(toys: Toy[], x: number, z: number) {
  let best: Toy | null = null, gap = REACH;
  for (const t of toys) {
    if (t.gone) continue;
    const d = Math.hypot(t.x - x, (t.z - z) * 110);
    if (d <= gap) (gap = d), (best = t);
  }
  return best;
}

interface Toy { x: number; z: number; prize: number; rot: number; wob: number; gone?: boolean; dy: number; vy: number }

/** what is in the machine this time: three rows, never the same pile twice */
function stock(): Toy[] {
  const toys: Toy[] = [];
  const row = (z: number, xs: number[]) =>
    xs.forEach((x) => {
      const rare = Math.random() < 0.12;
      const pool = PRIZES.map((p, k) => ({ p, k })).filter(({ p }) => !!p.rare === rare);
      toys.push({ x: x + Math.random() * 12 - 6, z: z + Math.random() * 0.06 - 0.03, prize: pool[Math.floor(Math.random() * pool.length)].k, rot: Math.random() * 0.5 - 0.25, wob: 0, dy: 0, vy: 0 });
    });
  // four rows, packed in
  row(0.06, [56, 100, 146, 192, 238]);
  row(0.34, [78, 124, 170, 216, 258]);
  row(0.62, [104, 150, 196, 242]);
  row(0.9, [130, 178, 226, 262]);
  return toys;
}

function shelfHtml(c: Ctx) {
  const prizes: { by: string; prize: number }[] = c.g.prizes;
  const count = new Map<number, number>();
  prizes.forEach((p) => count.set(p.prize, (count.get(p.prize) ?? 0) + 1));
  const mine = prizes.filter((p) => p.by === c.me).length;
  return `
    <p class="lv-label">Our plushie shelf · ${count.size} of ${PRIZES.length}</p>
    <div class="cl-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${PRIZES.length}" aria-valuenow="${count.size}"><i style="width:${Math.round((count.size / PRIZES.length) * 100)}%"></i></div>
    <ul class="cl-shelf">${PRIZES.map((p, i) => {
      const n = count.get(i) ?? 0;
      return `<li class="${n ? 'got' : ''} ${p.rare ? 'rare' : ''}" title="${n ? p.n : '???'}">${n ? prizeImg(i) : prizeImg(i, 'ghost')}${n > 1 ? `<i>×${n}</i>` : ''}<small>${n ? p.n : '???'}</small></li>`;
    }).join('')}</ul>
    <p class="tiny muted">${prizes.length ? `You won ${mine} · ${c.their} won ${prizes.length - mine}` : 'Nothing won yet. The claw is waiting!'}</p>`;
}

export const shelf: Game = {
  kind: 'shelf', name: 'Plushie shelf', icon: '🧸', blurb: 'Everything you two have won.', cat: 'play', poll: 15000,
  html: (c) => `<p class="muted">Everything the two of you have won from the claw machine at the arcade.</p>${shelfHtml(c)}`,
};

const coinsHtml = (left: number) => `${'<b></b>'.repeat(left)}${'<b class="spent"></b>'.repeat(COINS - left)}`;

export const claw: Game = {
  kind: 'claw', name: 'Claw machine', icon: '🕹️', blurb: 'Five coins a day. Win a plushie!', cat: 'play', poll: 20000, bare: true,
  html(c) {
    c.ui.items ??= stock();
    const left = coinsLeft();
    const won = c.ui.won && Date.now() - c.ui.won.at < 4200 ? PRIZES[c.ui.won.prize] : null;
    return `
      <div class="cm" data-machine>
        <div class="cm-top"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><span>LUCKY CLAW</span><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="cm-glass">
          <canvas width="${W * 2}" height="${H * 2}" data-cv aria-label="Inside the claw machine"></canvas>
          <div class="cm-shine"></div>
          ${won ? `<div class="cm-win ${won.rare ? 'rare' : ''}"><div class="cm-rays"></div>${prizeImg(c.ui.won.prize)}<b>${won.rare ? '🌟 A rare one! ' : ''}You won the ${won.n}!</b></div>` : ''}
        </div>
        <div class="cm-panel">
          <div class="cm-stick" data-stick role="slider" aria-label="Joystick: drag to move the claw" tabindex="0"><span class="cm-base"></span><span class="cm-shaft" data-shaft><b></b></span></div>
          <div class="cm-mid"><span class="cm-coins" data-coins aria-label="${left} coins left">${coinsHtml(left)}</span><small>${left ? 'coins left today' : 'more coins tomorrow'}</small></div>
          <button class="cm-grab" data-drop ${left ? '' : 'disabled'}><span>GRAB</span></button>
        </div>
        <div class="cm-foot"><span class="cm-door"></span></div>
      </div>
      <p class="du-verdict cl-say" data-say>${won ? `${won.rare ? '🌟 A rare one! ' : ''}You won the ${won.n}!` : left ? 'Move the stick, then press GRAB!' : 'Out of coins for today. Five more tomorrow!'}</p>
      ${shelfHtml(c)}`;
  },
  wire(c) {
    const m = c.root.querySelector<HTMLElement>('[data-machine]');
    if (!m) return;
    const cv = m.querySelector<HTMLCanvasElement>('[data-cv]')!;
    const g = cv.getContext('2d')!;
    const stick = m.querySelector<HTMLElement>('[data-stick]')!;
    const shaft = m.querySelector<HTMLElement>('[data-shaft]')!;
    const say = c.root.querySelector<HTMLElement>('[data-say]')!;
    const btn = m.querySelector<HTMLButtonElement>('[data-drop]')!;
    const toys: Toy[] = c.ui.items;
    toys.forEach((t) => pic(t.prize));
    // where the claw is, kept between redraws so it never jumps
    const st = (c.ui.claw ??= { x: 150, z: 0.5, vx: 0, drop: 0, open: 0.35, ang: 0, av: 0, phase: 'aim', t: 0 });
    if (st.phase !== 'aim') (st.phase = 'aim'), (st.drop = 0), (st.open = 0.35);
    const joy = { x: 0, y: 0 };
    let held: Toy | null = null;
    let heldSway = 0;
    let slipAt = -1;
    let last = performance.now();
    const sparks: { x: number; y: number; vx: number; vy: number; life: number; hue: number }[] = [];

    // ----- the joystick -----
    const tilt = () => (shaft.style.transform = `rotate(${joy.x * 24}deg) scaleY(${1 - joy.y * 0.12})`);
    const aim = (e: PointerEvent) => {
      const r = stick.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width * 0.42);
      const dy = (e.clientY - (r.top + r.height * 0.45)) / (r.height * 0.42);
      joy.x = Math.max(-1, Math.min(1, dx));
      joy.y = Math.max(-1, Math.min(1, dy));
      tilt();
    };
    const rest = () => {
      joy.x = joy.y = 0;
      shaft.classList.add('back');
      tilt();
    };
    stick.addEventListener('pointerdown', (e) => {
      stick.setPointerCapture(e.pointerId);
      shaft.classList.remove('back');
      aim(e);
    });
    stick.addEventListener('pointermove', (e) => stick.hasPointerCapture(e.pointerId) && aim(e));
    stick.addEventListener('pointerup', rest);
    stick.addEventListener('pointercancel', rest);
    stick.addEventListener('keydown', (e) => {
      const k: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (!k[e.key]) return;
      e.preventDefault();
      [joy.x, joy.y] = k[e.key];
      tilt();
    });
    stick.addEventListener('keyup', rest);

    // ----- drawing -----
    const hubRest = () => 62 + st.z * 10;
    const hubDown = () => floorY(st.z) - 62 * scaleAt(st.z);
    const toy = (t: Toy, x: number, y: number, s: number, rot: number) => {
      const im = pic(t.prize);
      const size = 82 * s;
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      if (im.complete && im.naturalWidth) g.drawImage(im, -size / 2, -size, size, size);
      else {
        g.font = `${size * 0.72}px serif`;
        g.textAlign = 'center';
        g.fillText(PRIZES[t.prize].e, 0, -size * 0.15);
      }
      g.restore();
    };
    const prong = (side: number, s: number) => {
      // one finger of the claw: an upper arm and a hooked tip
      const a = side * (0.02 + st.open * 0.8);
      g.save();
      g.rotate(a);
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.strokeStyle = '#59607a';
      g.lineWidth = 6.5 * s;
      g.beginPath();
      g.moveTo(side * 5 * s, 2 * s);
      g.quadraticCurveTo(side * 15 * s, 16 * s, side * 7 * s, 32 * s);
      g.lineTo(side * 1 * s, 37 * s);
      g.stroke();
      g.strokeStyle = '#c9cfe0';
      g.lineWidth = 1.6 * s;
      g.beginPath();
      g.moveTo(side * 6.5 * s, 4 * s);
      g.quadraticCurveTo(side * 15 * s, 16 * s, side * 8 * s, 30 * s);
      g.stroke();
      g.restore();
    };
    const draw = () => {
      g.setTransform(2, 0, 0, 2, 0, 0);
      g.clearRect(0, 0, W, H);
      // back wall, with a soft glow and a row of little lights
      const wall = g.createLinearGradient(0, 0, 0, 180);
      wall.addColorStop(0, '#2d2a5c');
      wall.addColorStop(1, '#6a4a9c');
      g.fillStyle = wall;
      g.fillRect(0, 0, W, 182);
      const glow = g.createRadialGradient(150, 60, 10, 150, 60, 190);
      glow.addColorStop(0, 'rgba(255, 170, 220, 0.5)');
      glow.addColorStop(1, 'rgba(255, 170, 220, 0)');
      g.fillStyle = glow;
      g.fillRect(0, 0, W, 182);
      const now = performance.now() / 1000;
      for (let i = 0; i < 12; i++) {
        const on = 0.55 + 0.45 * Math.sin(now * 2.2 + i * 1.3);
        g.fillStyle = `rgba(${i % 2 ? '255, 220, 120' : '140, 230, 255'}, ${on})`;
        g.beginPath();
        g.arc(20 + i * 23.6, 168, 3, 0, 6.3);
        g.fill();
      }
      // the floor: a soft quilted bed the toys sit on
      const floor = g.createLinearGradient(0, 178, 0, H);
      floor.addColorStop(0, '#f08ab8');
      floor.addColorStop(1, '#ffc1dc');
      g.fillStyle = floor;
      g.fillRect(0, 178, W, H - 178);
      g.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      g.lineWidth = 1;
      for (let i = -6; i < 16; i++) {
        g.beginPath();
        g.moveTo(150 + (i * 26 - 150) * 0.8 + 30, 178);
        g.lineTo(i * 34 - 40, H);
        g.stroke();
      }
      // the chute, front left
      const cy = floorY(CHUTE.z) + 4;
      g.fillStyle = '#2a2140';
      g.beginPath();
      g.ellipse(CHUTE.x, cy, 40, 17, 0, 0, 6.3);
      g.fill();
      g.strokeStyle = '#ffe9a8';
      g.lineWidth = 3;
      g.stroke();
      g.fillStyle = 'rgba(255, 233, 168, 0.9)';
      g.font = '700 8px system-ui';
      g.textAlign = 'center';
      g.fillText('PRIZE', CHUTE.x, cy + 3);

      const sorted = toys.filter((t) => !t.gone && t !== held).sort((a, b) => a.z - b.z);
      const aimAt = st.phase === 'aim' ? under(toys, st.x, st.z) : null;
      const drawToy = (t: Toy) => {
        const s = scaleAt(t.z);
        // the one the claw is right over glows, so you know it's lined up
        if (t === aimAt) {
          g.fillStyle = `rgba(255, 255, 255, ${0.45 + 0.25 * Math.sin(now * 6)})`;
          g.beginPath();
          g.ellipse(t.x, floorY(t.z) + 2, 34 * s, 11 * s, 0, 0, 6.3);
          g.fill();
        }
        g.fillStyle = 'rgba(80, 30, 80, 0.22)';
        g.beginPath();
        g.ellipse(t.x, floorY(t.z) + 2, 28 * s, 8 * s, 0, 0, 6.3);
        g.fill();
        toy(t, t.x, floorY(t.z) + 4 + t.dy, s, t.rot + Math.sin(now * 9) * t.wob);
      };
      sorted.filter((t) => t.z < st.z - 0.02).forEach(drawToy);

      // the claw: rail, carriage, cable, hub, three fingers
      const s = scaleAt(st.z) * 1.5;
      const top = 16;
      const len = hubRest() + (hubDown() - hubRest()) * st.drop - top;
      const hx = st.x + Math.sin(st.ang) * len;
      const hy = top + Math.cos(st.ang) * len;
      // its shadow on the floor shows where it will land
      const high = 1 - st.drop;
      g.fillStyle = `rgba(60, 20, 70, ${0.16 + st.drop * 0.2})`;
      g.beginPath();
      g.ellipse(st.x, floorY(st.z) + 2, (16 + high * 8) * s, (5 + high * 2) * s, 0, 0, 6.3);
      g.fill();
      g.fillStyle = '#8a91a8';
      g.fillRect(8, 8, W - 16, 7);
      g.fillStyle = 'rgba(255, 255, 255, 0.35)';
      g.fillRect(8, 8, W - 16, 2);
      g.fillStyle = '#4b5270';
      g.beginPath();
      g.roundRect(st.x - 17, 5, 34, 15, 4);
      g.fill();
      g.fillStyle = '#ff6f91';
      g.beginPath();
      g.arc(st.x, 12.5, 3.2, 0, 6.3);
      g.fill();
      g.strokeStyle = '#3a3f58';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(st.x, top + 3);
      g.lineTo(hx, hy);
      g.stroke();
      g.save();
      g.translate(hx, hy);
      g.rotate(-st.ang * 0.9);
      // the finger at the back first
      g.save();
      g.scale(0.5, 1);
      g.globalAlpha = 0.75;
      prong(st.open > 0.5 ? 0.25 : 0.1, s);
      g.restore();
      if (held) {
        heldSway += (st.av * 0.5 - heldSway) * 0.1;
        toy(held, 0, 62 * s, s / 1.5, held.rot * 0.4 + heldSway + Math.sin(now * 5) * 0.03);
      }
      prong(-1, s);
      prong(1, s);
      const hub = g.createLinearGradient(0, -8 * s, 0, 8 * s);
      hub.addColorStop(0, '#9aa2bd');
      hub.addColorStop(1, '#4b5270');
      g.fillStyle = hub;
      g.beginPath();
      g.roundRect(-11 * s, -7 * s, 22 * s, 13 * s, 5 * s);
      g.fill();
      g.fillStyle = '#ff6f91';
      g.beginPath();
      g.arc(0, -0.5 * s, 3 * s, 0, 6.3);
      g.fill();
      g.restore();

      sorted.filter((t) => t.z >= st.z - 0.02).forEach(drawToy);

      // while you aim: a dotted line straight down to a little target, drawn over everything
      if (st.phase === 'aim') {
        const fy = floorY(st.z);
        g.strokeStyle = aimAt ? 'rgba(255, 236, 140, 0.95)' : 'rgba(255, 255, 255, 0.7)';
        g.lineWidth = 2;
        g.setLineDash([4, 5]);
        g.beginPath();
        g.moveTo(st.x, hy + 40 * s);
        g.lineTo(st.x, fy - 4);
        g.stroke();
        g.setLineDash([]);
        g.lineWidth = 2.5;
        g.beginPath();
        g.ellipse(st.x, fy, 14 * s * 0.66, 5 * s * 0.66, 0, 0, 6.3);
        g.stroke();
      }

      for (const p of sparks) {
        g.globalAlpha = Math.max(0, p.life);
        g.fillStyle = `hsl(${p.hue}, 95%, 66%)`;
        g.fillRect(p.x, p.y, 4, 4);
      }
      g.globalAlpha = 1;
    };

    // ----- the round -----
    const finish = (won: Toy | null) => {
      st.phase = 'aim';
      st.open = 0.35;
      held = null;
      if (won) {
        const p = PRIZES[won.prize];
        won.gone = true;
        if (toys.every((t) => t.gone)) c.ui.items = null;
        c.ui.won = { prize: won.prize, at: Date.now() };
        say.textContent = `${p.rare ? '🌟 A rare one! ' : ''}You won the ${p.n}!`;
        c.send('claw', { prize: won.prize });
      } else if (!coinsLeft()) c.redraw();
      else btn.disabled = false;
    };
    const frame = (now: number) => {
      if (!m.isConnected) return;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const before = st.vx;
      if (st.phase === 'aim') {
        // the carriage speeds up and slows down, and the claw swings behind it
        // a small tilt creeps, a full tilt hurries: easy to line up exactly
        const fine = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 2.2);
        st.vx += (fine(joy.x) * 130 - st.vx) * Math.min(1, dt * 12);
        st.x += st.vx * dt;
        if (st.x < X0 || st.x > X1) (st.x = Math.max(X0, Math.min(X1, st.x))), (st.vx = 0);
        st.z = Math.max(0, Math.min(1, st.z + fine(joy.y) * 0.6 * dt));
      } else if (st.phase === 'open') {
        st.vx *= 0.8;
        st.t += dt;
        st.open += (1 - st.open) * Math.min(1, dt * 12);
        if (st.t > 0.3) st.phase = 'down';
      } else if (st.phase === 'down') {
        st.drop = Math.min(1, st.drop + dt * 1.15);
        if (st.drop >= 1) {
          st.phase = 'close';
          st.t = 0;
          // the nearest plushie under the claw, if it is close enough
          let best: Toy | null = null, gap = 99;
          for (const t of toys) {
            if (t.gone) continue;
            const d = Math.hypot(t.x - st.x, (t.z - st.z) * 110);
            if (d < gap) (gap = d), (best = t);
            // everything nearby gets a little shove
            if (d < 56) t.wob = Math.max(t.wob, 0.1 * (1 - d / 56));
          }
          const grab = gap <= REACH ? best : null;
          held = null;
          (st as Any).target = grab;
          // a sloppy grab is more likely to slip on the way up
          slipAt = grab && Math.random() < 0.05 + (gap / REACH) * 0.4 ? 0.3 + Math.random() * 0.45 : -1;
          (st as Any).near = gap < 42;
        }
      } else if (st.phase === 'close') {
        st.t += dt;
        st.open += (0 - st.open) * Math.min(1, dt * 9);
        if (st.t > 0.45) {
          st.phase = 'up';
          held = (st as Any).target ?? null;
        }
      } else if (st.phase === 'up') {
        st.drop = Math.max(0, st.drop - dt * 0.8);
        if (held && slipAt > 0 && st.drop < slipAt) {
          // it slips, and tumbles back onto the pile
          const t = held;
          held = null;
          t.dy = -(floorY(t.z) - (hubRest() + (hubDown() - hubRest()) * st.drop) - 70);
          t.vy = 0;
          t.x = st.x;
          t.z = st.z;
          st.open = 0.5;
          slipAt = -2;
          say.textContent = 'Nooo, it slipped! So close…';
        }
        if (st.drop <= 0) {
          if (held) st.phase = 'carry';
          else {
            if (slipAt !== -2) say.textContent = (st as Any).near ? 'So close! Just a little off.' : 'The claw closes on thin air… try again!';
            finish(null);
          }
        }
      } else if (st.phase === 'carry') {
        const dx = CHUTE.x - st.x, dz = CHUTE.z - st.z;
        st.vx += (Math.sign(dx) * Math.min(130, Math.abs(dx) * 4) - st.vx) * Math.min(1, dt * 6);
        st.x += st.vx * dt;
        st.z += Math.sign(dz) * Math.min(Math.abs(dz), dt * 0.6);
        if (Math.abs(dx) < 2 && Math.abs(dz) < 0.02) {
          st.phase = 'release';
          st.t = 0;
          st.vx = 0;
        }
      } else if (st.phase === 'release') {
        st.t += dt;
        st.open += (1 - st.open) * Math.min(1, dt * 12);
        if (st.t > 0.25 && held) {
          const t = held;
          held = null;
          (st as Any).falling = t;
          t.x = CHUTE.x;
          t.z = CHUTE.z;
          t.dy = -(floorY(CHUTE.z) - hubRest() - 70);
          t.vy = 0;
          (t as Any).sink = true;
        }
        if (st.t > 1.05) {
          const t = (st as Any).falling as Toy;
          (st as Any).falling = null;
          for (let i = 0; i < 40; i++) sparks.push({ x: CHUTE.x + 20, y: floorY(CHUTE.z) - 20, vx: Math.random() * 260 - 60, vy: -Math.random() * 260 - 60, life: 1, hue: Math.random() * 360 });
          finish(t);
        }
      }
      // the cable swings against every change of speed, then settles
      const acc = (st.vx - before) / Math.max(dt, 0.001);
      st.av += (-st.ang * 38 - st.av * 5 - acc * 0.0005 * 38) * dt;
      st.ang += st.av * dt;
      // toys settle, fall and bounce
      for (const t of toys) {
        t.wob *= 1 - Math.min(1, dt * 2.5);
        if (t.dy < 0 || t.vy) {
          t.vy += 900 * dt;
          t.dy += t.vy * dt;
          if ((t as Any).sink) {
            if (t.dy > 30) (t.gone = true), (t.dy = 0), (t.vy = 0);
          } else if (t.dy >= 0) {
            t.dy = 0;
            t.vy = t.vy > 90 ? -t.vy * 0.32 : 0;
            t.wob = 0.12;
          }
        }
      }
      for (const p of sparks) (p.x += p.vx * dt), (p.y += p.vy * dt), (p.vy += 500 * dt), (p.life -= dt * 0.9);
      while (sparks.length && sparks[0].life <= 0) sparks.shift();
      draw();
      requestAnimationFrame(frame);
    };
    draw();
    requestAnimationFrame(frame);
    btn.addEventListener('click', () => {
      if (st.phase !== 'aim' || !coinsLeft()) return;
      localStorage.setItem(coinKey(), String(COINS - coinsLeft() + 1));
      m.querySelector<HTMLElement>('[data-coins]')!.innerHTML = coinsHtml(coinsLeft());
      btn.disabled = true;
      m.querySelector('.cm-win')?.remove();
      say.textContent = 'Down it goes…';
      st.phase = 'open';
      st.t = 0;
    });
  },
};
