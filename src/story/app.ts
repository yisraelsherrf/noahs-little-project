// Ties the storybook together: the town map, the café, moving between
// places, day and evening, and the little cards that pop up.

import type { CafeCard } from '../games/base';
import { GuessGame } from '../games/guess';
import { LivesCard } from '../games/lives';
import { music } from '../games/music';
import { cafeNews } from '../games/news';
import { RevealGame } from '../games/reveal';
import { SongsCard } from '../games/songs';
import { StoryCard } from '../games/story';
import { Panels } from '../ui/panels';
import { CAFE_FRONT, CAFE_INSIDE } from './cafe';
import { preload, Stage, type SceneDef } from './stage';
import { Walkers } from './town';
import { TOWN_SIDES } from './town-sides';

const SCENES: Record<string, SceneDef> = { town: TOWN_SIDES[0], 'cafe-front': CAFE_FRONT, 'cafe-inside': CAFE_INSIDE };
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
  /** the café's activities, by the spot you tap */
  private cards: Record<string, CafeCard<{ people: object }>>;
  private musicBtn: HTMLButtonElement;
  private ui: HTMLDivElement;
  private backBtn: HTMLButtonElement;
  private title: HTMLDivElement;
  private timeBtn: HTMLButtonElement;
  private toastEl: HTMLDivElement;
  private hint: HTMLDivElement;
  private loading: HTMLDivElement;
  private toastTimer = 0;
  scene = 'town';
  /** which side of the town we look from: 0 front, 1 sea, 2 hill, 3 behind the café */
  side = 0;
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
    // keep sliding past the edge of the picture to walk around to the next side
    this.stage.onEdgeTurn = (dir) => this.turn(dir);
    addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') this.turn(-1);
      if (e.key === 'ArrowRight') this.turn(1);
    });
    this.toastEl = div('toast', this.ui);
    this.hint = div('hint', this.ui, '<b>Tap</b> a place to walk · <b>slide</b> to turn');
    this.loading = div(
      'loading',
      this.ui,
      '<div class="loading-card"><div class="loading-title">Our Little World</div><div class="loading-dots"><i></i><i></i><i></i></div></div>',
    );
    this.panels = new Panels(root);
    this.cards = {
      guess: new GuessGame(this.panels),
      reveal: new RevealGame(this.panels),
      lives: new LivesCard(this.panels),
      story: new StoryCard(this.panels),
      music: new SongsCard(this.panels),
    };
    // a little record button to stop the café music from anywhere
    this.musicBtn = document.createElement('button');
    this.musicBtn.className = 'round-btn music';
    this.musicBtn.setAttribute('aria-label', 'Stop the music');
    this.musicBtn.innerHTML = '<span>🎶</span>';
    this.musicBtn.addEventListener('click', () => music.stop());
    this.ui.appendChild(this.musicBtn);
    music.onChange(() => this.musicBtn.classList.toggle('show', music.playing));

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
    const q = new URLSearchParams(location.search);
    const start = q.get('at');
    const first = start && SCENES[start] ? start : 'town';
    const side = Number(q.get('side'));
    if (side >= 0 && side < TOWN_SIDES.length) this.side = Math.floor(side);
    await preload('/art/couple.webp');
    await this.show(first);
    this.applyTime(false);
    this.loading.classList.add('done');
    setTimeout(() => this.loading.remove(), 900);
    await this.stage.reveal({ zoom: 1.12 });
    if (first === 'town' && !localStorage.getItem('olw.hinted.slide')) this.hint.classList.add('show');
    // if the other one left something for you at the café, say so
    cafeNews().then((msg) => msg && setTimeout(() => this.toast(msg), 1200));
    setInterval(() => this.applyTime(false), 60_000);
    // fetch the café pictures quietly in the background so going in is instant
    setTimeout(() => [CAFE_FRONT.day, CAFE_INSIDE.day].forEach(preload), 1500);
    // and the other sides of the town, so turning is instant
    setTimeout(() => {
      const evening = this.night() > 0.5;
      for (const d of TOWN_SIDES) preload((evening && d.night) || d.day);
    }, 2500);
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
    const def = id === 'town' ? TOWN_SIDES[this.side] : SCENES[id];
    await this.stage.load(def);
    this.stage.setNight(this.night());
    this.scene = id;
    this.title.innerHTML = `<span class="place-icon">${def.icon}</span><span>${def.title}</span>`;
    const parent = PARENT[id];
    this.backBtn.classList.toggle('show', !!parent);
    this.backBtn.innerHTML = parent ? `<span>‹</span> ${BACK_LABEL[id]}` : '';
    this.timeBtn.classList.toggle('show', !!def.night);
    this.stage.turnable = id === 'town';
    if (id === 'town') this.walkers.attach(def.walk!);
  }

  /** walk around the town to the next side: 1 to the right, -1 to the left */
  private async turn(dir: 1 | -1) {
    if (this.scene !== 'town' || this.busy || this.panels.isOpen) return;
    this.busy = true;
    this.dismissHint();
    // stay near the same place: if you stood by the café, you still do after turning
    const place = this.walkers.nearestPlace();
    this.side = (this.side + dir + TOWN_SIDES.length) % TOWN_SIDES.length;
    const def = TOWN_SIDES[this.side];
    await this.stage.turn(def, dir, () => {
      const at = def.walk!.nodes[place] ?? def.walk!.nodes.fountain;
      this.walkers.attach(def.walk!, at);
      return at;
    });
    this.busy = false;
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
      const door = this.walkers.doorOf('cafe')!;
      this.walkers.attach(TOWN_SIDES[this.side].walk!, { x: door.x + 0.01, y: door.y + 0.02 });
      await this.stage.reveal({ at: door, zoom: 2.4, to: { x: door.x + 0.04, y: door.y + 0.06 } });
    } else {
      await this.stage.reveal({ zoom: 1.6 });
    }
    this.busy = false;
  }

  private dismissHint() {
    this.hint.classList.remove('show');
    localStorage.setItem('olw.hinted.slide', '1');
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
      this.cards[id]?.open();
    }
  }

  /** the two of you reached a place on the map */
  private arrive(id: string) {
    if (id === 'cafe') {
      const tag = TOWN_SIDES[this.side].spots.find((s) => s.id === 'cafe')!;
      this.go('cafe-front', { at: tag.hit ?? tag.at });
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
