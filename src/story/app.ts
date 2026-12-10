// Ties the storybook together: the town map, the café and the rooms inside
// the other places, moving between them, day and evening, and the little
// cards that pop up.

import { ArcadeCard } from '../games/arcade';
import { PLAY_NAMES, PlayCard } from '../games/play/hub';
import type { SharedCard } from '../games/base';
import { CinemaCard } from '../games/cinema';
import { DreamsCard } from '../games/dreams';
import { GuessGame } from '../games/guess';
import { BottleCard, KitchenCard, PupCard, WallCard } from '../games/home';
import { HouseCard } from '../games/house';
import { LivesCard } from '../games/lives';
import { music } from '../games/music';
import { cafeNews, NEWS_AT } from '../games/news';
import { DashCard, MOODS } from '../games/dash';
import { AdventCard } from '../games/advent';
import { YearCard } from '../games/year';
import { localDay } from '../shared/stories';
import type { Looks, Mood, Overview } from '../net/api';
import { NotifyCard } from '../games/notify';
import { PostCard } from '../games/post';
import { RevealGame } from '../games/reveal';
import { SongsCard } from '../games/songs';
import { StoryCard } from '../games/story';
import { NightsCard } from '../games/nights';
import { TravelCard } from '../games/travel';
import { WhoCard } from '../games/who';
import { api, me, partnerOf, setMe, type Dream, type People, type Slot } from '../net/api';
import { forget, pushStatus, registerWorker, standalone, type PushStatus } from '../net/push';
import { ChatBox } from '../ui/chat';
import { popTags } from '../ui/motion';
import { pinsSvg, svgUrl } from '../ui/faces';
import { escapeHtml, Panels } from '../ui/panels';
import { sound } from '../ui/sound';
import { CAFE_FRONT, CAFE_INSIDE } from './cafe';
import { Globe } from './globe';
import { todaysWeather, WEATHER_LINE } from './life';
import type { Weather } from './stage';
import { FRONTS } from './fronts';
import { HOUSE_ROOMS, ROOMS, SAYINGS } from './rooms';
import { Sky } from './sky';
import { preload, Stage, TALL, type SceneDef } from './stage';
import { Pup } from './pup';
import { Walkers } from './town';
import { TOWN_SIDES } from './town-sides';
import { beamSweep } from '../ui/beam';
import { CalendarCard } from '../games/calendar';

const SCENES: Record<string, SceneDef> = {
  town: TOWN_SIDES[0],
  'cafe-front': CAFE_FRONT,
  'cafe-inside': CAFE_INSIDE,
  ...Object.fromEntries([...Object.values(ROOMS), ...HOUSE_ROOMS, ...Object.values(FRONTS)].map((r) => [r.id, r])),
};
/** the room behind each front door, and the front each room belongs to */
const INSIDE: Record<string, string> = { 'cafe-front': 'cafe-inside', ...Object.fromEntries(Object.entries(FRONTS).map(([k, f]) => [f.id, ROOMS[k].id])) };
const FRONT_OF: Record<string, string> = {
  ...Object.fromEntries(Object.entries(FRONTS).map(([k, f]) => [ROOMS[k].id, f.id])),
  ...Object.fromEntries(HOUSE_ROOMS.map((r) => [r.id, 'house-front'])),
};
// the front of a place is only a glimpse on the way in: back always leads out to the town
const PARENT: Record<string, string> = {
  'cafe-front': 'town',
  'cafe-inside': 'town',
  ...Object.fromEntries(Object.values(FRONTS).map((f) => [f.id, 'town'])),
  ...Object.fromEntries(Object.keys(FRONT_OF).map((id) => [id, 'town'])),
};
/** the back button names the place it goes back to, like "‹ Café" */
const shortName = (t: string) => t.replace(/^The /, '').replace(/^./, (c) => c.toUpperCase());
const BACK_LABEL: Record<string, string> = Object.fromEntries(
  Object.entries(PARENT).map(([id, p]) => [id, p === 'town' ? 'Town' : shortName(SCENES[p].title)]),
);

const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const DOTS_ICON =
  '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="4" cy="10" r="1.9" fill="currentColor"/><circle cx="10" cy="10" r="1.9" fill="currentColor"/><circle cx="16" cy="10" r="1.9" fill="currentColor"/></svg>';

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

const WISHES = [
  'Plink! The coin sinks and the water sparkles. Your wish is safe here ✨',
  'The fountain keeps its secrets. Wish made ✨',
  'A little splash, a little shimmer. Wish made ✨',
];

/** 0 in the day, 1 in the evening, fading at dawn and dusk */
function nightAt(h: number) {
  // the days are short in winter and long in summer, like outside your window
  const d = new Date();
  const day = (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5;
  const light = 12 + 3.1 * Math.cos((2 * Math.PI * (day - 172)) / 365);
  const rise = 12.2 - light / 2;
  const set = 12.2 + light / 2;
  if (h < rise - 0.6) return 1;
  if (h < rise + 0.5) return 1 - (h - (rise - 0.6)) / 1.1;
  if (h < set - 0.5) return 0;
  if (h < set + 0.6) return (h - (set - 0.5)) / 1.1;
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
  /** the dog, when he's out with you */
  private pup: Pup;
  private pupName: string | null = null;
  private panels: Panels;
  /** the café's activities, by the spot you tap */
  private cards: Record<string, SharedCard<{ people: object }>>;
  /** the places around town, by their id on the map */
  private places: Record<string, SharedCard<{ people: object }>>;
  private musicBtn: HTMLButtonElement;
  private menuBtn: HTMLButtonElement;
  private menu: HTMLDivElement;
  private dash!: DashCard;
  private advent!: AdventCard;
  private scrim: HTMLDivElement;
  private notify: NotifyCard;
  private whoCard: WhoCard;
  private people: People = {};
  private dreams: Dream[] = [];
  /** what was waiting last time we looked, so only new things get a nudge */
  private seen: string[] | null = null;
  private push: PushStatus = 'on';
  /** the night sky through the lighthouse telescope */
  private sky: Sky;
  private roomTabs!: HTMLElement;
  /** the bar at the bottom of the arcade: every game, and what's waiting */
  private arcadeDock!: HTMLButtonElement;
  /** the globe on the seaplane dock */
  private globe: Globe;
  private ui: HTMLDivElement;
  private backBtn: HTMLButtonElement;
  private title: HTMLDivElement;
  private toastEl: HTMLButtonElement;
  private toastGo: (() => void) | null = null;
  private hint: HTMLDivElement;
  private loading: HTMLDivElement;
  private toastTimer = 0;
  scene = 'town';
  /** which side of the town we look from: 0 front, 1 sea, 2 hill, 3 behind the café */
  side = 0;
  private busy = false;
  /** what's falling from the sky today, and whether this phone wants to see it */
  private skyToday: Weather = 'clear';
  private get skyOn() {
    return localStorage.getItem('olw.sky') !== 'off';
  }
  private nightOverride: number | null = null;
  /** the place on the map we went into, so going back steps out of its door */
  private cameFrom = 'cafe';

  constructor(root: HTMLElement) {
    this.stage = new Stage(root);
    this.walkers = new Walkers(this.stage);
    this.pup = new Pup(this.stage, this.walkers);
    this.ui = div('ui story-ui', root);
    const top = div('topbar', this.ui);
    this.backBtn = document.createElement('button');
    this.backBtn.className = 'round-btn back';
    top.appendChild(this.backBtn);
    this.title = div('place', top);
    // keep sliding past the edge of the picture to walk around to the next side
    this.stage.onEdgeTurn = (dir) => this.turn(dir);
    addEventListener('keydown', (e) => {
      if (this.sky.isOpen || this.globe.isOpen) return;
      if (e.key === 'ArrowLeft') this.turn(-1);
      if (e.key === 'ArrowRight') this.turn(1);
    });
    // a little note that floats up from the bottom; tap it to go and see
    this.toastEl = document.createElement('button');
    this.toastEl.className = 'toast';
    this.toastEl.tabIndex = -1;
    this.toastEl.setAttribute('aria-live', 'polite');
    this.ui.appendChild(this.toastEl);
    this.toastEl.addEventListener('click', () => {
      const go = this.toastGo;
      this.hideToast();
      if (go) {
        sound.play('tap');
        go();
      }
    });
    this.hint = div('hint', this.ui, '<b>Tap</b> a place to walk · <b>swipe</b> to turn');
    // the loading screen: the town, softly blurred, and a glass card with the two of you
    let saved: Looks | null = null;
    try {
      saved = JSON.parse(localStorage.getItem('olw.looks') ?? 'null');
    } catch {
      /* first time on this phone */
    }
    const pair = saved && (saved.a || saved.b) ? svgUrl(pinsSvg(saved.a ?? null, saved.b ?? null)) : '/art/couple.webp';
    this.loading = div(
      'loading',
      this.ui,
      `<div class="loading-card"><img class="loading-us" src="${pair}" alt=""><div class="loading-title">Our Little World</div><div class="loading-dots"><i></i><i></i><i></i></div></div>`,
    );
    this.loading.style.setProperty('--town', `url(${nightAt(hourNow()) > 0.5 ? '/art/town-evening.webp' : '/art/town-day.webp'})`);
    this.panels = new Panels(root);
    this.cards = {
      guess: new GuessGame(this.panels),
      reveal: new RevealGame(this.panels),
      lives: new LivesCard(this.panels),
      story: new StoryCard(this.panels),
      music: new SongsCard(this.panels),
    };
    this.places = {
      house: new HouseCard(this.panels),
      post: new PostCard(this.panels),
      cinema: new CinemaCard(this.panels),
      lighthouse: new DreamsCard(this.panels),
      nights: new NightsCard(this.panels),
      arcade: new PlayCard(this.panels),
    };
    const classic = new ArcadeCard(this.panels);
    (this.places.arcade as PlayCard).onClassic = (kind) => classic.open(kind);
    const travel = new TravelCard(this.panels);
    travel.onGlobe = () => this.openGlobe();
    this.places.travel = travel;
    this.places.bottle = new BottleCard(this.panels);
    this.places.kitchen = new KitchenCard(this.panels);
    this.places.wall = new WallCard(this.panels);
    this.places.pup = new PupCard(this.panels);
    this.advent = new AdventCard(this.panels);
    this.dash = new DashCard(this.panels);
    this.dash.onGo = (to, how) => {
      // the December doors open from anywhere
      if (to.spot === 'fountain') return this.advent.open();
      this.panels.close();
      if (how === 'write') (this.places.nights as NightsCard).writeNext = true;
      this.jump(to);
    };
    const year = new YearCard(this.panels);
    this.dash.onYear = () => year.open();
    const cal = new CalendarCard(this.panels);
    this.dash.onCal = () => cal.open();
    // a notification about a plan opens the calendar
    if (new URLSearchParams(location.search).get('cal')) setTimeout(() => me() && cal.open(), 1500);
    this.dash.onLight = () => {
      this.panels.close();
      this.sendLight(this.scene === ROOMS.lighthouse.id);
    };
    this.dash.onPup = () => {
      this.panels.close();
      this.callPup();
    };
    this.dash.pupOut = () => this.pup.out;
    this.dash.onState = (o) => {
      this.setMood(o);
      if (o.looks) this.walkers.setLooks(o.looks);
    };
    // the rooms of the beach house
    this.arcadeDock = document.createElement('button');
    this.arcadeDock.className = 'arcade-dock';
    this.arcadeDock.innerHTML = '<span class="ad-ico">🕹️</span><span class="ad-t"><b>All games</b><small>Pick something to play</small></span><span class="ad-n"></span><span class="ad-go" aria-hidden="true">›</span>';
    this.arcadeDock.addEventListener('click', () => this.spot('arcade:menu'));
    this.ui.appendChild(this.arcadeDock);
    this.roomTabs = div('room-tabs', this.ui, HOUSE_ROOMS.map((r) => `<button data-room="${r.id}"><span>${r.icon}</span>${r.title.replace(/^The (.)/, (_, c: string) => c.toUpperCase())}</button>`).join(''));
    this.roomTabs.querySelectorAll<HTMLButtonElement>('button').forEach((b) =>
      b.addEventListener('click', () => {
        const from = HOUSE_ROOMS.findIndex((r) => r.id === this.scene);
        const to = HOUSE_ROOMS.findIndex((r) => r.id === b.dataset.room);
        if (from >= 0 && to >= 0 && from !== to) this.turnRoom(to > from ? 1 : -1, to);
      }),
    );
    // a little record button to stop the café music from anywhere
    this.musicBtn = document.createElement('button');
    this.musicBtn.className = 'round-btn music';
    this.musicBtn.setAttribute('aria-label', 'Stop the music');
    this.musicBtn.innerHTML = '<span>🎶</span>';
    this.musicBtn.addEventListener('click', () => music.stop());
    this.ui.appendChild(this.musicBtn);
    music.onChange(() => this.musicBtn.classList.toggle('show', music.playing));
    this.notify = new NotifyCard(this.panels);
    this.notify.onChange = () => this.checkBell();
    this.whoCard = new WhoCard(this.panels);
    this.whoCard.onPicked = () => {
      this.loadPeople();
      this.refreshTown();
    };
    this.panels.onClose = () => {
      this.checkBell();
      this.refreshTown();
      if (this.scene === ROOMS.arcade.id) this.fillDock();
    };
    // one menu for the little settings: evening, sounds, notifications, who's on this phone
    this.scrim = div('menu-scrim', this.ui);
    this.scrim.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      this.closeMenu();
    });
    this.menuBtn = document.createElement('button');
    this.menuBtn.className = 'round-btn menu show';
    this.menuBtn.setAttribute('aria-label', 'Menu');
    this.menuBtn.innerHTML = DOTS_ICON;
    this.ui.appendChild(this.menuBtn);
    this.menuBtn.addEventListener('click', () => this.openMenu());
    this.menu = div(
      'menu-pop',
      this.ui,
      `<button class="menu-row" data-m="time"><span class="mi" data-time-icon>🌙</span><span class="ml">Evening</span><span class="sw" data-sw="time"></span></button>
       <button class="menu-row" data-m="sky"><span class="mi" data-sky-icon>❄️</span><span class="ml" data-sky-name>Snow</span><span class="sw" data-sw="sky"></span></button>
       <button class="menu-row" data-m="sound"><span class="mi">🔊</span><span class="ml">Sounds</span><span class="sw" data-sw="sound"></span></button>
       <button class="menu-row" data-m="notify"><span class="mi">🔔</span><span class="ml">Notifications</span><span class="mv" data-notify-val></span></button>
       <button class="menu-row" data-m="home"><span class="mi">📲</span><span class="ml">Add to Home Screen</span><span class="mv dot"></span></button>
       <div class="menu-sep"></div>
       <button class="menu-row" data-m="who"><span class="mi">👋</span><span class="ml" data-who></span><span class="mv" data-who-act></span></button>`,
    );
    // the rows live at the bottom of the dashboard
    this.menu.remove();
    this.dash.settings = this.menu;
    this.menu.addEventListener('click', (e) => {
      const row = (e.target as HTMLElement).closest<HTMLElement>('[data-m]');
      if (row) this.menuPick(row.dataset.m!);
    });
    addEventListener('keydown', (e) => e.key === 'Escape' && this.closeMenu());
    this.sky = new Sky(root);
    this.globe = new Globe(root);
    // a place wish in the sky goes on the globe: the globe opens, already searching for it
    this.sky.onGlobe = async (text, done) => {
      this.sky.close();
      await this.globe.open({ x: innerWidth / 2, y: innerHeight / 2 });
      void this.globe.search(text, done);
    };

    this.backBtn.addEventListener('click', () => this.back());
    this.stage.onEdgeBack = () => !this.panels.isOpen && this.back();
    this.stage.onSpot = (id) => this.spot(id);
    this.stage.onTapGround = (p) => {
      if (this.scene !== 'town' || this.busy) return;
      if (this.walkers.walkNear(p)) this.dismissHint();
    };
    this.stage.onFrame = (dt) => {
      if (this.scene !== 'town') return;
      this.walkers.update(dt);
      this.pup.update(dt);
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
    this.skyToday = (q.get('sky') as Weather | null) ?? todaysWeather();
    this.stage.setWeather(this.skyOn ? this.skyToday : 'clear');
    this.greet();
    // a notification about a game opens straight on that game
    const game = q.get('game');
    if (game && first === ROOMS.arcade.id && me()) this.places.arcade.open(game);
    // …and one about something in a room opens that thing ("?open=nights" opens the dream log)
    const open = q.get('open');
    const tag = open && me() ? this.stage.def?.spots.find((s) => s.id.startsWith(`${open}:`)) : undefined;
    if (tag) this.spot(tag.id, true);
    // the chat tab, always one tap away
    new ChatBox();
    // notifications: the helper that shows them, and what to do when one is tapped or arrives
    registerWorker();
    navigator.serviceWorker?.addEventListener('message', (e) => {
      if (e.data?.type === 'open' && typeof e.data.url === 'string') location.href = e.data.url;
      if (e.data?.type === 'push' && e.data.tag === 'light') this.lights();
    });
    this.checkBell();
    this.loadPeople();
    this.refreshTown();
    setInterval(() => this.applyTime(false), 60_000);
    // now and then a shooting star over the town in the evening
    // on the nights of the big meteor showers there are many more of them
    const now = new Date();
    const md = (now.getMonth() + 1) * 100 + now.getDate();
    const SHOWERS: Record<number, string> = { 103: 'Quadrantids', 422: 'Lyrids', 812: 'Perseids', 813: 'Perseids', 1021: 'Orionids', 1213: 'Geminids', 1214: 'Geminids' };
    const shower = SHOWERS[md];
    let told = false;
    const shoot = () => {
      const up = this.scene === 'town' && this.night() > 0.5 && !document.hidden && !this.busy;
      if (up) this.stage.shootingStar();
      if (up && shower && !told && !this.panels.isOpen) {
        told = true;
        this.toast(`🌠 The ${shower} are out tonight. Make a wish on every one!`);
      }
      setTimeout(shoot, shower ? 5000 + Math.random() * 7000 : 26_000 + Math.random() * 34_000);
    };
    setTimeout(shoot, 9000);
    // keep the signs around town fresh while the app is open
    setInterval(() => !document.hidden && this.refreshTown(), 90_000);
    document.addEventListener('visibilitychange', () => !document.hidden && this.refreshTown());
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

  // ---------- little hellos ----------

  /** when the app opens: a light from the other one first, then anything left around town */
  private async greet() {
    const shone = await this.lights(1200);
    const news = await cafeNews();
    const sky = WEATHER_LINE[todaysWeather()];
    if (news?.msg) setTimeout(() => this.toast(news.msg, { go: news.go && (() => this.jump(news.go!)), chime: true }), shone ? 5600 : 1200);
    else if (sky && !shone) setTimeout(() => this.toast(sky), 1400);
    this.showNews(news?.waiting ?? []);
    this.seen = news?.waiting ?? [];
  }

  /** if the other one sent you a light, the lighthouse shines for you */
  private async lights(delay = 0) {
    const slot = me();
    if (!slot) return false;
    try {
      const l = await api.lights.get(slot);
      if (!l.unseen) return false;
      const them = l.people[partnerOf(slot)] ?? 'Your person';
      setTimeout(() => {
        const code = l.blinks > 1 ? ` · ${l.blinks} blinks` : l.unseen > 2 ? ` (${l.unseen} lights!)` : '';
        this.toast(`💛 ${them} is thinking of you${code} · light no. ${l.sentByYou}`, { chime: true });
        this.shine(l.blinks > 1 ? l.blinks : 3);
        // the beam swings over the whole screen, from the lighthouse if it's in view
        beamSweep(this.lighthouseOnScreen(), Math.min(3, Math.max(2, l.blinks)));
      }, delay);
      api.lights.seen(slot).catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  /** where the lighthouse (or its lamp) is on screen right now, or the top of the screen */
  private lighthouseOnScreen() {
    const tag =
      this.scene === 'town'
        ? TOWN_SIDES[this.side].spots.find((s) => s.id === 'lighthouse')
        : this.scene === ROOMS.lighthouse.id
          ? ROOMS.lighthouse.spots.find((s) => s.id === 'lighthouse:lamp')
          : undefined;
    const p = tag && this.stage.toScreen(tag.hit ?? tag.at);
    return p && p.x > 0 && p.x < innerWidth && p.y > 0 && p.y < innerHeight ? p : { x: innerWidth * 0.75, y: innerHeight * 0.12 };
  }

  /** light up the lighthouse: the one in town, or the big lamp if you're inside it */
  private shine(times = 3) {
    if (this.scene === 'town') {
      const tag = TOWN_SIDES[this.side].spots.find((s) => s.id === 'lighthouse');
      if (tag) this.stage.flash(tag.hit ?? tag.at, 0.34, { times, beam: true });
    } else if (this.scene === ROOMS.lighthouse.id) {
      const lamp = ROOMS.lighthouse.spots.find((s) => s.id === 'lighthouse:lamp')!;
      this.stage.flash(lamp.hit ?? lamp.at, 0.5, { times: times === 3 ? 1 : times, beam: true });
    }
  }

  /** tapping the big lamp sends the other one a light */
  private blinks = 0;
  private blinkTimer = 0;
  /** tapping the big lamp: every quick tap is one more blink (up to five), a little code of your own */
  private sendLight(atLamp = true) {
    const slot = me();
    if (!slot) return this.notify.open();
    if (!atLamp) {
      sound.play('chime');
      return this.shipLight(slot, 1);
    }
    if (this.blinks >= 5) return;
    const lamp = ROOMS.lighthouse.spots.find((s) => s.id === 'lighthouse:lamp')!;
    this.stage.flash(lamp.hit ?? lamp.at, 0.5, { beam: true });
    this.blinks++;
    clearTimeout(this.blinkTimer);
    this.blinkTimer = window.setTimeout(() => {
      const n = this.blinks;
      this.blinks = 0;
      this.shipLight(slot, n);
    }, 950);
  }

  private async shipLight(slot: Slot, n: number) {
    try {
      const [l, p] = await Promise.all([api.lights.send(slot, n), api.push.get(slot)]);
      const them = l.people[partnerOf(slot)] ?? 'your person';
      const what = n > 1 ? `${n} blinks are` : 'A light is';
      const no = ` · light no. ${l.sentByMe}`;
      if (!l.fresh) this.toast('💛 Your light is still on its way');
      else this.toast(p.theirs ? `💛 ${what} on ${n > 1 ? 'their' : 'its'} way to ${them}${no}` : `💛 Sent${no}. ${them} will see ${n > 1 ? `the ${n} blinks` : 'it'} when they open the app`);
    } catch {
      this.toast("The lamp flickered. Couldn't send it just now.");
    }
  }

  /** a little dot on the menu while this phone could still get notifications */
  private async checkBell() {
    this.push = me() ? await pushStatus() : 'on';
    this.menuBtn.classList.toggle('dot', this.push === 'ask' || this.push === 'needs-home-screen');
    this.fillMenu();
  }

  /** the two names, for "Playing as …" in the menu */
  private async loadPeople() {
    try {
      const w = await api.world();
      this.people = w.people;
      if (w.looks) this.walkers.setLooks(w.looks);
      this.pupName = w.pup ?? null;
      this.pup.setName(this.pupName);
    } catch {
      /* keep what we had */
    }
    this.fillMenu();
  }

  // ---------- the menu ----------

  private fillMenu() {
    const row = (m: string) => this.menu.querySelector<HTMLElement>(`[data-m="${m}"]`)!;
    const evening = this.night() > 0.5;
    this.menu.querySelector('[data-time-icon]')!.textContent = evening ? '🌙' : '☀️';
    this.menu.querySelector('[data-sw="time"]')!.classList.toggle('on', evening);
    this.menu.querySelector('[data-sw="sound"]')!.classList.toggle('on', sound.on);
    row('time').hidden = !this.stage.def?.night;
    const SKY: Partial<Record<Weather, [string, string]>> = { snow: ['❄️', 'Snow'], rain: ['🌧️', 'Rain'], petals: ['🌸', 'Petals'], leaves: ['🍂', 'Leaves'], fireflies: ['✨', 'Fireflies'] };
    const sky = SKY[this.skyToday];
    row('sky').hidden = !sky;
    if (sky) {
      this.menu.querySelector('[data-sky-icon]')!.textContent = sky[0];
      this.menu.querySelector('[data-sky-name]')!.textContent = sky[1];
      this.menu.querySelector('[data-sw="sky"]')!.classList.toggle('on', this.skyOn);
    }
    const home = this.push === 'needs-home-screen' || (isIos() && !standalone());
    row('home').hidden = !home;
    row('notify').hidden = this.push === 'needs-home-screen' || this.push === 'unsupported';
    const val: Partial<Record<PushStatus, string>> = { on: 'On', ask: 'Turn on', denied: 'Off' };
    const nv = this.menu.querySelector<HTMLElement>('[data-notify-val]')!;
    nv.textContent = val[this.push] ?? '';
    nv.classList.toggle('dot', this.push === 'ask');
    const slot = me();
    const name = slot ? this.people[slot] : null;
    this.menu.querySelector('[data-who]')!.innerHTML = name ? `Playing as <b>${escapeHtml(name)}</b>` : "Who's here?";
    this.menu.querySelector('[data-who-act]')!.textContent = name ? 'Switch' : '';
  }

  /** the top-right button: your dashboard, with the settings at the bottom */
  private openMenu() {
    if (this.busy || this.sky.isOpen || this.globe.isOpen) return;
    this.fillMenu();
    this.dash.open();
  }

  private closeMenu() {
    if (this.panels.isOpen) this.panels.close();
  }

  private menuPick(m: string) {
    if (m === 'time') {
      this.nightOverride = this.night() > 0.5 ? 0 : 1;
      this.applyTime(true);
      this.fillMenu();
      sound.play('tap');
      return;
    }
    if (m === 'sky') {
      localStorage.setItem('olw.sky', this.skyOn ? 'off' : 'on');
      this.stage.setWeather(this.skyOn ? this.skyToday : 'clear');
      this.fillMenu();
      sound.play('tap');
      return;
    }
    if (m === 'sound') {
      sound.on = !sound.on;
      this.fillMenu();
      sound.play('tap');
      return;
    }
    if (m === 'notify') this.notify.open();
    else if (m === 'home') this.homeScreenHelp();
    else if (m === 'who') {
      const was = me();
      if (was) forget(was);
      setMe(null);
      this.whoCard.open();
      this.checkBell();
      this.refreshTown();
    }
  }

  /** how your person is feeling: it shows in the windows of the beach house */
  private theirMood: Mood | null = null;
  private setMood(o: Overview) {
    this.theirMood = o.mood.them?.m ?? null;
    if (o.pup !== this.pupName) {
      this.pupName = o.pup;
      this.pup.setName(o.pup);
    }
    this.moodGlow();
  }

  /** the windows of the beach house glow in the colour of your person's mood */
  private moodTold = '';
  private moodGlow() {
    const layer = this.stage.actors;
    layer.querySelectorAll('.mood-glow').forEach((g) => g.remove());
    const m = this.theirMood;
    if (!m || this.scene !== 'house-front') return;
    const COLOR: Record<Mood, string> = { sunny: '255, 214, 90', cozy: '255, 150, 80', busy: '110, 215, 255', tired: '185, 160, 255', blue: '100, 150, 255', missing: '255, 120, 175' };
    for (const [x, y, w] of [[0.295, 0.285, 0.2], [0.3, 0.4, 0.3], [0.62, 0.415, 0.36], [0.31, 0.57, 0.26]]) {
      const g = document.createElement('div');
      g.className = 'mood-glow';
      g.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;--c:${COLOR[m]}`;
      layer.appendChild(g);
    }
    if (this.moodTold !== m) {
      this.moodTold = m;
      const slot = me();
      const them = (slot && this.people[partnerOf(slot)]) || 'Your person';
      setTimeout(() => this.scene === 'house-front' && this.toast(`${MOODS[m][0]} ${them} is feeling ${MOODS[m][1].toLowerCase()} today`), 900);
    }
  }

  /** whistle for the dog (or send him home again) */
  private callPup() {
    const name = this.pupName ?? 'The dog';
    if (this.pup.out) {
      this.pup.sendHome();
      this.toast(`🐾 ${name} trots off home to the beach house`);
      return;
    }
    sound.play('chime');
    this.pup.call(this.scene, this.stage.def!.aspect);
    const here = HOUSE_ROOMS.some((r) => r.id === this.scene);
    this.toast(here ? `🐶 ${name} is right here. He'll come along when you go out` : `🐶 ${name} is coming! He'll follow you around now`);
  }

  /** how to put the app on the Home Screen, so it opens full screen like an app */
  private homeScreenHelp() {
    this.panels.open(`
      <div class="sheet-icon">📲</div>
      <h2>Make it an app</h2>
      <p class="muted">Our Little World opens full screen from your Home Screen, with its own icon, and can send you notifications.</p>
      <ol class="nt-steps">
        <li>In Safari, tap <span class="nt-nowrap"><b>Share</b><span class="nt-share" aria-hidden="true"></span></span> (on newer iPhones it's under the <b>•••</b> button).</li>
        <li>Scroll down and choose <b>Add to Home Screen</b>.</li>
        <li>Tap <b>Add</b>, then open it from your Home Screen.</li>
      </ol>
      <button class="btn primary" data-ok>Got it</button>`);
    this.panels.el.querySelector('[data-ok]')?.addEventListener('click', () => this.panels.close());
  }

  /** walk straight to where something is waiting and open it */
  private async jump(to: { scene: string; spot: string; place: string }) {
    if (this.busy || this.panels.isOpen || this.sky.isOpen || this.globe.isOpen) return;
    if (to.spot === 'fountain') return this.advent.open();
    if (this.scene !== to.scene) {
      const tag = this.scene === 'town' ? TOWN_SIDES[this.side].spots.find((s) => s.id === to.place) : undefined;
      const at = (tag && (tag.hit ?? tag.at)) ?? this.stage.def!.focus;
      this.cameFrom = to.place;
      await this.go(to.scene, { at });
    }
    this.spot(to.spot, true);
  }

  /** little signs on the places where something is waiting for you */
  private showNews(waiting: string[]) {
    const SIGN: Record<string, string> = { guess: '🎲', reveal: '🕯️', story: '🥐', tray: '💌', bottle: '🍾', letter: '✉️', arcade: '🕹️', advent: '🎄' };
    const marks: Record<string, string> = {};
    for (const w of waiting) {
      const at = NEWS_AT[w];
      if (!at) continue;
      marks[at.place] ??= SIGN[w];
      marks[at.spot] ??= SIGN[w];
    }
    this.stage.setMarks(marks);
    // and a little number on the app's icon on the Home Screen
    const nav = navigator as Navigator & { setAppBadge?: (n?: number) => Promise<void>; clearAppBadge?: () => Promise<void> };
    (waiting.length ? nav.setAppBadge?.(waiting.length) : nav.clearAppBadge?.())?.catch(() => {});
  }

  /** check what's new around town: the signs on the places and the dream stars */
  private async refreshTown() {
    const slot = me();
    if (!slot) {
      this.stage.setMarks({});
      this.stage.setDreamStars([]);
      return;
    }
    const [news, dreams] = await Promise.allSettled([cafeNews(true), api.dreams.get(slot)]);
    // (this also tells the town you're here, for "while you were away")
    api.overview.get(slot, localDay()).then((o) => this.setMood(o), () => {});
    if (news.status === 'fulfilled') {
      const n = news.value;
      const waiting = n?.waiting ?? [];
      this.showNews(waiting);
      // something new turned up while the app was open: a little nudge, once
      const fresh = this.seen && waiting.some((w) => !this.seen!.includes(w));
      if (fresh && n && !this.panels.isOpen && !this.busy) this.toast(n.msg, { go: n.go && (() => this.jump(n.go!)), chime: true });
      if (this.seen) this.seen = waiting;
    }
    if (dreams.status === 'fulfilled') {
      this.dreams = dreams.value.dreams;
      this.stage.setDreamStars(this.dreams.map((d) => ({ id: d.id, x: d.x, y: d.y, done: !!d.done })));
    }
  }

  /** a dream star over the town: what you wished for, and the way to the lighthouse */
  private dreamStar(id: number) {
    const d = this.dreams.find((x) => x.id === id);
    if (!d) return;
    sound.play('sparkle');
    this.toast(`${d.done ? '🌟 Came true:' : '✨'} ${d.text}`, { go: () => this.jump({ scene: ROOMS.lighthouse.id, spot: 'lighthouse:list', place: 'lighthouse' }) });
  }

  private applyTime(animate: boolean) {
    const target = this.night();
    // the glass turns to soft evening glass when it's evening
    document.documentElement.classList.toggle('evening', target > 0.5);
    this.fillMenu();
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
    this.setScene(id, def);
    if (id === 'town') this.walkers.attach(def.walk!);
    this.pup.enter(id, this.stage.def!.aspect);
    this.moodGlow();
  }

  /** the name on the sign, the way back, and which buttons this place has */
  private setScene(id: string, def: SceneDef) {
    this.scene = id;
    this.title.innerHTML = `<span class="place-icon">${def.icon}</span><span>${def.title}</span>`;
    const parent = PARENT[id];
    this.backBtn.classList.toggle('show', !!parent);
    this.backBtn.innerHTML = parent ? '<span>‹</span>' : '';
    this.backBtn.setAttribute('aria-label', parent ? `Back to ${BACK_LABEL[id]}` : 'Back');
    this.fillMenu();
    const home = HOUSE_ROOMS.some((r) => r.id === id);
    this.stage.turnable = id === 'town' || home;
    // on the Home Screen there's no Safari back swipe, so the app has its own
    this.stage.edgeBack = !!parent && !home && standalone();
    this.roomTabs.classList.toggle('show', home);
    this.arcadeDock.classList.toggle('show', id === ROOMS.arcade.id);
    // the tags on the picture pop up one after another
    popTags();
    if (id === ROOMS.arcade.id) this.fillDock();
    this.roomTabs.querySelectorAll<HTMLElement>('button').forEach((b) => b.classList.toggle('on', b.dataset.room === id));
  }

  /** what the arcade's bar says: who won, what's waiting, or just an invitation */
  private async fillDock() {
    const slot = me();
    if (!slot) return;
    try {
      const s = await api.play.get(slot, null);
      const them = s.people[partnerOf(slot)] ?? 'Your person';
      const name = (k: string) => PLAY_NAMES[k] ?? 'A game';
      const n = s.turns.length + (s.ended ?? []).length;
      const e = (s.ended ?? [])[0];
      const line = e
        ? e.winner === 'draw' ? `${name(e.kind)} ended in a draw` : e.winner === slot ? `You won ${name(e.kind)}! 🎉` : `${escapeHtml(them)} won ${name(e.kind)} 🏆`
        : s.turns.length > 1 ? `${s.turns.length} games are waiting for you`
          : s.turns.length ? `${name(s.turns[0])} is waiting for you` : 'Pick something to play';
      this.arcadeDock.querySelector('small')!.innerHTML = line;
      const badge = this.arcadeDock.querySelector<HTMLElement>('.ad-n')!;
      badge.textContent = n ? String(n) : '';
      this.arcadeDock.classList.toggle('news', n > 0);
    } catch {
      /* keep what it says */
    }
  }

  /** walk through to the next room of the beach house */
  private async turnRoom(dir: 1 | -1, to?: number) {
    const from = HOUSE_ROOMS.findIndex((r) => r.id === this.scene);
    // the rooms go round and round: past the last one you are back at the first
    const next = to ?? (from + dir + HOUSE_ROOMS.length) % HOUSE_ROOMS.length;
    if (this.busy || this.panels.isOpen) return;
    this.busy = true;
    const def = HOUSE_ROOMS[next];
    sound.play('turn');
    await this.stage.turn(def, dir, () => def.focus);
    this.setScene(def.id, def);
    this.busy = false;
  }

  /** walk around the town to the next side: 1 to the right, -1 to the left */
  private async turn(dir: 1 | -1) {
    if (HOUSE_ROOMS.some((r) => r.id === this.scene)) return this.turnRoom(dir);
    if (this.scene !== 'town' || this.busy || this.panels.isOpen) return;
    this.busy = true;
    this.dismissHint();
    // stay near the same place: if you stood by the café, you still do after turning
    const place = this.walkers.nearestPlace();
    this.side = (this.side + dir + TOWN_SIDES.length) % TOWN_SIDES.length;
    const def = TOWN_SIDES[this.side];
    sound.play('turn');
    await this.stage.turn(def, dir, () => {
      const at = def.walk!.nodes[place] ?? def.walk!.nodes.fountain;
      this.walkers.attach(def.walk!, at);
      this.pup.enter('town', this.stage.def!.aspect);
      return at;
    });
    this.busy = false;
  }

  private async go(id: string, from: { at: { x: number; y: number } }) {
    this.busy = true;
    this.hint.classList.remove('show');
    this.hideToast();
    if (!INSIDE[id]) sound.play('door');
    await this.stage.diveInto(from.at);
    await this.show(id);
    // a front door: glide past the front of the place and straight on inside, without stopping
    const inside = INSIDE[id];
    if (inside) {
      const ready = preload(SCENES[inside].day).catch(() => {});
      const door = SCENES[id].spots[0];
      await this.stage.glideThrough(door.hit ?? door.at);
      await ready;
      sound.play('door');
      await this.show(inside);
    }
    await this.stage.reveal();
    this.busy = false;
  }

  private async back() {
    const parent = PARENT[this.scene];
    if (!parent || this.busy) return;
    this.busy = true;
    sound.play('close');
    const leaving = this.scene;
    await this.stage.diveInto(SCENES[leaving].focus);
    await this.show(parent);
    if (parent === 'town') {
      // step back out of the door we came in by and zoom out over the town
      const door = this.walkers.doorOf(this.cameFrom) ?? this.walkers.doorOf('cafe')!;
      this.walkers.attach(TOWN_SIDES[this.side].walk!, { x: door.x + 0.01, y: door.y + 0.02 * TALL.share });
      this.pup.enter('town', this.stage.def!.aspect);
      await this.stage.reveal({ at: door, zoom: 2.4, to: { x: door.x + 0.04, y: door.y + 0.06 * TALL.share } });
    } else {
      await this.stage.reveal({ zoom: 1.6 });
    }
    this.busy = false;
  }

  private dismissHint() {
    this.hint.classList.remove('show');
    localStorage.setItem('olw.hinted.slide', '1');
  }

  private spot(id: string, quiet = false) {
    if (this.busy || this.panels.isOpen || this.sky.isOpen || this.globe.isOpen) return;
    if (id.startsWith('dream:')) return this.dreamStar(Number(id.slice(6)));
    // the dog, out with you: give him a pet
    if (id === 'pup:with') return this.places.pup.open('with', { icon: '🐶', title: this.pupName ?? 'The dog' });
    if (this.scene === 'town') {
      if (!quiet) sound.play('tap');
      this.dismissHint();
      // fetch the room's picture while the two of you walk over
      const room = id === 'cafe' ? CAFE_FRONT : FRONTS[id];
      if (room) preload(room.day);
      // and the inside, so it's ready the moment you glide through the door
      const within = id === 'cafe' ? CAFE_INSIDE : ROOMS[id];
      if (within) preload(within.day).catch(() => {});
      this.walkers.walkTo(id, () => this.arrive(id));
      return;
    }
    if (id === 'enter' && INSIDE[this.scene]) {
      const door = SCENES[this.scene].spots[0];
      this.go(INSIDE[this.scene], { at: door.hit ?? door.at });
      return;
    }
    if (this.scene === 'cafe-inside') {
      this.cards[id]?.open();
      return;
    }
    // inside a place: "post:write" opens the post office on its writing page
    const [card, section] = id.split(':');
    if (card === 'say') {
      sound.play('tap');
      this.toast(pick(SAYINGS[section] ?? ['✨']));
    }
    else if (card === 'arcade' && me()) {
      // each machine opens its own game; the tag on the floor opens them all
      sound.play('tap');
      const play = this.places.arcade as PlayCard;
      if (section === 'ttt' || section === 'c4') play.onClassic(section);
      else if (section === 'quick') play.open('quick', { icon: '🎶', title: 'Party games' });
      else if (section === 'create') play.open('create', { icon: '✏️', title: 'Draw & snap' });
      else play.open(section === 'menu' ? undefined : section);
    } else if (id === 'lighthouse:lamp') this.sendLight();
    else if (id === 'lighthouse:sky' && me()) {
      // put your eye to the telescope
      const tag = this.stage.def!.spots.find((s) => s.id === id)!;
      this.sky.open(this.stage.toScreen(tag.hit ?? tag.at));
    } else if (id === 'travel:globe' && me()) this.openGlobe();
    else {
      const tag = this.stage.def?.spots.find((s) => s.id === id);
      this.places[card]?.open(section, tag?.label ? { icon: tag.icon ?? '✨', title: tag.label } : undefined);
    }
  }

  /** spin the globe on the dock */
  private openGlobe() {
    const tag = this.stage.def?.spots.find((s) => s.id === 'travel:globe');
    this.globe.open(tag ? this.stage.toScreen(tag.hit ?? tag.at) : { x: innerWidth / 2, y: innerHeight / 2 });
  }

  /** the two of you reached a place on the map */
  private arrive(id: string) {
    // something else came up on the way (a card, the sky, another place): stay put
    if (this.scene !== 'town' || this.busy || this.panels.isOpen || this.sky.isOpen || this.globe.isOpen) return;
    const tag = TOWN_SIDES[this.side].spots.find((s) => s.id === id);
    const at = (tag && (tag.hit ?? tag.at)) ?? this.walkers.doorOf(id) ?? TOWN_SIDES[this.side].focus;
    if (id === 'cafe') {
      this.cameFrom = id;
      this.go('cafe-front', { at });
    } else if (ROOMS[id]) {
      this.cameFrom = id;
      this.go(FRONTS[id].id, { at });
    } else if (id === 'fountain') {
      sound.play('sparkle');
      // in December the fountain has its doors out
      if (new Date().getMonth() === 11 && me()) this.advent.open();
      else this.toast(pick(WISHES));
    }
  }

  /** a little note at the bottom; with go, tapping it walks you there */
  toast(msg: string, opts: { go?: () => void; chime?: boolean } = {}) {
    this.toastGo = opts.go ?? null;
    this.toastEl.innerHTML = `<span>${escapeHtml(msg)}</span>${opts.go ? '<span class="toast-go" aria-hidden="true">›</span>' : ''}`;
    this.toastEl.classList.toggle('tappable', !!opts.go);
    this.toastEl.tabIndex = opts.go ? 0 : -1;
    this.toastEl.classList.toggle('lift', this.roomTabs.classList.contains('show') || this.hint.classList.contains('show'));
    this.toastEl.classList.add('show');
    if (opts.chime) sound.play('chime');
    clearTimeout(this.toastTimer);
    // long enough to read; a little longer when there's somewhere to go
    const ms = Math.min(5200, 1600 + msg.length * 38) + (opts.go ? 1200 : 0);
    this.toastTimer = window.setTimeout(() => this.hideToast(), ms);
  }

  private hideToast() {
    clearTimeout(this.toastTimer);
    this.toastEl.classList.remove('show');
    this.toastGo = null;
  }
}
