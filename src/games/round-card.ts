// What the two question games (Guess my answer, Blind reveal) share: the
// question card, swapping the question, asking your own, and moving on.

import { api, me, type Round, type RoundState, type Slot } from '../net/api';
import { SharedCard, cap, esc } from './base';

type RoundApi = typeof api.guess;

export abstract class RoundCard extends SharedCard<RoundState> {
  protected abstract api: RoundApi;
  protected asking = false;

  protected reset() {
    this.asking = false;
  }
  protected load(slot: Slot) {
    return this.api.get(slot);
  }
  protected extraKey(): unknown {
    return this.asking;
  }

  protected questionCard(r: Round) {
    const { them } = this.names();
    const label = r.askedBy ? (r.askedBy === me() ? 'You ask' : `${cap(them)} asks`) : 'Question';
    // a different question, right next to it, while neither of you has answered
    const swap = !r.meDone && !r.youDone;
    return `
      <div class="g-card ${swap ? 'has-again' : ''}">
        <span class="g-card-label">${label}</span>
        <p>${esc(r.question)}</p>
        ${swap ? '<button class="g-again" data-skip aria-label="Different question" title="Different question">🔄</button>' : ''}
      </div>`;
  }

  /** "Different question" and "Ask your own", while they make sense */
  protected linksHtml(r: Round) {
    const nobodyAnswered = !r.meDone && !r.youDone;
    const links = [
      nobodyAnswered || r.revealed
        ? `<button class="g-link" data-ask-toggle>${this.asking ? 'Never mind' : 'Ask your own'}</button>`
        : '',
    ].join('');
    const ask =
      this.asking && (nobodyAnswered || r.revealed)
        ? `<div class="g-ask">
            <p class="tiny muted">${this.askHint}</p>
            <div class="row"><input data-keep="ask" maxlength="160" placeholder="Your question…" /></div>
            <button class="btn" data-ask>${r.revealed ? 'Ask it next' : 'Ask this instead'}</button>
          </div>`
        : '';
    return (links ? `<div class="g-links">${links}</div>` : '') + ask;
  }
  protected askHint = "You'll both answer it.";

  protected wireRound(root: HTMLElement, slot: Slot) {
    const r = this.state!.round;
    this.wireCommon();
    this.on('[data-next]', () => this.act(() => this.api.next(slot, r.id)));
    this.on('[data-skip]', () => this.act(() => this.api.skip(slot, r.id)));
    this.on('[data-ask-toggle]', () => {
      this.asking = !this.asking;
      this.error = '';
      this.render(true);
      if (this.asking) root.querySelector<HTMLInputElement>('[data-keep="ask"]')?.focus();
    });
    this.on('[data-ask]', () => {
      const input = root.querySelector<HTMLInputElement>('[data-keep="ask"]')!;
      const text = input.value.trim();
      if (!text) return input.focus();
      this.act(
        () => this.api.ask(slot, r.id, text),
        () => {
          this.asking = false;
          this.clearKept('ask');
        },
      );
    });
  }
}
