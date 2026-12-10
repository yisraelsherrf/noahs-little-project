// Looking through the lighthouse telescope: every dream is a star.
// Send a dream up and it flies into the sky as a shooting star and stays
// there. Tap a star to read it. When a dream comes true its star turns gold,
// and the gold ones join up into your own constellation.

import './sky.css';
import { api, ApiError, me, partnerOf, type Dream, type DreamKind, type People } from '../net/api';
import { escapeHtml as esc } from '../ui/panels';

const KINDS: { kind: DreamKind; icon: string; label: string }[] = [
  { kind: 'place', icon: '🌍', label: 'A place' },
  { kind: 'do', icon: '✨', label: 'To do' },
  { kind: 'someday', icon: '🏡', label: 'Someday' },
];
/** star colours, as "r, g, b" */
const COLOR: Record<DreamKind | 'done', string> = {
  place: '159, 212, 255',
  do: '255, 179, 199',
  someday: '205, 184, 255',
  done: '255, 215, 106',
};

interface Pt {
  x: number;
  y: number;
}
interface Flight {
  from: Pt;
  to: Pt;
  ctrl: Pt;
  t0: number;
  ms: number;
  color: string;
  trail: Pt[];
  done: () => void;
}
interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t0: number;
  color: string;
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const day = (t: number) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export class Sky {
  private root: HTMLDivElement;
  private canvas: HTMLCanvasElement;
  private g: CanvasRenderingContext2D;
  private lines: SVGSVGElement;
  private starLayer: HTMLDivElement;
  private card: HTMLDivElement;
  private note: HTMLDivElement;
  private count: HTMLDivElement;
  private empty: HTMLDivElement;
  private input: HTMLInputElement;
  private dreams: Dream[] = [];
  private people: People = {};
  private stars = new Map<number, HTMLButtonElement>();
  private selected: number | null = null;
  private removing = false;
  private kind: DreamKind = 'place';
  /** the kind whose stars are lit up (the others dim), after tapping its tab */
  private focus: DreamKind | null = null;
  private far: { x: number; y: number; r: number; a: number; sp: number; ph: number }[] = [];
  private flights: Flight[] = [];
  private sparks: Spark[] = [];
  private raf = 0;
  private timer = 0;
  private noteTimer = 0;
  private busy = false;
  private lineHtml = '';
  private w = 0;
  private h = 0;
  /** called after the sky closes */
  onClose: () => void = () => {};

  constructor(parent: HTMLElement) {
    this.root = document.createElement('div');
    this.root.className = 'sky';
    this.root.innerHTML = `
      <canvas class="sky-bg"></canvas>
      <svg class="sky-lines" aria-hidden="true"></svg>
      <div class="sky-stars"></div>
      <div class="sky-empty">The sky is waiting.<br />Send up your first dream.</div>
      <div class="sky-top">
        <button class="round-btn show back" data-back><span>‹</span> Lighthouse</button>
        <div class="place"><span class="place-icon">🔭</span><span>Our sky</span></div>
      </div>
      <div class="sky-count" aria-live="polite"></div>
      <div class="sky-note" role="status"></div>
      <div class="sky-card" role="dialog" aria-label="A wish"></div>
      <form class="sky-dock" autocomplete="off">
        <div class="sky-kinds" role="radiogroup" aria-label="What kind of wish">
          ${KINDS.map((k) => `<button type="button" role="radio" class="sky-kind k-${k.kind}" data-kind="${k.kind}"><i></i>${k.icon} ${k.label}</button>`).join('')}
        </div>
        <div class="sky-row">
          <input class="sky-input" maxlength="160" placeholder="One day we'll…" aria-label="Your wish" enterkeyhint="send" />
          <button class="sky-send" aria-label="Send it up"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3.2l2.3 5.6 6 .5-4.6 3.9 1.4 5.9L12 16l-5.1 3.1 1.4-5.9-4.6-3.9 6-.5z" fill="currentColor"/></svg></button>
        </div>
      </form>`;
    parent.appendChild(this.root);
    const q = <T extends Element>(s: string) => this.root.querySelector<T>(s)!;
    this.canvas = q('.sky-bg');
    this.g = this.canvas.getContext('2d')!;
    this.lines = q('.sky-lines');
    this.starLayer = q('.sky-stars');
    this.card = q('.sky-card');
    this.note = q('.sky-note');
    this.count = q('.sky-count');
    this.empty = q('.sky-empty');
    this.input = q('.sky-input');

    // nothing behind the sky should feel these
    for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'click'] as const)
      this.root.addEventListener(ev, (e) => e.stopPropagation());
    q<HTMLButtonElement>('[data-back]').addEventListener('click', () => this.close());
    this.root.querySelectorAll<HTMLButtonElement>('[data-kind]').forEach((b) =>
      b.addEventListener('click', () => {
        const k = b.dataset.kind as DreamKind;
        // tapping a tab lights up its stars; tapping it again shows them all
        this.focus = this.focus === k ? null : k;
        this.setKind(k);
        this.placeStars();
      }),
    );
    q<HTMLFormElement>('.sky-dock').addEventListener('submit', (e) => {
      e.preventDefault();
      this.send();
    });
    // tapping the empty sky puts the card away
    this.starLayer.addEventListener('click', (e) => e.target === this.starLayer && this.select(null));
    addEventListener('keydown', (e) => {
      if (!this.isOpen || e.key !== 'Escape') return;
      if (this.selected != null) this.select(null);
      else this.close();
    });
    addEventListener('resize', () => this.isOpen && this.layout());
    // keep the writing bar above the phone's keyboard
    const vv = window.visualViewport;
    const lift = () => this.root.style.setProperty('--kb', `${vv ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0}px`);
    vv?.addEventListener('resize', lift);
    vv?.addEventListener('scroll', lift);
    document.addEventListener('visibilitychange', () => {
      if (this.isOpen && !document.hidden) this.refresh();
    });
    this.setKind('place');
  }

  get isOpen() {
    return this.root.classList.contains('open');
  }

  /** open from a point on screen (the telescope), like putting your eye to it */
  async open(from: Pt) {
    if (this.isOpen) return;
    this.root.style.setProperty('--ox', `${from.x}px`);
    this.root.style.setProperty('--oy', `${from.y}px`);
    this.select(null);
    this.input.value = '';
    this.focus = null;
    this.root.classList.add('open');
    this.layout();
    this.loop();
    await this.refresh(true);
    // closed again while the stars were loading: don't keep checking in the background
    if (!this.isOpen) return;
    clearInterval(this.timer);
    this.timer = window.setInterval(() => !document.hidden && !this.busy && this.refresh(), 10_000);
  }

  close() {
    if (!this.isOpen) return;
    this.root.classList.remove('open');
    clearInterval(this.timer);
    cancelAnimationFrame(this.raf);
    this.input.blur();
    this.onClose();
  }

  // ---------- the sky itself ----------

  /** the part of the screen stars live in: under the top bar, above the writing bar */
  private area() {
    const top = 78;
    const bottom = (this.root.querySelector<HTMLElement>('.sky-dock')?.offsetHeight ?? 120) + 34;
    return { x: 14, y: top, w: this.w - 28, h: Math.max(120, this.h - top - bottom) };
  }
  private at(d: { x: number; y: number }): Pt {
    const a = this.area();
    return { x: a.x + d.x * a.w, y: a.y + d.y * a.h };
  }

  private layout() {
    const r = this.root.getBoundingClientRect();
    this.w = r.width;
    this.h = r.height;
    const dpr = Math.min(devicePixelRatio || 1, 2.5);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.lines.setAttribute('viewBox', `0 0 ${this.w} ${this.h}`);
    // the far-away stars: always the same sky, whatever the screen
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    this.far = Array.from({ length: Math.round((this.w * this.h) / 3200) }, () => ({
      x: rnd() * this.w,
      y: Math.pow(rnd(), 1.25) * this.h * 0.92,
      r: 0.35 + Math.pow(rnd(), 3) * 1.15,
      a: 0.25 + rnd() * 0.55,
      sp: 0.4 + rnd() * 1.3,
      ph: rnd() * 6.28,
    }));
    this.placeStars();
  }

  private loop() {
    cancelAnimationFrame(this.raf);
    const frame = (now: number) => {
      this.draw(now);
      if (this.isOpen && (!still() || this.flights.length || this.sparks.length)) this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  private draw(now: number) {
    const g = this.g;
    g.clearRect(0, 0, this.w, this.h);
    const calm = still();
    for (const s of this.far) {
      g.globalAlpha = calm ? s.a : s.a * (0.62 + 0.38 * Math.sin(now * 0.001 * s.sp + s.ph));
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(s.x, s.y, s.r, 0, 6.3);
      g.fill();
    }
    // shooting stars
    this.flights = this.flights.filter((f) => {
      const t = Math.min(1, (now - f.t0) / f.ms);
      const e = easeOut(t);
      const u = 1 - e;
      const p = { x: u * u * f.from.x + 2 * u * e * f.ctrl.x + e * e * f.to.x, y: u * u * f.from.y + 2 * u * e * f.ctrl.y + e * e * f.to.y };
      f.trail.push(p);
      if (f.trail.length > 26) f.trail.shift();
      g.lineCap = 'round';
      for (let i = 1; i < f.trail.length; i++) {
        const k = i / f.trail.length;
        g.globalAlpha = k * k * 0.9 * (1 - t * 0.35);
        g.strokeStyle = `rgb(${f.color})`;
        g.lineWidth = 0.6 + k * 3.2;
        g.beginPath();
        g.moveTo(f.trail[i - 1].x, f.trail[i - 1].y);
        g.lineTo(f.trail[i].x, f.trail[i].y);
        g.stroke();
      }
      g.globalAlpha = 1;
      const glow = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, 16);
      glow.addColorStop(0, 'rgba(255,255,255,1)');
      glow.addColorStop(0.25, `rgba(${f.color}, 0.8)`);
      glow.addColorStop(1, `rgba(${f.color}, 0)`);
      g.fillStyle = glow;
      g.beginPath();
      g.arc(p.x, p.y, 16, 0, 6.3);
      g.fill();
      if (t < 1) return true;
      this.burst(f.to, f.color);
      f.done();
      return false;
    });
    // the little burst when one lands
    this.sparks = this.sparks.filter((s) => {
      const t = (now - s.t0) / 700;
      if (t >= 1) return false;
      const e = easeOut(t);
      g.globalAlpha = (1 - t) * 0.9;
      g.fillStyle = `rgb(${s.color})`;
      g.beginPath();
      g.arc(s.x + s.vx * e, s.y + s.vy * e, 1.6 * (1 - t) + 0.4, 0, 6.3);
      g.fill();
      return true;
    });
    g.globalAlpha = 1;
  }

  private burst(at: Pt, color: string) {
    const t0 = performance.now();
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.283 + Math.random() * 0.4;
      const d = 16 + Math.random() * 26;
      this.sparks.push({ x: at.x, y: at.y, vx: Math.cos(a) * d, vy: Math.sin(a) * d, t0, color: i % 3 ? color : '255, 255, 255' });
    }
  }

  /** a shooting star from one point to another; resolves when it lands */
  private fly(from: Pt, to: Pt, color: string) {
    if (still()) return Promise.resolve();
    return new Promise<void>((done) => {
      const mx = (from.x + to.x) / 2;
      const my = (from.y + to.y) / 2;
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      // bend the path a little, always arcing up and over
      const side = dx >= 0 ? -1 : 1;
      const ctrl = { x: mx + dy * 0.28 * side, y: my - Math.abs(dx) * 0.28 - 30 };
      this.flights.push({ from, to, ctrl, t0: performance.now(), ms: 950 + Math.hypot(dx, dy) * 0.5, color, trail: [], done });
      this.loop();
    });
  }

  // ---------- the stars ----------

  private async refresh(first = false) {
    const slot = me();
    if (!slot) return;
    try {
      const s = await api.dreams.get(slot);
      if (!this.isOpen || this.busy) return;
      const known = new Set(this.dreams.map((d) => d.id));
      const fresh = first ? [] : s.dreams.filter((d) => !known.has(d.id));
      this.people = s.people;
      this.dreams = s.dreams;
      // the other one just sent a dream up while you were watching
      const theirs = fresh.filter((d) => d.addedBy !== slot);
      this.placeStars(new Set(theirs.map((d) => d.id)));
      for (const d of theirs) {
        const to = this.at(d);
        const from = { x: to.x < this.w / 2 ? this.w + 20 : -20, y: this.h * 0.55 };
        this.fly(from, to, COLOR[d.kind]).then(() => this.stars.get(d.id)?.classList.remove('unborn'));
      }
      if (theirs.length) this.say(`${this.them()} just sent up a wish ✨`);
    } catch (e) {
      if (first) this.say(e instanceof ApiError ? e.message : "Couldn't reach the sky right now.");
    }
  }

  private them() {
    const slot = me();
    return (slot && this.people[partnerOf(slot)]) || 'Your person';
  }

  /** put every dream's star in place; ones in `hidden` wait for their shooting star to land */
  private placeStars(hidden = new Set<number>()) {
    const ids = new Set(this.dreams.map((d) => d.id));
    for (const [id, el] of this.stars) {
      if (!ids.has(id)) {
        el.remove();
        this.stars.delete(id);
      }
    }
    for (const d of this.dreams) {
      let el = this.stars.get(d.id);
      if (!el) {
        el = document.createElement('button');
        el.type = 'button';
        el.innerHTML = '<i></i>';
        el.addEventListener('click', () => this.select(this.selected === d.id ? null : d.id));
        if (hidden.has(d.id)) el.classList.add('unborn');
        this.starLayer.appendChild(el);
        this.stars.set(d.id, el);
      }
      const p = this.at(d);
      const lit = this.focus ? (d.kind === this.focus ? ' lit' : ' dim') : '';
      el.className = `star k-${d.done ? 'done' : d.kind}${el.classList.contains('unborn') ? ' unborn' : ''}${this.selected === d.id ? ' on' : ''}${lit}`;
      el.style.left = `${p.x}px`;
      el.style.top = `${p.y}px`;
      el.style.setProperty('--c', COLOR[d.done ? 'done' : d.kind]);
      el.style.setProperty('--s', `${7 + (d.id % 4)}px`);
      el.style.setProperty('--d', `${-((d.id * 0.37) % 4).toFixed(2)}s`);
      el.setAttribute('aria-label', `${d.done ? 'Came true: ' : ''}${d.text}`);
    }
    // the dreams that came true join up, in the order they came true
    const gold = this.dreams.filter((d) => d.done).sort((a, b) => a.done! - b.done!);
    const pts = gold.map((d) => this.at(d));
    const line = pts.length > 1 ? `<polyline points="${pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}" pathLength="1" />` : '';
    // only redraw (and re-animate) the constellation when it really changed
    if (line !== this.lineHtml) this.lines.innerHTML = this.lineHtml = line;
    const n = this.dreams.length;
    this.empty.classList.toggle('show', n === 0);
    this.root.classList.toggle('focusing', !!this.focus);
    if (this.focus) {
      const mine = this.dreams.filter((d) => d.kind === this.focus);
      const open = mine.filter((d) => !d.done).length;
      const label = { place: open === 1 ? 'place to go' : 'places to go', do: open === 1 ? 'thing to do' : 'things to do', someday: open === 1 ? 'someday dream' : 'someday dreams' }[this.focus];
      const done = mine.length - open;
      this.count.textContent = mine.length ? `${open} ${label}${done ? `, ${done} came true` : ''} · tap again for all` : `None of these yet. Send one up!`;
    } else this.count.textContent = n === 0 ? '' : `${n} ${n === 1 ? 'wish' : 'wishes'} up there${gold.length ? `, ${gold.length} came true` : ''}`;
    if (this.selected != null && !ids.has(this.selected)) this.select(null);
    else if (this.selected != null) this.showCard();
  }

  private select(id: number | null) {
    this.selected = id;
    this.removing = false;
    for (const [sid, el] of this.stars) el.classList.toggle('on', sid === id);
    if (id == null) this.card.classList.remove('show');
    else this.showCard();
  }

  private showCard() {
    const d = this.dreams.find((x) => x.id === this.selected);
    const slot = me();
    if (!d || !slot) return this.card.classList.remove('show');
    const who = d.addedBy === slot ? 'you' : esc(this.them());
    const icon = KINDS.find((k) => k.kind === d.kind)!.icon;
    this.card.innerHTML = `
      <p class="sky-card-text"><span aria-hidden="true">${d.done ? '🌟' : icon}</span> ${esc(d.text)}</p>
      <p class="sky-card-sub">${d.done ? `Came true on ${day(d.done)}` : `Sent up by ${who} on ${day(d.created)}`}</p>
      <div class="sky-card-acts">
        ${
          d.done
            ? '<button class="sky-quiet" data-undo>Not yet after all</button>'
            : `<button class="sky-btn" data-done>It came true</button>
               <button class="sky-quiet" data-remove>${this.removing ? 'Tap again to remove' : 'Remove'}</button>`
        }
      </div>`;
    // sit beside the star, growing out of it
    const p = this.at(d);
    const cw = Math.min(280, this.w - 28);
    const left = Math.max(14, Math.min(this.w - cw - 14, p.x - cw / 2));
    const below = p.y < this.h * 0.45;
    this.card.style.width = `${cw}px`;
    this.card.style.left = `${left}px`;
    this.card.style.top = below ? `${p.y + 22}px` : '';
    this.card.style.bottom = below ? '' : `${this.h - p.y + 22}px`;
    this.card.style.transformOrigin = `${p.x - left}px ${below ? '0%' : '100%'}`;
    this.card.classList.add('show');
    this.card.querySelector('[data-done]')?.addEventListener('click', () => this.act(() => api.dreams.done(slot, d.id, true), d.id, true));
    this.card.querySelector('[data-undo]')?.addEventListener('click', () => this.act(() => api.dreams.done(slot, d.id, false), d.id));
    this.card.querySelector('[data-remove]')?.addEventListener('click', () => {
      if (!this.removing) {
        this.removing = true;
        return this.showCard();
      }
      this.act(() => api.dreams.remove(slot, d.id));
    });
  }

  private async act(fn: () => Promise<{ people: People; dreams: Dream[] }>, id?: number, celebrate = false) {
    if (this.busy) return;
    this.busy = true;
    try {
      const s = await fn();
      this.people = s.people;
      this.dreams = s.dreams;
      this.placeStars();
      if (celebrate && id != null) {
        const d = this.dreams.find((x) => x.id === id);
        if (d) {
          this.burst(this.at(d), COLOR.done);
          this.loop();
        }
        this.say('A wish came true 🌟');
      }
    } catch (e) {
      this.say(e instanceof ApiError ? e.message : 'Something went wrong');
    } finally {
      this.busy = false;
    }
  }

  // ---------- sending one up ----------

  private setKind(kind: DreamKind) {
    this.kind = kind;
    this.root.querySelectorAll<HTMLButtonElement>('[data-kind]').forEach((b) => {
      const on = b.dataset.kind === kind;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', String(on));
    });
  }

  /** a free place in the sky, as far from the other stars as we can find */
  private freeSpot() {
    let best = { x: 0.5, y: 0.4 };
    let gap = -1;
    for (let i = 0; i < 80; i++) {
      const c = { x: 0.06 + Math.random() * 0.88, y: 0.04 + Math.random() * 0.92 };
      const g = this.dreams.reduce((m, d) => Math.min(m, Math.hypot((d.x - c.x) * 0.6, d.y - c.y)), 9);
      if (g > gap) {
        gap = g;
        best = c;
      }
    }
    return best;
  }

  private async send() {
    const slot = me();
    const text = this.input.value.trim();
    if (!slot || this.busy) return;
    if (!text) return this.input.focus();
    this.busy = true;
    this.select(null);
    const kind = this.kind;
    const spot = this.freeSpot();
    const box = this.input.getBoundingClientRect();
    const root = this.root.getBoundingClientRect();
    const from = { x: box.left - root.left + Math.min(box.width * 0.5, 120), y: box.top - root.top };
    this.input.value = '';
    this.input.blur();
    // it takes off straight away; the server catches up while it flies
    const flight = this.fly(from, this.at(spot), COLOR[kind]);
    try {
      const before = new Set(this.dreams.map((d) => d.id));
      const s = await api.dreams.add(slot, text, kind, spot);
      const born = s.dreams.find((d) => !before.has(d.id) && d.addedBy === slot);
      this.people = s.people;
      this.dreams = s.dreams;
      this.placeStars(new Set(born ? [born.id] : []));
      await flight;
      if (born) this.stars.get(born.id)?.classList.remove('unborn');
      this.say('Your wish is up there now ✨');
    } catch (e) {
      await flight;
      this.input.value = text;
      this.say(e instanceof ApiError ? e.message : "That one didn't make it. Try again?");
    } finally {
      this.busy = false;
    }
  }

  private say(msg: string) {
    this.note.textContent = msg;
    this.note.classList.add('show');
    clearTimeout(this.noteTimer);
    this.noteTimer = window.setTimeout(() => this.note.classList.remove('show'), 3200);
  }
}
