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
  }
  protected extraKey() {
    return [this.kind, this.cat, this.v];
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
    const turn = new Set(s.turns);
    const tile = (g: { kind: string; name: string; icon: string; blurb: string }, classic = false) => `
      <li><button class="pl-tile ${turn.has(g.kind) ? 'turn' : ''}" data-${classic ? 'classic' : 'game'}="${g.kind}">
        <span class="pl-ico">${g.icon}</span><span class="pl-text"><b>${g.name}</b><small>${g.blurb}</small></span>
        ${turn.has(g.kind) ? '<span class="badge">your turn</span>' : '<span class="pl-go">›</span>'}</button></li>`;
    const { mine, them } = this.names();
    const ended = new Map((s.ended ?? []).map((e) => [e.kind, e]));
    const result = (g: Game) => {
      const w = ended.get(g.kind)!.winner;
      const text = w === 'draw' ? "It's a draw! 🤝" : w === mine ? 'You won! 🎉' : `${cap(them)} won 🏆`;
      return `<li><button class="pl-tile ended ${w === mine ? 'won' : ''}" data-game="${g.kind}">
        <span class="pl-ico">${g.icon}</span><span class="pl-text"><b>${text}</b><small>${g.name} is over. Tap to see how it ended.</small></span>
        <span class="badge">new</span></button></li>`;
    };
    const finished = GAMES.filter((g) => ended.has(g.kind) && !turn.has(g.kind));
    const waiting = GAMES.filter((g) => turn.has(g.kind));
    const list = GAMES.filter((g) => g.cat === this.cat && g.kind !== 'shelf' && !turn.has(g.kind) && !ended.has(g.kind));
    return `
      ${this.head('<p class="muted">Little games for two. Play together or whenever you each have a minute.</p>')}
      ${this.errorHtml()}
      ${finished.length ? `<p class="lv-label">🏁 Game over</p><ul class="pl-list">${finished.map(result).join('')}</ul>` : ''}
      ${waiting.length ? `<p class="lv-label">Waiting for you</p><ul class="pl-list">${waiting.map((g) => tile(g)).join('')}</ul>` : ''}
      <div class="tabs nav">${CATS.map((c) => `<button class="tab ${this.cat === c.key ? 'on' : ''}" data-cat="${c.key}">${c.label}${GAMES.some((g) => g.cat === c.key && turn.has(g.kind)) && this.cat !== c.key ? ' <span class="badge">!</span>' : ''}</button>`).join('')}</div>
      <ul class="pl-list">${list.map((g) => tile(g)).join('')}${this.cat === 'play' ? CLASSICS.map((g) => tile(g, true)).join('') : ''}</ul>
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
    this.on('[data-game]', (el) => this.go(el.dataset.game!));
    this.on('[data-classic]', (el) => this.onClassic(el.dataset.classic!));
    this.on('[data-cat]', (el) => {
      this.cat = el.dataset.cat as Game['cat'];
      this.render(true);
    });
    const s = this.state!;
    const game = this.kind ? BY_KIND.get(this.kind) : null;
    if (game && s.kind === game.kind && s.game) game.wire?.(this.ctx(s));
  }
}
