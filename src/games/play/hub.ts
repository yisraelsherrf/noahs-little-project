// The arcade: a menu of little games for two, and the page each one is
// played on. The games themselves live in the files next to this one.

import { api, type PlayState, type Slot } from '../../net/api';
import { cap, DOTS, SharedCard } from '../base';
import { BOARD_GAMES } from './boards';
import { claw, shelf } from './claw';
import type { Ctx, Game } from './core';
import { DUO_GAMES } from './duo';
import { golf } from './golf';
import { RELAY_GAMES } from './relay';
import './play.css';

const GAMES: Game[] = [...DUO_GAMES, ...RELAY_GAMES, ...BOARD_GAMES, golf, claw, shelf];
const BY_KIND = new Map(GAMES.map((g) => [g.kind, g]));
/** every game's name, for the arcade's bar */
export const PLAY_NAMES: Record<string, string> = Object.fromEntries(GAMES.map((g) => [g.kind, g.name]));
const CATS: { key: Game['cat']; label: string }[] = [
  { key: 'quick', label: '🎉 Quick' },
  { key: 'create', label: '✏️ Create' },
  { key: 'play', label: '🕹️ Play' },
];
/** the two games that were here first, and still have their own card */
const CLASSICS = [
  { kind: 'ttt', name: 'Noughts & crosses', icon: '⭕', blurb: 'Three in a row.' },
  { kind: 'c4', name: 'Four in a row', icon: '🔵', blurb: 'Drop the discs.' },
];

export class PlayCard extends SharedCard<PlayState> {
  protected icon = '🕹️';
  protected title = 'The arcade';
  protected pollMs = 5000;
  private kind: string | null = null;
  private cat: Game['cat'] = 'quick';
  /** opened from one machine, then asked to see every game */
  private allOpen = false;
  private ui: Record<string, unknown> = {};
  private uiFor = '';
  private v = 0;
  /** set by the app: open one of the two classic games */
  onClassic: (kind: string) => void = () => {};

  protected reset() {
    const s = this.section ?? '';
    this.kind = BY_KIND.has(s) ? s : null;
    this.cat = (CATS.find((c) => c.key === s)?.key ?? BY_KIND.get(s)?.cat ?? this.cat) as Game['cat'];
    this.pollMs = (this.kind && BY_KIND.get(this.kind)!.poll) || 5000;
    this.ui = {};
    this.uiFor = '';
    this.allOpen = false;
  }
  protected extraKey() {
    return [this.kind, this.cat, this.v, this.allOpen];
  }
  protected load(slot: Slot) {
    return api.play.get(slot, this.kind);
  }

  private go(kind: string | null) {
    this.kind = kind;
    this.pollMs = (kind && BY_KIND.get(kind)!.poll) || 5000;
    this.error = '';
    this.state = null;
    this.panels.el.scrollTop = 0;
    this.start();
  }

  protected html(s: PlayState) {
    const game = this.kind ? BY_KIND.get(this.kind) : null;
    if (!game) return this.menu(s);
    // the answer for another game may still be on its way
    if (s.kind !== game.kind || !s.game) return `${this.head(DOTS)}`;
    return `
      ${game.kind === 'shelf' ? '' : '<button class="g-link lv-back" data-menu>‹ All games</button>'}
      <i class="pl-th" data-g="${game.kind}" hidden></i>
      ${game.bare ? '' : `<div class="pl-mast"><span class="pl-mast-ico">${game.icon}</span><h2>${game.name}</h2></div>`}
      ${game.kind === 'escape' ? '' : this.errorHtml()}
      <div class="pl-game pl-${game.kind}">${game.html(this.ctx(s))}</div>
      ${this.footer()}`;
  }

  private menu(s: PlayState) {
    const { mine, them } = this.names();
    const their = cap(them);
    const turn = new Set(s.turns);
    const theirs = new Set((s.waiting ?? []).filter((k) => !turn.has(k)));
    const ended = new Map((s.ended ?? []).map((e) => [e.kind, e]));
    const all = [...GAMES.filter((g) => g.kind !== 'shelf'), ...CLASSICS.map((g) => ({ ...g, cat: 'play' as const, classic: true }))];
    type Item = (typeof all)[number] & { classic?: boolean };
    const open = (g: Item) => `data-${g.classic ? 'classic' : 'game'}="${g.kind}"`;
    /** one game as a full-width row, with a word on the right about where it's at */
    const row = (g: Item, note: string, cls = '') => `
      <li><button class="pl-tile ${cls}" ${open(g)}>
        <span class="pl-ico">${g.icon}</span><span class="pl-text"><b>${g.name}</b><small>${note}</small></span>
        ${cls === 'turn' ? '<span class="badge">your turn</span>' : '<span class="pl-go">›</span>'}</button></li>`;
    /** one game as a small square, for the lists below */
    const chip = (g: Item) => `<li><button class="pl-chip" ${open(g)}><span>${g.icon}</span><b>${g.name}</b></button></li>`;

    const result = (g: Item) => {
      const w = ended.get(g.kind)!.winner;
      const text = w === 'draw' ? "It's a draw! 🤝" : w === mine ? 'You won! 🎉' : `${their} won 🏆`;
      return `<li><button class="pl-tile ended ${w === mine ? 'won' : ''}" ${open(g)}>
        <span class="pl-ico">${g.icon}</span><span class="pl-text"><b>${text}</b><small>${g.name} is over. Tap to see how it ended.</small></span>
        <span class="badge">new</span></button></li>`;
    };
    // opened from one machine: just that machine's games, with a way to everything
    const only = CATS.find((c) => c.key === this.section && c.key === this.cat);
    if (only && !this.allOpen) {
      const list = all.filter((g) => g.cat === only.key);
      return `
        ${this.head('')}
        ${this.errorHtml()}
        <ul class="pl-list">${list.map((g) => row(g, turn.has(g.kind) ? 'Your move!' : theirs.has(g.kind) ? `Waiting for ${their}…` : g.blurb, turn.has(g.kind) ? 'turn' : '')).join('')}</ul>
        <button class="btn" data-all>🕹️ See all games</button>
        ${this.footer()}`;
    }
    const finished = all.filter((g) => ended.has(g.kind) && !turn.has(g.kind));
    const pending = [
      ...all.filter((g) => turn.has(g.kind)).map((g) => row(g, 'Your move!', 'turn')),
      ...all.filter((g) => theirs.has(g.kind) && !ended.has(g.kind)).map((g) => row(g, `Waiting for ${their}…`, 'theirs')),
    ];
    const busy = new Set([...turn, ...theirs, ...ended.keys()]);
    const recent = (s.recent ?? []).map((k) => all.find((g) => g.kind === k)).filter((g): g is Item => !!g && !busy.has(g.kind)).slice(0, 6);
    const section = (key: Game['cat'], label: string) => {
      const list = all.filter((g) => g.cat === key);
      return `<details class="pl-sec" data-id="cat-${key}" ${this.cat === key && this.section === key ? 'open' : ''}>
        <summary><span>${label}</span><small>${list.length}</small><i aria-hidden="true">›</i></summary>
        <ul class="pl-grid">${list.map(chip).join('')}</ul></details>`;
    };
    return `
      ${this.head('<p class="muted">Little games for two. Play together or whenever you each have a minute.</p>')}
      ${this.errorHtml()}
      ${finished.length ? `<p class="lv-label">🏁 Game over</p><ul class="pl-list">${finished.map(result).join('')}</ul>` : ''}
      <div class="pl-box">
        <p class="lv-label">⏳ Pending</p>
        ${pending.length ? `<ul class="pl-list">${pending.join('')}</ul>` : '<p class="tiny muted pl-empty">Nothing on the go right now. Start something below!</p>'}
      </div>
      ${recent.length ? `<p class="lv-label">🕘 Recently played</p><ul class="pl-grid">${recent.map(chip).join('')}</ul>` : ''}
      <p class="lv-label">🎮 All games</p>
      <div class="pl-secs">
        ${section('quick', '🎉 Quick questions')}
        ${section('create', '✏️ Draw, write & snap')}
        ${section('play', '🕹️ Board & arcade games')}
      </div>
      ${this.footer()}`;
  }

  private ctx(s: PlayState): Ctx {
    const { mine, theirs, them } = this.names();
    const g = s.game;
    const key = `${s.kind}:${g.id ?? ''}`;
    if (key !== this.uiFor) {
      this.uiFor = key;
      this.ui = {};
    }
    const kind = s.kind!;
    return {
      s, g, me: mine, them: theirs, err: this.error, their: cap(them), ui: this.ui, root: this.root!,
      send: (path, body = {}, then) => void this.act(() => api.play.post(mine, path, { kind, id: g.id, ...body }), then),
      quiet: (path, body = {}) => {
        api.play
          .post(mine, path, { kind, id: g.id, ...body })
          .then((st) => {
            // keep the newest picture for the next time we draw, without redrawing now
            if (this.live && this.kind === kind && !this.busy) this.state = st;
          })
          .catch(() => this.refresh());
      },
      next: () => void this.act(() => api.play.post(mine, 'next', { kind, after: g.id })),
      redraw: () => {
        this.v++;
        if (this.live) this.render(true);
      },
      flash: (msg) => this.flash(msg),
      on: (sel, fn) => this.root!.querySelectorAll<HTMLElement>(sel).forEach((el) => el.addEventListener('click', (e) => fn(el, e))),
      snap: (blob) => api.play.snap(mine, blob),
    };
  }

  protected wire(_root: HTMLElement) {
    this.wireCommon();
    this.on('[data-menu]', () => this.go(null));
    this.on('[data-all]', () => {
      this.allOpen = true;
      this.render(true);
    });
    this.on('[data-game]', (el) => this.go(el.dataset.game!));
    this.on('[data-classic]', (el) => this.onClassic(el.dataset.classic!));
    const s = this.state!;
    const game = this.kind ? BY_KIND.get(this.kind) : null;
    if (game && s.kind === game.kind && s.game) game.wire?.(this.ctx(s));
  }
}
