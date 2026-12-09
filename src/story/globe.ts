// The globe at the seaplane dock. Spin it with a finger, search a place and
// pin it: a heart for where you've been, a star for where you want to go.
// When a pin goes in, the little seaplane flies there from the last one.

import './globe.css';
import type { GeoPermissibleObjects, GeoProjection } from 'd3-geo';
import { api, ApiError, me, partnerOf, type People, type Pin, type PinKind } from '../net/api';
import { escapeHtml as esc } from '../ui/panels';

type Geo = typeof import('d3-geo');
interface Place {
  name: string;
  cc: string | null;
  lat: number;
  lon: number;
  key: string;
}
interface Pt {
  x: number;
  y: number;
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** 🇮🇹 from "IT" */
export function flag(cc: string | null) {
  if (!cc || cc === 'AQ') return cc === 'AQ' ? '🧊' : '📍';
  return String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}
let regions: Intl.DisplayNames | null = null;
export function country(cc: string | null) {
  if (!cc) return '';
  try {
    regions ??= new Intl.DisplayNames(undefined, { type: 'region' });
    return regions.of(cc) ?? '';
  } catch {
    return '';
  }
}
/** "Mar 2027" or "Mar 4, 2027" from YYYY-MM-DD */
export function dayText(day: string, short = false) {
  const d = new Date(`${day}T12:00:00`);
  return d.toLocaleDateString(undefined, short ? { month: 'short', year: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' });
}

const KINDS: { kind: PinKind; icon: string; label: string }[] = [
  { kind: 'want', icon: '⭐', label: 'We want to go' },
  { kind: 'been', icon: '❤️', label: "We've been" },
];

export class Globe {
  private root: HTMLDivElement;
  private canvas: HTMLCanvasElement;
  private g: CanvasRenderingContext2D;
  private pinLayer: HTMLDivElement;
  private card: HTMLDivElement;
  private note: HTMLDivElement;
  private count: HTMLDivElement;
  private input: HTMLInputElement;
  private list: HTMLDivElement;
  private pinEls = new Map<number, HTMLButtonElement>();
  private pins: Pin[] = [];
  private people: People = {};
  private kind: PinKind = 'want';
  private selected: number | null = null;
  private removing = false;
  private busy = false;
  private timer = 0;
  private noteTimer = 0;
  private raf = 0;
  private w = 0;
  private h = 0;
  // the map itself, fetched the first time the globe opens
  private geo: Geo | null = null;
  private land: GeoPermissibleObjects | null = null;
  private proj: GeoProjection | null = null;
  private places: Place[] | null = null;
  // where we're looking: the point of the earth facing us, and how close
  private lon = 15;
  private lat = 25;
  private zoom = 1;
  private vx = 0;
  private vy = 0;
  private idle = true;
  private dirty = true;
  /** a name waiting for a tap on the globe ("drop it here") */
  private dropping: string | null = null;
  /** the seaplane on its way to a new pin */
  private flight: { path: (t: number) => [number, number]; t0: number; ms: number; done: () => void } | null = null;
  private trail: [number, number][] = [];
  onClose: () => void = () => {};

  constructor(parent: HTMLElement) {
    this.root = document.createElement('div');
    this.root.className = 'globe';
    this.root.innerHTML = `
      <canvas class="globe-canvas"></canvas>
      <div class="globe-pins"></div>
      <div class="globe-top">
        <button class="round-btn show back" data-back><span>‹</span> Dock</button>
        <div class="place"><span class="place-icon">🌍</span><span>Our map</span></div>
      </div>
      <div class="globe-count" aria-live="polite"></div>
      <div class="globe-note" role="status"></div>
      <div class="globe-card" role="dialog" aria-label="A place"></div>
      <form class="globe-dock" autocomplete="off">
        <div class="globe-list" role="listbox" aria-label="Places"></div>
        <div class="globe-kinds" role="radiogroup" aria-label="What kind of pin">
          ${KINDS.map((k) => `<button type="button" role="radio" class="globe-kind k-${k.kind}" data-kind="${k.kind}">${k.icon} ${k.label}</button>`).join('')}
        </div>
        <input class="globe-input" maxlength="40" placeholder="Search a city or place…" aria-label="Search a place" enterkeyhint="search" autocapitalize="words" />
      </form>`;
    parent.appendChild(this.root);
    const $ = <T extends HTMLElement>(sel: string) => this.root.querySelector<T>(sel)!;
    this.canvas = $('.globe-canvas');
    this.g = this.canvas.getContext('2d')!;
    this.pinLayer = $('.globe-pins');
    this.card = $('.globe-card');
    this.note = $('.globe-note');
    this.count = $('.globe-count');
    this.input = $('.globe-input');
    this.list = $('.globe-list');
    $('[data-back]').addEventListener('click', () => this.close());
    this.root.querySelectorAll<HTMLButtonElement>('[data-kind]').forEach((b) => b.addEventListener('click', () => this.setKind(b.dataset.kind as PinKind)));
    this.root.querySelector('form')!.addEventListener('submit', (e) => {
      e.preventDefault();
      this.list.querySelector<HTMLButtonElement>('button')?.click();
    });
    this.input.addEventListener('input', () => this.suggest());
    this.input.addEventListener('focus', () => {
      this.select(null);
      this.loadPlaces().then(() => this.suggest());
    });
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.wireDrag();
    addEventListener('resize', () => this.isOpen && this.layout());
    addEventListener('keydown', (e) => e.key === 'Escape' && this.isOpen && (this.selected != null ? this.select(null) : this.close()));
    // the keyboard lifts the search bar with it
    const vv = window.visualViewport;
    vv?.addEventListener('resize', () => {
      const kb = Math.max(0, innerHeight - vv.height - vv.offsetTop);
      this.root.style.setProperty('--kb', `${kb}px`);
      this.root.classList.toggle('typing', kb > 80);
    });
    document.addEventListener('visibilitychange', () => this.isOpen && !document.hidden && this.refresh());
    this.setKind('want');
  }

  get isOpen() {
    return this.root.classList.contains('open');
  }

  /** open from a point on screen (the globe on the dock) */
  async open(from: Pt) {
    if (this.isOpen) return;
    this.root.style.setProperty('--ox', `${from.x}px`);
    this.root.style.setProperty('--oy', `${from.y}px`);
    this.select(null);
    this.input.value = '';
    this.list.innerHTML = '';
    this.dropping = null;
    this.idle = true;
    this.root.classList.add('open');
    this.layout();
    this.loop();
    await Promise.all([this.loadMap(), this.refresh(true)]);
    this.dirty = true;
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

  // ---------- loading ----------

  private async loadMap() {
    if (this.geo) return;
    try {
      const [geo, topo, world] = await Promise.all([import('d3-geo'), import('topojson-client'), import('world-atlas/land-110m.json')]);
      const w = (world as unknown as { default: unknown }).default as Parameters<typeof topo.feature>[0];
      this.land = topo.feature(w, w.objects.land) as GeoPermissibleObjects;
      this.geo = geo;
      this.proj = geo.geoOrthographic().clipAngle(90).precision(0.3);
      this.dirty = true;
    } catch {
      this.say("Couldn't unroll the map. Check your connection.");
    }
  }

  private async loadPlaces() {
    if (this.places) return;
    try {
      const { CITIES } = await import('../shared/cities');
      this.places = CITIES.split('\n').map((l) => {
        const [name, cc, lat, lon] = l.split('|');
        return { name, cc, lat: Number(lat), lon: Number(lon), key: norm(name) };
      });
    } catch {
      this.places = [];
    }
  }

  private async refresh(first = false) {
    const slot = me();
    if (!slot) return;
    try {
      const s = await api.travel.get(slot);
      if (this.busy) return;
      this.people = s.people;
      const fresh = first ? [] : s.pins.filter((p) => !this.pins.some((o) => o.id === p.id));
      this.pins = s.pins;
      this.syncPins();
      // the other one just pinned something: fly over and look
      const theirs = fresh.filter((p) => p.addedBy !== slot).pop();
      if (theirs && !this.flight && this.selected == null && document.activeElement !== this.input) {
        this.say(`${this.them()} pinned ${theirs.name} ${theirs.kind === 'been' ? '❤️' : '⭐'}`);
        this.flyTo(theirs);
      }
      if (first && s.pins.length) {
        const last = s.pins[s.pins.length - 1];
        this.lon = last.lon;
        this.lat = clamp(last.lat, -60, 60);
        this.idle = false;
      }
      this.dirty = true;
    } catch (e) {
      if (first) this.say(e instanceof ApiError ? e.message : "Couldn't reach the dock right now.");
    }
  }

  private them() {
    const slot = me();
    return (slot && this.people[partnerOf(slot)]) || 'Your person';
  }

  // ---------- drawing ----------

  private layout() {
    const r = this.root.getBoundingClientRect();
    this.w = r.width;
    this.h = r.height;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.dirty = true;
  }

  /** where the globe sits: between the top bar and the search bar */
  private frame() {
    const top = 86;
    const bottom = 176;
    const room = Math.max(160, this.h - top - bottom);
    const r = Math.min(this.w * 0.44, room * 0.47, 260);
    return { cx: this.w / 2, cy: top + room * 0.48, r };
  }

  private loop() {
    cancelAnimationFrame(this.raf);
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      this.step(now, dt);
      if (this.dirty) {
        this.draw();
        this.dirty = false;
      }
      if (this.isOpen) this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  private step(now: number, dt: number) {
    const f = this.flight;
    if (f) {
      const t = clamp((now - f.t0) / f.ms, 0, 1);
      const [lon, lat] = f.path(ease(t));
      this.trail.push([lon, lat]);
      this.lon = lon;
      this.lat = clamp(lat, -75, 75);
      this.dirty = true;
      if (t >= 1) {
        this.flight = null;
        this.trail = [];
        f.done();
      }
      return;
    }
    if (this.dragging) return;
    if (Math.abs(this.vx) > 0.002 || Math.abs(this.vy) > 0.002) {
      // keeps turning a little after you let go
      this.lon -= this.vx * dt;
      this.lat = clamp(this.lat + this.vy * dt, -75, 75);
      const k = Math.pow(0.994, dt);
      this.vx *= k;
      this.vy *= k;
      this.dirty = true;
    } else if (this.idle && !still()) {
      this.lon += dt * 0.004;
      this.dirty = true;
    }
  }

  private draw() {
    const g = this.g;
    const { cx, cy, r } = this.frame();
    const R = r * this.zoom;
    g.clearRect(0, 0, this.w, this.h);
    // a soft shadow on the table and the brass stand
    g.save();
    const sh = g.createRadialGradient(cx, cy + r * 1.2, 0, cx, cy + r * 1.2, r * 0.95);
    sh.addColorStop(0, 'rgba(120, 84, 40, 0.28)');
    sh.addColorStop(1, 'rgba(120, 84, 40, 0)');
    g.fillStyle = sh;
    g.scale(1, 0.22);
    g.beginPath();
    g.arc(cx, (cy + r * 1.2) / 0.22, r * 0.95, 0, 6.3);
    g.fill();
    g.restore();
    if (this.zoom < 1.15) this.stand(cx, cy, r);
    // the sea
    g.save();
    g.beginPath();
    g.arc(cx, cy, Math.min(R, Math.hypot(this.w, this.h)), 0, 6.3);
    g.clip();
    const sea = g.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.05, cx, cy, R);
    sea.addColorStop(0, '#a5e6ea');
    sea.addColorStop(0.45, '#62c2d6');
    sea.addColorStop(1, '#2f86b6');
    g.fillStyle = sea;
    g.fillRect(cx - R, cy - R, R * 2, R * 2);
    if (this.geo && this.proj && this.land) {
      const proj = this.proj.translate([cx, cy]).scale(R).rotate([-this.lon, -this.lat]);
      const path = this.geo.geoPath(proj, g);
      g.beginPath();
      path(this.geo.geoGraticule10());
      g.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      g.lineWidth = 0.7;
      g.stroke();
      g.beginPath();
      path(this.land);
      g.fillStyle = '#d6ebae';
      g.fill();
      g.strokeStyle = '#7fb06c';
      g.lineWidth = 1;
      g.lineJoin = 'round';
      g.stroke();
      // the way you've travelled, pin to pin
      const been = this.pins.filter((p) => p.kind === 'been' && p.id > 0).sort((a, b) => this.when(a) - this.when(b));
      if (been.length > 1) {
        g.beginPath();
        path({ type: 'LineString', coordinates: been.map((p) => [p.lon, p.lat]) });
        g.setLineDash([2, 5]);
        g.lineCap = 'round';
        g.strokeStyle = 'rgba(232, 95, 106, 0.6)';
        g.lineWidth = 1.6;
        g.stroke();
        g.setLineDash([]);
      }
      if (this.trail.length > 1) {
        g.beginPath();
        path({ type: 'LineString', coordinates: this.trail });
        g.setLineDash([3, 6]);
        g.strokeStyle = 'rgba(255, 255, 255, 0.95)';
        g.lineWidth = 2.2;
        g.stroke();
        g.setLineDash([]);
      }
    }
    // light from the top left, shade at the rim
    const lit = g.createRadialGradient(cx - R * 0.42, cy - R * 0.48, 0, cx - R * 0.42, cy - R * 0.48, R * 1.1);
    lit.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
    lit.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
    g.fillStyle = lit;
    g.fillRect(cx - R, cy - R, R * 2, R * 2);
    const rim = g.createRadialGradient(cx, cy, R * 0.72, cx, cy, R);
    rim.addColorStop(0, 'rgba(24, 52, 96, 0)');
    rim.addColorStop(1, 'rgba(24, 52, 96, 0.34)');
    g.fillStyle = rim;
    g.fillRect(cx - R, cy - R, R * 2, R * 2);
    g.restore();
    if (this.flight) this.plane(cx, cy);
    this.placePins();
  }

  /** the brass ring and foot the globe sits in */
  private stand(cx: number, cy: number, r: number) {
    const g = this.g;
    const brass = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    brass.addColorStop(0, '#f8dc92');
    brass.addColorStop(0.5, '#d9a441');
    brass.addColorStop(1, '#a87522');
    g.strokeStyle = brass;
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(cx, cy, r + 9, -1.15, 2.2);
    g.stroke();
    g.fillStyle = brass;
    g.beginPath();
    g.moveTo(cx - 8, cy + r + 6);
    g.lineTo(cx + 8, cy + r + 6);
    g.lineTo(cx + 13, cy + r * 1.2);
    g.lineTo(cx - 13, cy + r * 1.2);
    g.fill();
    g.beginPath();
    g.ellipse(cx, cy + r * 1.2, r * 0.42, r * 0.07, 0, 0, 6.3);
    g.fill();
    g.fillStyle = 'rgba(255, 244, 200, 0.6)';
    g.beginPath();
    g.ellipse(cx, cy + r * 1.19, r * 0.34, r * 0.035, 0, 0, 6.3);
    g.fill();
  }

  /** the seaplane, always in the middle of the globe while it flies */
  private plane(cx: number, cy: number) {
    const g = this.g;
    const f = this.flight!;
    const t = clamp((performance.now() - f.t0) / f.ms, 0, 1);
    const a = this.proj!(f.path(Math.max(0, ease(t) - 0.02)));
    const b = this.proj!(f.path(Math.min(1, ease(t) + 0.02)));
    const ang = a && b ? Math.atan2(b[1] - a[1], b[0] - a[0]) : 0;
    const lift = Math.sin(t * Math.PI);
    g.save();
    g.translate(cx, cy);
    g.fillStyle = 'rgba(20, 50, 90, 0.22)';
    g.beginPath();
    g.ellipse(4 + lift * 6, 6 + lift * 12, 13, 5, ang, 0, 6.3);
    g.fill();
    g.rotate(ang);
    const s = 1 + lift * 0.35;
    g.scale(s, s);
    g.fillStyle = '#fffaf0';
    g.strokeStyle = '#c9503f';
    g.lineWidth = 1.4;
    g.lineJoin = 'round';
    g.beginPath();
    // body, wings and tail, pointing right
    g.moveTo(15, 0);
    g.quadraticCurveTo(12, -3.4, 4, -3.4);
    g.lineTo(1, -15);
    g.lineTo(-4, -15);
    g.lineTo(-3, -3.2);
    g.lineTo(-10, -2.6);
    g.lineTo(-12.5, -7);
    g.lineTo(-15, -7);
    g.lineTo(-14, 0);
    g.lineTo(-15, 7);
    g.lineTo(-12.5, 7);
    g.lineTo(-10, 2.6);
    g.lineTo(-3, 3.2);
    g.lineTo(-4, 15);
    g.lineTo(1, 15);
    g.lineTo(4, 3.4);
    g.quadraticCurveTo(12, 3.4, 15, 0);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#c9503f';
    g.beginPath();
    g.arc(12, 0, 2.2, 0, 6.3);
    g.fill();
    g.restore();
  }

  private when(p: Pin) {
    return p.day ? new Date(`${p.day}T12:00:00`).getTime() : (p.went ?? p.created);
  }

  // ---------- pins ----------

  private syncPins() {
    const ids = new Set(this.pins.map((p) => p.id));
    for (const [id, el] of this.pinEls) {
      if (!ids.has(id)) {
        el.remove();
        this.pinEls.delete(id);
      }
    }
    for (const p of this.pins) {
      let el = this.pinEls.get(p.id);
      if (!el) {
        el = document.createElement('button');
        el.type = 'button';
        el.innerHTML = '<i></i><span></span>';
        el.addEventListener('click', () => this.select(this.selected === p.id ? null : p.id));
        this.pinLayer.appendChild(el);
        this.pinEls.set(p.id, el);
      }
      el.className = `gpin k-${p.kind}${this.selected === p.id ? ' on' : ''}${el.classList.contains('drop') ? ' drop' : ''}${el.classList.contains('unborn') ? ' unborn' : ''}`;
      el.setAttribute('aria-label', `${p.name}, ${p.kind === 'been' ? 'been' : 'want to go'}`);
      el.querySelector('span')!.textContent = p.name;
    }
    if (this.selected != null && !ids.has(this.selected)) this.select(null);
    else if (this.selected != null) this.showCard();
    const been = this.pins.filter((p) => p.kind === 'been').length;
    const want = this.pins.length - been;
    this.count.textContent = this.pins.length
      ? [been ? `${been} ${been === 1 ? 'place' : 'places'} we've been` : '', want ? `${want} to go` : ''].filter(Boolean).join(' · ')
      : 'Where have you two been? Where to next?';
    this.dirty = true;
  }

  private placePins() {
    if (!this.proj || !this.geo) return;
    const centre: [number, number] = [this.lon, this.lat];
    for (const p of this.pins) {
      const el = this.pinEls.get(p.id);
      if (!el) continue;
      const far = this.geo.geoDistance([p.lon, p.lat], centre);
      const at = far < 1.45 ? this.proj([p.lon, p.lat]) : null;
      el.classList.toggle('away', !at);
      if (at) {
        el.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px)`;
        // pins near the edge of the world lean back and fade
        el.style.opacity = String(clamp((1.45 - far) / 0.35, 0.35, 1));
        el.style.zIndex = String(Math.round(at[1]));
      }
    }
  }

  private select(id: number | null) {
    this.selected = id;
    this.removing = false;
    for (const [pid, el] of this.pinEls) el.classList.toggle('on', pid === id);
    if (id == null) {
      this.card.classList.remove('show');
      this.root.classList.remove('reading');
      return;
    }
    this.input.blur();
    this.list.innerHTML = '';
    const p = this.pins.find((x) => x.id === id);
    if (p) this.turnTo(p.lon, p.lat);
    this.showCard();
  }

  private showCard() {
    const p = this.pins.find((x) => x.id === this.selected);
    const slot = me();
    if (!p || !slot) return this.select(null);
    const who = p.addedBy === slot ? 'you' : esc(this.people[p.addedBy] ?? 'your person');
    const where = country(p.cc);
    const been = p.kind === 'been';
    this.card.innerHTML = `
      <button class="globe-x" data-x aria-label="Close">✕</button>
      <p class="globe-card-name"><span aria-hidden="true">${flag(p.cc)}</span> ${esc(p.name)}</p>
      <p class="globe-card-sub">${where && where !== p.name ? `${esc(where)} · ` : ''}${been ? "We've been here ❤️" : `On the wish list ⭐ · pinned by ${who}`}</p>
      <label class="globe-when"><span>${been ? 'When we went' : 'When we plan to go'}</span>
        <input type="date" data-day value="${p.day ?? ''}" ${been ? `max="${new Date().toISOString().slice(0, 10)}"` : ''} /></label>
      <div class="globe-card-acts">
        ${been ? '<button class="globe-quiet" data-kind-to="want">Not yet after all</button>' : '<button class="globe-btn" data-kind-to="been">We went! ✈️</button>'}
        <button class="globe-quiet" data-remove>${this.removing ? 'Tap again to remove' : 'Remove pin'}</button>
      </div>`;
    this.card.querySelector('[data-x]')!.addEventListener('click', () => this.select(null));
    this.card.querySelector<HTMLInputElement>('[data-day]')!.addEventListener('change', (e) => {
      const v = (e.target as HTMLInputElement).value || null;
      this.act(() => api.travel.update(slot, p.id, { day: v }));
    });
    this.card.querySelector<HTMLElement>('[data-kind-to]')!.addEventListener('click', (e) => {
      const to = (e.currentTarget as HTMLElement).dataset.kindTo as PinKind;
      this.act(() => api.travel.update(slot, p.id, { kind: to })).then((ok) => {
        if (ok && to === 'been') {
          this.say(`${p.name} is stamped in your passport 🛂`);
          const el = this.pinEls.get(p.id);
          el?.classList.add('drop');
          setTimeout(() => el?.classList.remove('drop'), 700);
        }
      });
    });
    this.card.querySelector('[data-remove]')!.addEventListener('click', () => {
      if (!this.removing) {
        this.removing = true;
        return this.showCard();
      }
      this.act(() => api.travel.remove(slot, p.id));
    });
    this.card.classList.add('show');
    this.root.classList.add('reading');
  }

  private async act(fn: () => Promise<{ people: People; pins: Pin[] }>) {
    if (this.busy) return false;
    this.busy = true;
    try {
      const s = await fn();
      this.people = s.people;
      this.pins = s.pins;
      this.removing = false;
      this.syncPins();
      return true;
    } catch (e) {
      this.say(e instanceof ApiError ? e.message : "Couldn't save that just now.");
      return false;
    } finally {
      this.busy = false;
    }
  }

  // ---------- adding ----------

  private setKind(kind: PinKind) {
    this.kind = kind;
    this.root.querySelectorAll<HTMLButtonElement>('[data-kind]').forEach((b) => {
      const on = b.dataset.kind === kind;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', String(on));
    });
    this.input.placeholder = kind === 'been' ? "Somewhere we've been…" : 'Somewhere we want to go…';
  }

  private suggest() {
    const q = norm(this.input.value);
    if (!q || !this.places) {
      this.list.innerHTML = '';
      return;
    }
    const starts: Place[] = [];
    const has: Place[] = [];
    for (const p of this.places) {
      if (p.key.startsWith(q)) starts.push(p);
      else if (q.length > 2 && p.key.includes(q)) has.push(p);
      if (starts.length >= 5) break;
    }
    const found = [...starts, ...has].slice(0, 5);
    const typed = this.input.value.trim();
    this.list.innerHTML =
      found
        .map((p, i) => `<button type="button" role="option" data-i="${i}"><span aria-hidden="true">${flag(p.cc)}</span><b>${esc(p.name)}</b><small>${esc(country(p.cc))}</small></button>`)
        .join('') +
      (typed.length > 1 && !found.some((p) => p.key === q)
        ? `<button type="button" role="option" data-drop><span aria-hidden="true">📍</span><b>Drop “${esc(typed)}” myself</b><small>tap the globe</small></button>`
        : '');
    this.list.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) => b.addEventListener('click', () => this.add(found[Number(b.dataset.i)])));
    this.list.querySelector('[data-drop]')?.addEventListener('click', () => {
      this.dropping = typed;
      this.input.value = '';
      this.list.innerHTML = '';
      this.input.blur();
      this.say(`Tap the globe where ${typed} is 📍`, 6000);
    });
  }

  private async add(place: { name: string; cc: string | null; lat: number; lon: number }) {
    const slot = me();
    if (!slot || this.busy) return;
    if (this.pins.some((p) => p.name === place.name && p.cc === place.cc)) {
      const there = this.pins.find((p) => p.name === place.name && p.cc === place.cc)!;
      this.input.value = '';
      this.list.innerHTML = '';
      this.input.blur();
      return this.select(there.id);
    }
    this.input.value = '';
    this.list.innerHTML = '';
    this.input.blur();
    this.dropping = null;
    const kind = this.kind;
    const before = new Set(this.pins.map((p) => p.id));
    const last = this.pins[this.pins.length - 1];
    // send it and fly there at the same time; the pin lands when both are done
    const saved = this.act(() => api.travel.add(slot, { name: place.name, cc: place.cc, lat: place.lat, lon: place.lon, kind }));
    const born = () => this.pins.find((p) => !before.has(p.id));
    saved.then(() => born() && this.pinEls.get(born()!.id)?.classList.add('unborn'));
    await this.flyTo(place, last);
    if (!(await saved)) return;
    const pin = born();
    const el = pin && this.pinEls.get(pin.id);
    if (el) {
      el.classList.remove('unborn');
      el.classList.add('drop');
      setTimeout(() => el.classList.remove('drop'), 700);
    }
    this.say(kind === 'been' ? `${place.name} is on your map ❤️` : `${place.name} is on the wish list ⭐`);
  }

  // ---------- moving the globe ----------

  /** the seaplane flies from one place to another and the globe turns under it */
  private flyTo(to: { lon: number; lat: number }, from?: { lon: number; lat: number }) {
    this.idle = false;
    this.vx = this.vy = 0;
    if (!this.geo || still()) {
      this.lon = to.lon;
      this.lat = clamp(to.lat, -75, 75);
      this.dirty = true;
      return Promise.resolve();
    }
    const start: [number, number] = from ? [from.lon, from.lat] : [this.lon, this.lat];
    const end: [number, number] = [to.lon, to.lat];
    const dist = this.geo.geoDistance(start, end);
    if (!from || dist < 0.05) return this.turnTo(to.lon, to.lat);
    const path = this.geo.geoInterpolate(start, end);
    return new Promise<void>((done) => {
      // first swing round to where the plane takes off, then follow it
      this.turnTo(start[0], start[1], 450).then(() => {
        this.trail = [];
        this.flight = { path, t0: performance.now(), ms: clamp(dist * 1100, 900, 2600), done };
      });
    });
  }

  private turning = 0;
  private turnTo(lon: number, lat: number, ms = 700) {
    this.idle = false;
    this.vx = this.vy = 0;
    const id = ++this.turning;
    const from = { lon: this.lon, lat: this.lat };
    const target = clamp(lat, -75, 75);
    // the short way round
    let d = ((lon - from.lon + 540) % 360) - 180;
    if (still()) ms = 0;
    return new Promise<void>((done) => {
      const t0 = performance.now();
      const tick = (now: number) => {
        if (id !== this.turning || this.dragging) return done();
        const t = ms ? clamp((now - t0) / ms, 0, 1) : 1;
        this.lon = from.lon + d * ease(t);
        this.lat = from.lat + (target - from.lat) * ease(t);
        this.dirty = true;
        if (t < 1) requestAnimationFrame(tick);
        else done();
      };
      requestAnimationFrame(tick);
    });
  }

  private dragging = false;
  private wireDrag() {
    const pts = new Map<number, Pt>();
    let moved = 0;
    let pinch = 0;
    let lastT = 0;
    const el = this.canvas;
    el.addEventListener('pointerdown', (e) => {
      if (this.flight) return;
      el.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.dragging = true;
      this.idle = false;
      this.vx = this.vy = 0;
      moved = 0;
      lastT = performance.now();
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = Math.hypot(a.x - b.x, a.y - b.y) / this.zoom;
      }
    });
    el.addEventListener('pointermove', (e) => {
      const p = pts.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      p.x = e.clientX;
      p.y = e.clientY;
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        this.zoom = clamp(Math.hypot(a.x - b.x, a.y - b.y) / pinch, 1, 3.2);
        moved += 10;
      } else {
        const k = 57.3 / (this.frame().r * this.zoom);
        this.lon -= dx * k;
        this.lat = clamp(this.lat + dy * k, -75, 75);
        const now = performance.now();
        const dt = Math.max(1, now - lastT);
        lastT = now;
        this.vx = (dx * k) / dt;
        this.vy = (dy * k) / dt;
        moved += Math.abs(dx) + Math.abs(dy);
      }
      this.dirty = true;
    });
    const up = (e: PointerEvent) => {
      if (!pts.delete(e.pointerId)) return;
      if (pts.size) return;
      this.dragging = false;
      if (performance.now() - lastT > 90) this.vx = this.vy = 0;
      if (moved < 8) {
        this.vx = this.vy = 0;
        this.tap(e.clientX, e.clientY);
      }
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.zoom = clamp(this.zoom * (e.deltaY < 0 ? 1.1 : 0.9), 1, 3.2);
      this.idle = false;
      this.dirty = true;
    }, { passive: false });
  }

  private tap(x: number, y: number) {
    const r = this.root.getBoundingClientRect();
    const at = this.proj?.invert?.([x - r.left, y - r.top]);
    const f = this.frame();
    const onGlobe = Math.hypot(x - r.left - f.cx, y - r.top - f.cy) <= f.r * this.zoom;
    if (this.dropping && at && onGlobe) {
      const name = this.dropping;
      return this.add({ name, cc: null, lat: at[1], lon: at[0] });
    }
    if (this.selected != null) this.select(null);
    this.input.blur();
  }

  private say(msg: string, ms = 3200) {
    this.note.textContent = msg;
    this.note.classList.add('show');
    clearTimeout(this.noteTimer);
    this.noteTimer = window.setTimeout(() => this.note.classList.remove('show'), ms);
  }
}
