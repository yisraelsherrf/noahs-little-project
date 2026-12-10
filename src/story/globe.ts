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
  /** how big: 0 shows first, 3 only when you are right over it */
  tier?: number;
}
interface Pt {
  x: number;
  y: number;
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const MAX_ZOOM = 26;
/** the zoom at which each size of city appears */
const CITY_ZOOM = [1.7, 3, 6, 11];
const TINTS = ['#d6ebae', '#e6e7a6', '#c7e6b9', '#eadcae', '#cfe3a0', '#dcefc0'];
interface Land { name: string; at: [number, number]; size: number; }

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
  { kind: 'want', icon: '⭐', label: 'Someday' },
  { kind: 'plan', icon: '✈️', label: 'Booked' },
  { kind: 'been', icon: '❤️', label: 'Been there' },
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
  /** whole countries, found by their name in English, in the phone's language, or a nickname (USA, UK, Holland…) */
  private nations: (Place & { keys: string[] })[] = [];
  // where we're looking: the point of the earth facing us, and how close
  private lon = 15;
  private lat = 25;
  private zoom = 1;
  private placesLoad: Promise<void> | null = null;
  /** the countries: coloured in groups, with the lines between them */
  private shapes: { f: GeoPermissibleObjects; at: [number, number]; rad: number; tint: number }[] = [];
  /** the finer coastline, land by land (only once you are zoomed right in) */
  private coast: { f: GeoPermissibleObjects; at: [number, number]; rad: number }[] = [];
  private lands: Land[] = [];
  private fine: 'no' | 'loading' | 'yes' = 'no';
  /** the city dots on screen right now, for tapping */
  private dots: { x: number; y: number; p: Place }[] = [];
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
      <div class="globe-zoom"><button type="button" data-zoom="1" aria-label="Zoom in">+</button><button type="button" data-zoom="-1" aria-label="Zoom out">−</button></div>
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
    this.root.querySelectorAll<HTMLButtonElement>('[data-zoom]').forEach((b) =>
      b.addEventListener('click', () => {
        const from = this.zoom;
        const to = clamp(from * (b.dataset.zoom === '1' ? 1.9 : 1 / 1.9), 1, MAX_ZOOM);
        const t0 = performance.now();
        this.idle = false;
        const go = (now: number) => {
          const t = Math.min(1, (now - t0) / 260);
          this.zoom = from + (to - from) * (1 - Math.pow(1 - t, 3));
          this.dirty = true;
          if (t < 1) requestAnimationFrame(go);
        };
        requestAnimationFrame(go);
      }),
    );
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
    // closed again while the map was loading: don't keep checking in the background
    if (!this.isOpen) return;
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
      const [geo, topo, world, lands] = await Promise.all([import('d3-geo'), import('topojson-client'), import('world-atlas/land-110m.json'), import('world-atlas/countries-110m.json')]);
      const w = (world as unknown as { default: unknown }).default as Parameters<typeof topo.feature>[0];
      this.land = topo.feature(w, w.objects.land) as GeoPermissibleObjects;
      this.geo = geo;
      this.countries(geo, topo, (lands as unknown as { default: unknown }).default);
      this.proj = geo.geoOrthographic().clipAngle(90).precision(0.3);
      this.dirty = true;
    } catch {
      this.say("Couldn't unroll the map. Check your connection.");
    }
  }

  /** colour the countries in (no two neighbours alike), and remember where to write their names */
  private countries(geo: Geo, topo: typeof import('topojson-client'), data: unknown, coast?: GeoPermissibleObjects) {
    const w = data as Parameters<typeof topo.feature>[0];
    const geoms = (w.objects.countries as unknown as { geometries: never[] }).geometries;
    const all = (topo.feature(w, w.objects.countries) as unknown as { features: { properties: { name: string }; geometry: { type: string; coordinates: unknown } }[] }).features;
    const next = topo.neighbors(geoms);
    const tint: number[] = [];
    // how far a shape reaches from its middle, so far-away ones can be skipped
    const reach = (at: [number, number], rings: [number, number][][]) => {
      let far = 0;
      for (const ring of rings) for (let i = 0; i < ring.length; i += 3) far = Math.max(far, geo.geoDistance(at, ring[i]));
      return far + 0.01;
    };
    const rings = (gm: { type: string; coordinates: unknown }) => (gm.type === 'Polygon' ? [(gm.coordinates as [number, number][][])[0]] : (gm.coordinates as [number, number][][][]).map((p) => p[0]));
    const lands: Land[] = [];
    this.shapes = [];
    all.forEach((f, i) => {
      const used = new Set(next[i].map((j) => tint[j]));
      let t = i % TINTS.length;
      for (let k = 0; k < TINTS.length && used.has(t); k++) t = (t + 1) % TINTS.length;
      tint[i] = t;
      if (!f.geometry) return;
      const at = geo.geoCentroid(f as unknown as GeoPermissibleObjects);
      if (!Number.isFinite(at[0])) return;
      this.shapes.push({ f: f as unknown as GeoPermissibleObjects, at, rad: reach(at, rings(f.geometry)), tint: t });
      lands.push({ name: f.properties.name, at, size: Math.sqrt(geo.geoArea(f as unknown as GeoPermissibleObjects)) });
    });
    this.lands = lands.sort((a, b) => b.size - a.size);
    if (coast) {
      // the coastline, cut into its separate lands
      const gm = (coast as unknown as { features?: { geometry: { type: string; coordinates: [number, number][][][] } }[]; geometry?: { coordinates: [number, number][][][] } });
      const polys = gm.features ? gm.features.flatMap((f) => f.geometry.coordinates) : (gm.geometry?.coordinates ?? []);
      this.coast = polys.map((c) => {
        const f = { type: 'Polygon', coordinates: c } as unknown as GeoPermissibleObjects;
        const at = geo.geoCentroid(f);
        return { f, at, rad: reach(at, [c[0]]) };
      });
    }
    this.dirty = true;
  }

  /** zoomed right in: swap to the finer map */
  private async sharpen() {
    if (this.fine !== 'no' || !this.geo) return;
    this.fine = 'loading';
    try {
      const [topo, lands, coast] = await Promise.all([import('topojson-client'), import('world-atlas/countries-50m.json'), import('world-atlas/land-50m.json')]);
      const c = (coast as unknown as { default: unknown }).default as Parameters<typeof topo.feature>[0];
      this.countries(this.geo, topo, (lands as unknown as { default: unknown }).default, topo.feature(c, c.objects.land) as GeoPermissibleObjects);
      this.fine = 'yes';
    } catch {
      this.fine = 'no';
    }
  }

  private loadPlaces() {
    return (this.placesLoad ??= (async () => {
      try {
        const [{ CITIES }, { COUNTRIES }] = await Promise.all([import('../shared/cities'), import('../shared/countries')]);
        this.places = CITIES.split('\n').map((l) => {
          const [name, cc, lat, lon, tier] = l.split('|');
          return { name, cc, lat: Number(lat), lon: Number(lon), key: norm(name), tier: Number(tier ?? 2) };
        });
        this.nations = COUNTRIES.split('\n').map((l) => {
          const [en, cc, lat, lon, also] = l.split('|');
          const name = country(cc) || en;
          const keys = [...new Set([name, en, ...(also ? also.split(',') : [])].map(norm))];
          return { name, cc, lat: Number(lat), lon: Number(lon), key: norm(name), keys };
        });
      } catch {
        this.places = [];
      }
      this.dirty = true;
    })());
  }

  private async refresh(first = false) {
    const slot = me();
    if (!slot) return;
    try {
      const s = await api.travel.get(slot);
      if (!this.isOpen || this.busy) return;
      this.people = s.people;
      const fresh = first ? [] : s.pins.filter((p) => !this.pins.some((o) => o.id === p.id));
      this.pins = s.pins;
      this.syncPins();
      // the other one just pinned something: fly over and look
      const theirs = fresh.filter((p) => p.addedBy !== slot).pop();
      if (theirs && !this.flight && this.selected == null && document.activeElement !== this.input) {
        this.say(`${this.them()} pinned ${theirs.name} ${theirs.kind === 'been' ? '❤️' : theirs.kind === 'plan' ? '✈️' : '⭐'}`);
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
      // close in, only what is on screen is drawn
      if (this.zoom > 2.2) proj.clipExtent([[-40, -40], [this.w + 40, this.h + 40]]);
      else proj.clipExtent(null);
      proj.precision(this.zoom > 6 ? 0.6 : 0.3);
      if (this.zoom > 3.4) void this.sharpen();
      g.lineJoin = 'round';
      const centre: [number, number] = [this.lon, this.lat];
      const view = Math.min(1.58, Math.hypot(this.w, this.h) / 2 / R + 0.03);
      const near = <T extends { at: [number, number]; rad: number }>(list: T[]) => (view > 1.5 ? list : list.filter((x) => this.geo!.geoDistance(x.at, centre) < view + x.rad));
      if (this.shapes.length && this.zoom >= 1.25) {
        const seen = near(this.shapes);
        for (let t = 0; t < TINTS.length; t++) {
          g.beginPath();
          for (const sh of seen) if (sh.tint === t) path(sh.f);
          g.fillStyle = TINTS[t];
          g.fill();
        }
        g.beginPath();
        for (const sh of seen) path(sh.f);
        g.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        g.lineWidth = this.zoom > 5 ? 1.6 : 1;
        g.stroke();
      } else {
        g.beginPath();
        path(this.land);
        g.fillStyle = '#d6ebae';
        g.fill();
      }
      g.beginPath();
      if (this.coast.length) for (const c of near(this.coast)) path(c.f);
      else path(this.land);
      g.strokeStyle = '#7fb06c';
      g.lineWidth = 1;
      g.stroke();
      if (this.zoom >= 1.5 && !this.places) void this.loadPlaces();
      this.root.classList.toggle('zoomed', this.zoom > 1.3);
      this.labels(proj, R);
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

  /** country names, then cities: more of them the closer you look */
  private labels(proj: GeoProjection, R: number) {
    const g = this.g;
    this.dots = [];
    if (!this.geo || this.zoom < 1.5) return;
    const centre: [number, number] = [this.lon, this.lat];
    const taken: [number, number, number, number][] = [];
    const room = (x: number, y: number, w: number, h: number) => {
      for (const t of taken) if (x < t[0] + t[2] && x + w > t[0] && y < t[1] + t[3] && y + h > t[1]) return false;
      taken.push([x, y, w, h]);
      return true;
    };
    const onScreen = (x: number, y: number) => x > 8 && x < this.w - 8 && y > 70 && y < this.h - 150;
    // the cities first, so the biggest always get their name
    const show = CITY_ZOOM.filter((z) => this.zoom >= z).length;
    const reach = Math.min(1.35, Math.hypot(this.w, this.h) / 2 / R + 0.05);
    let n = 0;
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    if (show && this.places) {
      for (const p of this.places) {
        if ((p.tier ?? 2) >= show) continue;
        if (Math.abs(p.lat - this.lat) > reach * 57.3 + 2) continue;
        if (this.geo.geoDistance([p.lon, p.lat], centre) > reach) continue;
        const at = proj([p.lon, p.lat]);
        if (!at || !onScreen(at[0], at[1])) continue;
        const big = (p.tier ?? 2) === 0;
        g.font = `${big ? 700 : 600} ${big ? 12.5 : 11.5}px Fredoka, system-ui, sans-serif`;
        const w = g.measureText(p.name).width;
        if (!room(at[0] - 5, at[1] - 8, w + 16, 16)) continue;
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(at[0], at[1], big ? 4 : 3.2, 0, 6.3);
        g.fill();
        g.fillStyle = big ? '#e85f6a' : '#4b5a8c';
        g.beginPath();
        g.arc(at[0], at[1], big ? 2.6 : 2, 0, 6.3);
        g.fill();
        g.textAlign = 'left';
        g.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        g.lineWidth = 3;
        g.strokeText(p.name, at[0] + 7, at[1] + 0.5);
        g.fillStyle = '#3a3350';
        g.fillText(p.name, at[0] + 7, at[1] + 0.5);
        this.dots.push({ x: at[0], y: at[1], p });
        if (++n > 90) break;
      }
    }
    g.textAlign = 'center';
    for (const l of this.lands) {
      const px = l.size * R;
      if (px < 46) break;
      if (this.geo.geoDistance(l.at, centre) > 1.15) continue;
      const at = proj(l.at);
      if (!at || !onScreen(at[0], at[1])) continue;
      const size = clamp(px / 9, 10, 17);
      const name = l.name.toUpperCase();
      g.font = `700 ${size}px Fredoka, system-ui, sans-serif`;
      const w = g.measureText(name).width * 1.12;
      if (!room(at[0] - w / 2, at[1] - size * 0.7, w, size * 1.4)) continue;
      g.fillStyle = 'rgba(74, 96, 52, 0.62)';
      g.fillText(name, at[0], at[1]);
    }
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
      el.setAttribute('aria-label', `${p.name}, ${p.kind === 'been' ? 'been' : p.kind === 'plan' ? 'booked' : 'want to go'}`);
      el.querySelector('span')!.textContent = p.name;
    }
    if (this.selected != null && !ids.has(this.selected)) this.select(null);
    else if (this.selected != null) this.showCard();
    const been = this.pins.filter((p) => p.kind === 'been').length;
    const booked = this.pins.filter((p) => p.kind === 'plan').length;
    const want = this.pins.length - been - booked;
    this.count.textContent = this.pins.length
      ? [been ? `${been} ${been === 1 ? 'place' : 'places'} we've been` : '', booked ? `${booked} booked` : '', want ? `${want} someday` : ''].filter(Boolean).join(' · ')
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
    const plan = p.kind === 'plan';
    const status = been ? "We've been here ❤️" : plan ? `Booked ✈️ · pinned by ${who}` : `Someday ⭐ · pinned by ${who}`;
    const acts = been
      ? '<button class="globe-quiet" data-kind-to="want">Not yet after all</button>'
      : plan
        ? '<button class="globe-btn" data-kind-to="been">We went! ❤️</button><button class="globe-quiet" data-kind-to="want">Not booked yet</button>'
        : '<button class="globe-btn" data-kind-to="plan">It\'s booked ✈️</button><button class="globe-quiet" data-kind-to="been">We went!</button>';
    this.card.innerHTML = `
      <button class="globe-x" data-x aria-label="Close">✕</button>
      <p class="globe-card-name"><span aria-hidden="true">${flag(p.cc)}</span> ${esc(p.name)}</p>
      <p class="globe-card-sub">${where && where !== p.name ? `${esc(where)} · ` : ''}${status}</p>
      <label class="globe-when"><span>${been ? 'When we went' : plan ? 'When we fly' : 'When we hope to go'}</span>
        <input type="date" data-day value="${p.day ?? ''}" ${been ? `max="${new Date().toISOString().slice(0, 10)}"` : ''} /></label>
      ${plan ? `<label class="globe-when"><span>No date yet? Roughly</span><input type="text" data-rough maxlength="40" placeholder="Next summer" value="${esc(p.rough ?? '')}" /></label>` : ''}
      <div class="globe-card-acts">
        ${acts}
        <button class="globe-quiet" data-remove>${this.removing ? 'Tap again to remove' : 'Remove'}</button>
      </div>`;
    this.card.querySelector('[data-x]')!.addEventListener('click', () => this.select(null));
    this.card.querySelector<HTMLInputElement>('[data-day]')!.addEventListener('change', (e) => {
      const v = (e.target as HTMLInputElement).value || null;
      this.act(() => api.travel.update(slot, p.id, { day: v }));
    });
    const rough = this.card.querySelector<HTMLInputElement>('[data-rough]');
    const saveRough = () => {
      const v = rough!.value.trim() || null;
      if (v !== (p.rough ?? null)) this.act(() => api.travel.update(slot, p.id, { rough: v }));
    };
    rough?.addEventListener('change', saveRough);
    rough?.addEventListener('keydown', (e) => e.key === 'Enter' && rough.blur());
    this.card.querySelectorAll<HTMLElement>('[data-kind-to]').forEach((b) =>
      b.addEventListener('click', (e) => {
        const to = (e.currentTarget as HTMLElement).dataset.kindTo as PinKind;
        this.act(() => api.travel.update(slot, p.id, { kind: to })).then((ok) => {
          if (!ok) return;
          if (to === 'been') this.say(`${p.name} is stamped in your passport 🛂`);
          if (to === 'plan') this.say(`${p.name} is booked! ✈️ Add the date when you know it`);
          if (to === 'been' || to === 'plan') {
            const el = this.pinEls.get(p.id);
            el?.classList.add('drop');
            setTimeout(() => el?.classList.remove('drop'), 700);
          }
        });
      }),
    );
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
    this.input.placeholder = kind === 'been' ? "Somewhere we've been…" : kind === 'plan' ? 'A trip we’ve booked…' : 'Somewhere we want to go…';
  }

  private suggest() {
    const q = norm(this.input.value);
    if (!q || !this.places) {
      this.list.innerHTML = '';
      return;
    }
    // a country whose name (or nickname) starts with what's typed comes first
    const lands = this.nations
      .filter((n) => n.keys.some((k) => k.startsWith(q)))
      .sort((a, b) => Number(b.keys.includes(q)) - Number(a.keys.includes(q)))
      .slice(0, 2);
    const starts: Place[] = [...lands];
    const has: Place[] = [];
    for (const p of this.places) {
      if (p.key.startsWith(q)) starts.push(p);
      else if (q.length > 2 && p.key.includes(q)) has.push(p);
      if (starts.length >= 5 + lands.length) break;
    }
    const found = [...starts, ...has].slice(0, 6);
    const typed = this.input.value.trim();
    this.list.innerHTML =
      found
        .map((p, i) => `<button type="button" role="option" data-i="${i}"><span aria-hidden="true">${flag(p.cc)}</span><b>${esc(p.name)}</b><small>${lands.includes(p as never) ? 'The whole country' : esc(country(p.cc))}</small></button>`)
        .join('') +
      (typed.length > 1 && !found.some((p) => p.key === q || lands.some((n) => n === p && n.keys.includes(q)))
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

  /** open with a search already typed in (a place wish from the sky); `then` runs once a pin is added */
  private afterAdd: (() => void) | null = null;
  async search(text: string, then?: () => void) {
    this.afterAdd = then ?? null;
    this.setKind('want');
    await this.loadPlaces();
    this.input.value = text;
    this.suggest();
    if (!this.list.innerHTML) this.say(`Search for ${text}, or tap the globe to drop a pin 📍`, 5000);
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
    this.afterAdd?.();
    this.afterAdd = null;
    const pin = born();
    const el = pin && this.pinEls.get(pin.id);
    if (el) {
      el.classList.remove('unborn');
      el.classList.add('drop');
      setTimeout(() => el.classList.remove('drop'), 700);
    }
    this.say(kind === 'been' ? `${place.name} is on your map ❤️` : kind === 'plan' ? `${place.name} is booked ✈️ Tap the pin to add when` : `${place.name} is on the wish list ⭐`);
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
        this.zoom = clamp(Math.hypot(a.x - b.x, a.y - b.y) / pinch, 1, MAX_ZOOM);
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
      this.zoom = clamp(this.zoom * (e.deltaY < 0 ? 1.1 : 0.9), 1, MAX_ZOOM);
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
    // a tap on a city offers to pin it
    let best: Place | null = null, gap = 26;
    for (const d of this.dots) {
      const far = Math.hypot(d.x - (x - r.left), d.y - (y - r.top));
      if (far < gap) (gap = far), (best = d.p);
    }
    if (best) {
      this.input.value = best.name;
      this.suggest();
    }
  }

  private say(msg: string, ms = 3200) {
    this.note.textContent = msg;
    this.note.classList.add('show');
    clearTimeout(this.noteTimer);
    this.noteTimer = window.setTimeout(() => this.note.classList.remove('show'), ms);
  }
}
