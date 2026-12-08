// "Blind reveal" by the candle: you both answer the same question in
// secret, your cards lie face down on the table, and then you flip them
// over together to see if you match.

import { api, type Round, type RoundState, type Slot } from '../net/api';
import { cap, DOTS, esc } from './base';
import { RoundCard } from './round-card';

const FLIPPED = 'olw.reveal.flipped';

/** the same answer, give or take capitals, spaces and punctuation */
export function same(a: string | null | undefined, b: string | null | undefined) {
  const n = (s: string | null | undefined) => (s ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  return !!n(a) && n(a) === n(b);
}

export class RevealGame extends RoundCard {
  protected icon = '🕯️';
  protected title = 'Blind reveal';
  protected api = api.reveal;
  private picked: string | null = null;

  protected reset() {
    super.reset();
    this.picked = null;
  }
  protected extraKey() {
    return [this.asking, this.picked, this.flipped(this.state?.round)];
  }

  private flipped(r: Round | undefined) {
    return !!r && Number(localStorage.getItem(FLIPPED) ?? 0) >= r.id;
  }

  protected html(s: RoundState) {
    const r = s.round;
    const { them } = this.names();
    let body: string;
    if (!r.meDone) {
      const answer = r.choices
        ? `<div class="rv-choices">${r.choices
            .map((c) => `<button class="rv-choice ${this.picked === c ? 'on' : ''}" data-choice="${esc(c)}">${esc(c)}</button>`)
            .join('')}</div>`
        : `<label class="g-field"><span>Your answer</span>
            <textarea data-keep="answer" rows="2" maxlength="200" placeholder="Write it in secret…"></textarea></label>`;
      body = `
        ${r.youDone ? `<p class="g-nudge">🕯️ ${cap(them)}'s card is already on the table. Your turn!</p>` : ''}
        ${answer}
        <button class="btn primary" data-lock>Put my card down</button>
        <p class="tiny muted">Nobody sees the cards until you've both put yours down.</p>`;
    } else if (!r.revealed) {
      body = `
        <div class="rv-table">
          ${this.cardHtml('You', r.me!.answer, false)}
          ${this.cardHtml(cap(them), null, false, true)}
        </div>
        <div class="g-wait">${DOTS}<p>Your card is down. Waiting for ${them}…</p></div>`;
    } else if (!this.flipped(r)) {
      body = `
        <div class="rv-table" data-table>
          ${this.cardHtml('You', r.me!.answer, false)}
          ${this.cardHtml(cap(them), r.you!.answer, false)}
        </div>
        <p class="rv-ready">Both cards are on the table…</p>
        <button class="btn primary" data-flip>Flip the cards ✨</button>`;
    } else {
      const match = same(r.me!.answer, r.you!.answer);
      body = `
        <div class="rv-table">
          ${this.cardHtml('You', r.me!.answer, true)}
          ${this.cardHtml(cap(them), r.you!.answer, true)}
        </div>
        ${match ? '<p class="rv-match">✨ Same answer! ✨</p>' : `<p class="rv-diff">Different this time. Tell each other why!</p>`}
        <button class="btn primary" data-next>Next question</button>`;
    }
    return `
      ${this.head()}
      ${this.questionCard(r)}
      ${this.errorHtml()}
      ${body}
      ${this.linksHtml(r)}
      ${this.pastHtml(s)}
      ${this.footer()}`;
  }

  /** a playing card: face down until flipped */
  private cardHtml(who: string, answer: string | null | undefined, up: boolean, empty = false) {
    return `
      <div class="rv-card ${up ? 'up' : ''} ${empty ? 'empty' : ''}">
        <div class="rv-inner">
          <div class="rv-back"><span>${empty ? '?' : '♥'}</span></div>
          <div class="rv-face"><p>${esc(answer ?? '')}</p></div>
        </div>
        <div class="rv-name">${who}</div>
      </div>`;
  }

  private pastHtml(s: RoundState) {
    if (!s.past.length) return '';
    const { my, them } = this.names();
    const items = s.past
      .map(
        (r) => `
        <li>
          <p class="g-pq">${esc(r.question)} ${same(r.me?.answer, r.you?.answer) ? '✨' : ''}</p>
          <p><b>${my || 'You'}:</b> ${esc(r.me?.answer ?? '')}</p>
          <p><b>${cap(them)}:</b> ${esc(r.you?.answer ?? '')}</p>
        </li>`,
      )
      .join('');
    return `<details class="g-past" data-id="past"><summary>Past cards (${s.past.length})</summary><ul>${items}</ul></details>`;
  }

  protected wire(root: HTMLElement, slot: Slot) {
    const r = this.state!.round;
    this.wireRound(root, slot);
    this.on('[data-choice]', (el) => {
      this.picked = el.dataset.choice!;
      root.querySelectorAll('.rv-choice').forEach((b) => b.classList.toggle('on', b === el));
    });
    this.on('[data-lock]', () => {
      const answer = r.choices ? this.picked : root.querySelector<HTMLTextAreaElement>('[data-keep="answer"]')!.value.trim();
      if (!answer) return this.flash(r.choices ? 'Pick one first 🙂' : 'Write your answer first 🙂');
      this.act(() => this.api.answer(slot, r, { answer }), () => {
        this.picked = null;
        this.clearKept('answer');
      });
    });
    this.on('[data-flip]', (el) => {
      (el as HTMLButtonElement).disabled = true;
      root.querySelectorAll('[data-table] .rv-card').forEach((c, i) => setTimeout(() => c.classList.add('up'), i * 220));
      setTimeout(() => {
        localStorage.setItem(FLIPPED, String(r.id));
        if (this.live) this.render(true);
      }, 1300);
    });
  }
}
