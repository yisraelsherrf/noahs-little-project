// The arcade: little games for two, played turn by turn from your own
// phones. Noughts and crosses, and four in a row.

import { api, type ArcadeState, type Game, type GameKind, type Slot } from '../net/api';
import { cap, SharedCard } from './base';

const GAMES: { kind: GameKind; label: string }[] = [
  { kind: 'ttt', label: 'Noughts & crosses' },
  { kind: 'c4', label: 'Four in a row' },
];

export class ArcadeCard extends SharedCard<ArcadeState> {
  protected icon = '🕹️';
  protected title = 'The arcade';
  protected pollMs = 3000;
  private kind: GameKind = 'ttt';
  /** the last move we've already shown dropping in */
  private shownLast = new Map<GameKind, string>();

  protected reset() {
    const pick = GAMES.find((g) => g.kind === this.section);
    if (pick) this.kind = pick.kind;
  }
  protected extraKey() {
    return this.kind;
  }
  protected load(slot: Slot) {
    return api.arcade.get(slot);
  }

  protected html(s: ArcadeState) {
    const { mine, theirs, them } = this.names();
    const g = s.games[this.kind];
    const w = s.wins[this.kind];
    const yourTurn = (k: GameKind) => s.games[k].winner == null && s.games[k].turn === mine;
    let status: string;
    if (g.winner === 'draw') status = "It's a draw! 🤝";
    else if (g.winner === mine) status = 'You won! 🎉';
    else if (g.winner === theirs) status = `${cap(them)} won this one 🏆`;
    else if (g.turn === mine) status = g.last == null ? 'You go first!' : 'Your turn!';
    else status = `${cap(them)}'s turn…`;
    const piece = (slot: Slot) => (this.kind === 'ttt' ? (slot === 'a' ? '✕' : '◯') : '');
    return `
      ${this.head()}
      <div class="tabs">${GAMES.map((x) => `<button class="tab ${this.kind === x.kind ? 'on' : ''}" data-game="${x.kind}">${x.label}${yourTurn(x.kind) && x.kind !== this.kind ? ' <span class="badge">!</span>' : ''}</button>`).join('')}</div>
      ${this.errorHtml()}
      <p class="ar-status ${g.winner === mine ? 'win' : ''}">${status}</p>
      ${this.boardHtml(g)}
      <p class="tiny muted ar-legend">
        <span class="ar-key ${this.kind} p-${mine}">${piece(mine)}</span> You ·
        <span class="ar-key ${this.kind} p-${theirs}">${piece(theirs)}</span> ${cap(them)}
      </p>
      ${g.winner ? '<button class="btn primary" data-again>Play again</button>' : ''}
      <p class="tiny muted">Wins: you ${w[mine]} · ${them} ${w[theirs]}${w.draw ? ` · draws ${w.draw}` : ''}</p>
      ${this.footer()}`;
  }

  private boardHtml(g: Game) {
    const mine = this.names().mine;
    const canMove = g.winner == null && g.turn === mine;
    const key = `${g.id}:${g.last}`;
    const fresh = g.last != null && this.shownLast.get(this.kind) !== key;
    this.shownLast.set(this.kind, key);
    const cells = g.board
      .split('')
      .map((c, i) => {
        const won = g.line?.includes(i) ? 'won' : '';
        const last = i === g.last ? 'last' : '';
        const drop = fresh && i === g.last ? 'drop' : '';
        const style = drop ? ` style="--rows:${Math.floor(i / g.cols) + 1}"` : '';
        const content = c === '.' ? '' : this.kind === 'ttt' ? (c === 'a' ? '✕' : '◯') : '<i></i>';
        const tap = this.kind === 'ttt' ? (c === '.' && canMove ? `data-cell="${i}"` : 'disabled') : canMove ? `data-cell="${i % g.cols}"` : 'disabled';
        return `<button class="ar-cell p-${c} ${won} ${last} ${drop}"${style} ${tap} aria-label="${c === '.' ? 'empty' : c === mine ? 'yours' : 'theirs'}">${content}</button>`;
      })
      .join('');
    return `<div class="ar-board ${this.kind} ${canMove ? 'go' : ''}" style="--cols:${g.cols}">${cells}</div>`;
  }

  protected wire(_root: HTMLElement, slot: Slot) {
    this.wireCommon();
    this.on('[data-game]', (el) => {
      this.kind = el.dataset.game as GameKind;
      this.error = '';
      this.render(true);
    });
    this.on('[data-cell]', (el) => {
      const g = this.state!.games[this.kind];
      this.act(() => api.arcade.move(slot, this.kind, g.id, Number(el.dataset.cell)));
    });
    this.on('[data-again]', () => this.act(() => api.arcade.again(slot, this.kind, this.state!.games[this.kind].id)));
  }
}
