// Mini golf: six little holes. You each play them on your own phone and the
// scorecard compares. Pull back anywhere on the green and let go to putt.

import { calm, type Ctx, type Game } from './core';

interface Hole {
  tee: [number, number];
  cup: [number, number];
  par: number;
  /** wooden blocks: x, y, width, height */
  walls: [number, number, number, number][];
}
const W = 300, H = 420, R = 6.5, CUP = 10;
/** how far back you can pull (in green units), and how hard a full pull hits */
const PULL = 220, POWER = 1150;
const HOLES: Hole[] = [
  { tee: [150, 372], cup: [150, 70], par: 2, walls: [] },
  { tee: [150, 380], cup: [150, 60], par: 3, walls: [[70, 205, 160, 16]] },
  { tee: [250, 380], cup: [50, 60], par: 3, walls: [[0, 150, 200, 16], [100, 275, 200, 16]] },
  { tee: [150, 385], cup: [150, 55], par: 3, walls: [[75, 150, 32, 32], [193, 150, 32, 32], [134, 245, 32, 32]] },
  { tee: [60, 380], cup: [240, 60], par: 3, walls: [[0, 215, 122, 16], [178, 215, 122, 16], [110, 115, 80, 14]] },
  { tee: [258, 392], cup: [42, 48], par: 4, walls: [[0, 110, 212, 14], [88, 215, 212, 14], [0, 320, 212, 14]] },
];

interface Ball { x: number; y: number; vx: number; vy: number; strokes: number; hole: number; sunk: number }

function draw(x: CanvasRenderingContext2D, h: Hole, b: Ball, aim: { dx: number; dy: number } | null) {
  x.setTransform(2, 0, 0, 2, 0, 0);
  // the green, mown in stripes
  x.fillStyle = '#7cc46a';
  x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,0.07)';
  for (let y = 0; y < H; y += 60) x.fillRect(0, y, W, 30);
  x.strokeStyle = '#5a9a4c';
  x.lineWidth = 6;
  x.strokeRect(3, 3, W - 6, H - 6);
  // the tee mat
  x.fillStyle = 'rgba(40,90,40,0.35)';
  x.beginPath();
  x.roundRect(h.tee[0] - 16, h.tee[1] - 9, 32, 18, 5);
  x.fill();
  for (const [wx, wy, ww, wh] of h.walls) {
    x.fillStyle = 'rgba(30,60,30,0.25)';
    x.beginPath();
    x.roundRect(wx + 2, wy + 4, ww, wh, 5);
    x.fill();
    x.fillStyle = '#b98352';
    x.beginPath();
    x.roundRect(wx, wy, ww, wh, 5);
    x.fill();
    x.fillStyle = 'rgba(255,255,255,0.22)';
    x.fillRect(wx + 3, wy + 2, ww - 6, 3);
  }
  // the cup and its flag
  x.fillStyle = '#23361f';
  x.beginPath();
  x.arc(h.cup[0], h.cup[1], CUP, 0, 7);
  x.fill();
  x.strokeStyle = '#f5f0e6';
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(h.cup[0], h.cup[1]);
  x.lineTo(h.cup[0], h.cup[1] - 34);
  x.stroke();
  x.fillStyle = '#e85f6a';
  x.beginPath();
  x.moveTo(h.cup[0], h.cup[1] - 34);
  x.lineTo(h.cup[0] + 18, h.cup[1] - 27);
  x.lineTo(h.cup[0], h.cup[1] - 20);
  x.fill();
  if (aim) {
    const len = Math.hypot(aim.dx, aim.dy);
    const p = Math.min(1, len / PULL);
    // the line warms from white to red the harder you pull
    x.strokeStyle = `rgba(255,${Math.round(255 - p * 170)},${Math.round(255 - p * 190)},${0.6 + p * 0.4})`;
    x.lineWidth = 3 + p * 2;
    x.setLineDash([2, 9]);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(b.x, b.y);
    x.lineTo(b.x + (aim.dx / (len || 1)) * (28 + p * 150), b.y + (aim.dy / (len || 1)) * (28 + p * 150));
    x.stroke();
    x.setLineDash([]);
  }
  if (b.sunk) return;
  x.fillStyle = 'rgba(20,50,20,0.3)';
  x.beginPath();
  x.ellipse(b.x + 2, b.y + 3, R, R * 0.8, 0, 0, 7);
  x.fill();
  x.fillStyle = '#fff';
  x.beginPath();
  x.arc(b.x, b.y, R, 0, 7);
  x.fill();
}

/** move the ball a little; true while it is still rolling */
function step(h: Hole, b: Ball, dt: number) {
  const sub = 4;
  for (let s = 0; s < sub; s++) {
    b.x += (b.vx * dt) / sub;
    b.y += (b.vy * dt) / sub;
    if (b.x < R + 6) (b.x = R + 6), (b.vx = Math.abs(b.vx) * 0.8);
    if (b.x > W - R - 6) (b.x = W - R - 6), (b.vx = -Math.abs(b.vx) * 0.8);
    if (b.y < R + 6) (b.y = R + 6), (b.vy = Math.abs(b.vy) * 0.8);
    if (b.y > H - R - 6) (b.y = H - R - 6), (b.vy = -Math.abs(b.vy) * 0.8);
    for (const [wx, wy, ww, wh] of h.walls) {
      const nx = Math.max(wx, Math.min(wx + ww, b.x)), ny = Math.max(wy, Math.min(wy + wh, b.y));
      const dx = b.x - nx, dy = b.y - ny;
      const d = Math.hypot(dx, dy);
      if (d >= R) continue;
      // push the ball out of the block and bounce it off that side
      const ux = d ? dx / d : 0, uy = d ? dy / d : -1;
      b.x = nx + ux * R;
      b.y = ny + uy * R;
      const dot = b.vx * ux + b.vy * uy;
      if (dot < 0) {
        b.vx = (b.vx - 2 * dot * ux) * 0.82;
        b.vy = (b.vy - 2 * dot * uy) * 0.82;
      }
    }
  }
  const f = Math.exp(-1.5 * dt);
  b.vx *= f;
  b.vy *= f;
  const speed = Math.hypot(b.vx, b.vy);
  const toCup = Math.hypot(b.x - h.cup[0], b.y - h.cup[1]);
  if (toCup < CUP - 1 && speed < 300) {
    b.vx = b.vy = 0;
    b.sunk = 1;
    return false;
  }
  if (speed < 9) {
    b.vx = b.vy = 0;
    return false;
  }
  return true;
}

const name = (strokes: number, par: number) => (strokes === 1 ? 'Hole in one! 🤩' : strokes < par ? 'Under par! 🐦' : strokes === par ? 'Par 👌' : strokes === par + 1 ? 'So close!' : 'In it goes!');

export const golf: Game = {
  kind: 'golf', name: 'Mini golf', icon: '⛳', blurb: 'Six holes. Fewest putts wins.', cat: 'play', poll: 6000,
  html(c) {
    const g = c.g;
    const mine: number[] = g.mine, theirs: number[] = g.theirs;
    const n = mine.length;
    const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
    const card = `
      <table class="gf-card"><tr><th></th>${HOLES.map((_, i) => `<th class="${i === n && !g.over ? 'now' : ''}">${i + 1}</th>`).join('')}<th>∑</th></tr>
        <tr><td>Par</td>${HOLES.map((h) => `<td>${h.par}</td>`).join('')}<td>${sum(HOLES.map((h) => h.par))}</td></tr>
        <tr><td>You</td>${HOLES.map((_, i) => `<td>${mine[i] ?? ''}</td>`).join('')}<td><b>${n ? sum(mine) : ''}</b></td></tr>
        <tr><td>${c.their}</td>${HOLES.map((_, i) => `<td>${theirs[i] ?? (i < g.theirCount ? '·' : '')}</td>`).join('')}<td><b>${theirs.length === HOLES.length ? sum(theirs) : ''}</b></td></tr></table>`;
    if (g.over) {
      const a = sum(mine), b = sum(theirs);
      return `<p class="ar-status win">${a < b ? 'You win! 🎉' : a > b ? `${c.their} wins 🏆` : "It's a draw! 🤝"}</p>${card}<button class="btn primary" data-next>Play another round →</button>`;
    }
    if (n >= HOLES.length) return `${card}<div class="du-wait"><span>⛳</span><b>Round finished: ${sum(mine)} putts</b><small>Waiting for ${c.their} to finish (${g.theirCount} of ${HOLES.length} holes).</small></div>`;
    return `
      <p class="gf-top"><b>Hole ${n + 1}</b><span>Par ${HOLES[n].par}</span><span data-strokes>Putts: ${c.ui.ball?.hole === n ? c.ui.ball.strokes : 0}</span></p>
      <canvas class="gf-green" width="${W * 2}" height="${H * 2}" data-green aria-label="The green"></canvas>
      <p class="tiny muted" data-tip>Pull back anywhere on the green, then let go to putt. Pull further to hit harder.</p>
      ${card}`;
  },
  wire(c) {
    c.on('[data-next]', () => c.next());
    const cv = c.root.querySelector<HTMLCanvasElement>('[data-green]');
    if (!cv) return;
    const n: number = c.g.mine.length;
    const h = HOLES[n];
    if (!c.ui.ball || c.ui.ball.hole !== n) c.ui.ball = { x: h.tee[0], y: h.tee[1], vx: 0, vy: 0, strokes: 0, hole: n, sunk: 0 };
    const b: Ball = c.ui.ball;
    const x = cv.getContext('2d')!;
    let aim: { sx: number; sy: number; dx: number; dy: number } | null = null;
    let last = performance.now();
    let rolling = Math.hypot(b.vx, b.vy) > 0;
    const at = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
    };
    const sink = () => {
      c.root.querySelector('[data-tip]')!.textContent = name(b.strokes, h.par);
      b.sunk = 2;
      setTimeout(() => c.send('hole', { n, strokes: b.strokes }), calm() ? 300 : 1100);
    };
    const frame = (now: number) => {
      if (!cv.isConnected) return;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (rolling) {
        rolling = step(h, b, dt);
        if (!rolling && b.sunk === 1) sink();
        // ten putts is plenty: pick it up
        else if (!rolling && b.strokes >= 10 && !b.sunk) {
          b.sunk = 1;
          sink();
        }
      }
      draw(x, h, b, aim);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    if (b.sunk === 1) sink();
    cv.addEventListener('pointerdown', (e) => {
      if (rolling || b.sunk) return;
      cv.setPointerCapture(e.pointerId);
      const [px, py] = at(e);
      aim = { sx: px, sy: py, dx: 0, dy: 0 };
    });
    cv.addEventListener('pointermove', (e) => {
      if (!aim) return;
      const [px, py] = at(e);
      aim.dx = aim.sx - px;
      aim.dy = aim.sy - py;
    });
    const release = () => {
      if (!aim) return;
      const len = Math.hypot(aim.dx, aim.dy);
      if (len > 8) {
        const power = (Math.min(PULL, len) / PULL) * POWER;
        b.vx = (aim.dx / len) * power;
        b.vy = (aim.dy / len) * power;
        b.strokes++;
        rolling = true;
        c.root.querySelector('[data-strokes]')!.textContent = `Putts: ${b.strokes}`;
      }
      aim = null;
    };
    cv.addEventListener('pointerup', release);
    cv.addEventListener('pointercancel', () => (aim = null));
  },
};
