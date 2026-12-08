// Ties the storybook together: the town map, the café, moving between
// places, day and evening, and the little cards that pop up.

import { Panels } from '../ui/panels';
import { CAFE_ACTIVITIES, CAFE_FRONT, CAFE_INSIDE } from './cafe';
import { preload, Stage, type SceneDef } from './stage';
import { TOWN, Walkers } from './town';

const SCENES: Record<string, SceneDef> = { town: TOWN, 'cafe-front': CAFE_FRONT, 'cafe-inside': CAFE_INSIDE };
const PARENT: Record<string, string> = { 'cafe-front': 'town', 'cafe-inside': 'cafe-front' };
const BACK_LABEL: Record<string, string> = { 'cafe-front': 'Town', 'cafe-inside': 'Outside' };

const COMING_SOON: Record<string, string> = {
  cinema: 'The cinema is still being painted. Movie nights are coming soon 🎬',
  post: 'The post office is still being painted. Letters for each other are coming soon 📮',
  arcade: 'The arcade is still being painted. The games are coming soon 🕹️',
  lighthouse: 'The lighthouse is still being painted. Dreams and an escape game are coming soon ✨',
  ferry: 'The ferry will take you on a little welcome tour soon ⛴️',
};

const WISHES = [
  'Plink! The coin sinks and the water sparkles. Your wish is safe here ✨',
  'The fountain keeps its secrets. Wish made ✨',
  'A little splash, a little shimmer. Wish made ✨',
];

/** 0 in the day, 1 in the evening, fading at dawn and dusk */
function nightAt(h: number) {
  if (h < 6) return 1;
  if (h < 7.5) return 1 - (h - 6) / 1.5;
  if (h < 17) return 0;
  if (h < 18.5) return (h - 17) / 1.5;
  return 1;
}

function hourNow() {
  const q = new URLSearchParams(location.search).get('time');
  if (q !== null && !Number.isNaN(parseFloat(q))) return parseFloat(q);
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60;
}

function div(cls: string, parent: HTMLElement, html = '') {
  const d = document.createElement('div');
  d.className = cls;
  d.innerHTML = html;
  parent.appendChild(d);
  return d;
}

export class StoryApp {
  readonly stage: Stage;
  readonly walkers: Walkers;
  private panels: Panels;
  private ui: HTMLDivElement;
  private backBtn: HTMLButtonElement;
  private title: HTMLDivElement;
  private timeBtn: HTMLButtonElement;
  private toastEl: HTMLDivElement;
  private hint: HTMLDivElement;
  private loading: HTMLDivElement;
  private toastTimer = 0;
  scene = 'town';
  private busy = false;
  private nightOverride: number | null = null;

  constructor(root: HTMLElement) {
    this.stage = new Stage(root);
    this.walkers = new Walkers(this.stage);
    this.ui = div('ui story-ui', root);
    const top = div('topbar', this.ui);
    this.backBtn = document.createElement('button');
    this.backBtn.className = 'round-btn back';
    top.appendChild(this.backBtn);
    this.title = div('place', top);
    this.timeBtn = document.createElement('button');
    this.timeBtn.className = 'round-btn time';
    this.timeBtn.setAttribute('aria-label', 'Switch between day and evening');
    this.ui.appendChild(this.timeBtn);
    const zoom = div('zoom-btns', this.ui, '<button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button>');
    const [zin, zout] = zoom.querySelectorAll('button');
    zin.addEventListener('click', () => this.stage.zoomStep(1.4));
    zout.addEventListener('click', () => this.stage.zoomStep(1 / 1.4));
    this.toastEl = div('toast', this.ui);
    this.hint = div('hint', this.ui, '<b>Tap a place</b> to walk there · <b>drag</b> to look around');
    this.loading = div(
      'loading',
      this.ui,
      '<div class="loading-card"><div class="loading-title">Our Little World</div><div class="loading-dots"><i></i><i></i><i></i></div></div>',
    );
    this.panels = new Panels(root);

    this.backBtn.addEventListener('click', () => this.back());
    this.timeBtn.addEventListener('click', () => {
      const shown = this.night() > 0.5 ? 1 : 0;
      this.nightOverride = 1 - shown;
      this.applyTime(true);
    });
    this.stage.onSpot = (id) => this.spot(id);
    this.stage.onTapGround = (p) => {
      if (this.scene !== 'town' || this.busy) return;
      if (this.walkers.walkNear(p)) this.dismissHint();
    };
    this.stage.onFrame = (dt) => {
      if (this.scene === 'town') this.walkers.update(dt);
    };
  }

  async start() {
    const start = new URLSearchParams(location.search).get('at');
    const first = start && SCENES[start] ? start : 'town';
    await preload('/art/couple.webp');
    await this.show(first);
    this.applyTime(false);
    this.loading.classList.add('done');
    setTimeout(() => this.loading.remove(), 900);
    await this.stage.reveal({ zoom: 1.12 });
    if (first === 'town' && !localStorage.getItem('olw.hinted')) this.hint.classList.add('show');
    setInterval(() => this.applyTime(false), 60_000);
    // fetch the café pictures quietly in the background so going in is instant
    setTimeout(() => [CAFE_FRONT.day, CAFE_INSIDE.day].forEach(preload), 1500);
  }

  private night() {
    return this.nightOverride ?? nightAt(hourNow());
  }

  private applyTime(animate: boolean) {
    const target = this.night();
    this.timeBtn.textContent = target > 0.5 ? '🌙' : '☀️';
    if (!animate) return this.stage.setNight(target);
    const from = target > 0.5 ? 0 : 1;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / 1200);
      this.stage.setNight(from + (target - from) * t);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /** load a scene behind the veil and set up the buttons for it */
  private async show(id: string) {
    const def = SCENES[id];
    await this.stage.load(def);
    this.stage.setNight(this.night());
    this.scene = id;
    this.title.innerHTML = `<span class="place-icon">${def.icon}</span><span>${def.title}</span>`;
    const parent = PARENT[id];
    this.backBtn.classList.toggle('show', !!parent);
    this.backBtn.innerHTML = parent ? `<span>‹</span> ${BACK_LABEL[id]}` : '';
    this.timeBtn.classList.toggle('show', !!def.night);
    if (id === 'town') this.walkers.attach();
  }

  private async go(id: string, from: { at: { x: number; y: number } }) {
    this.busy = true;
    this.hint.classList.remove('show');
    await this.stage.diveInto(from.at);
    await this.show(id);
    await this.stage.reveal();
    this.busy = false;
  }

  private async back() {
    const parent = PARENT[this.scene];
    if (!parent || this.busy) return;
    this.busy = true;
    const leaving = this.scene;
    await this.stage.diveInto(SCENES[leaving].focus);
    await this.show(parent);
    if (parent === 'town') {
      // step back out of the café door and zoom out over the town
      const door = Walkers.door('cafe')!;
      this.walkers.attach({ x: door.x + 0.02, y: door.y + 0.04 });
      await this.stage.reveal({ at: door, zoom: 2.4, to: { x: door.x + 0.08, y: door.y + 0.08 } });
    } else {
      await this.stage.reveal({ zoom: 1.6 });
    }
    this.busy = false;
  }

  private dismissHint() {
    this.hint.classList.remove('show');
    localStorage.setItem('olw.hinted', '1');
  }

  private spot(id: string) {
    if (this.busy || this.panels.isOpen) return;
    if (this.scene === 'town') {
      this.dismissHint();
      this.walkers.walkTo(id, () => this.arrive(id));
      return;
    }
    if (this.scene === 'cafe-front' && id === 'enter') {
      this.go('cafe-inside', { at: { x: 0.532, y: 0.66 } });
      return;
    }
    if (this.scene === 'cafe-inside') {
      if (id === 'music') return this.toast('Cozy café music is coming soon 🎶');
      const a = CAFE_ACTIVITIES[id];
      if (a) {
        this.panels.open(`
          <div class="sheet-icon">${a.icon}</div>
          <h2>${a.title}</h2>
          <p class="muted">${a.text}</p>
          <p class="soon">This is the next thing being built ✨</p>
          <button class="btn primary" data-ok>Can't wait</button>
        `);
        document.querySelector('[data-ok]')?.addEventListener('click', () => this.panels.close());
      }
    }
  }

  /** the two of you reached a place on the map */
  private arrive(id: string) {
    if (id === 'cafe') {
      this.go('cafe-front', { at: { x: 0.25, y: 0.42 } });
    } else if (id === 'house') {
      this.panels.open(`
        <div class="sheet-icon">🏡</div>
        <h2>The beach house</h2>
        <p class="muted">The inside is still being painted. These are already here:</p>
        <div class="choice">
          <button class="btn" data-jar>🫙 Date jar</button>
          <button class="btn" data-tray>💌 Love tray</button>
        </div>
      `);
      document.querySelector('[data-jar]')?.addEventListener('click', () => this.panels.jar());
      document.querySelector('[data-tray]')?.addEventListener('click', () => this.panels.tray());
    } else if (id === 'fountain') {
      this.toast(WISHES[Math.floor(Math.random() * WISHES.length)]);
    } else if (COMING_SOON[id]) {
      this.toast(COMING_SOON[id]);
    }
  }

  toast(msg: string) {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('show'), 3400);
  }
}
