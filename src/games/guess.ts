// "Guess my answer" at the café table.
//
// Each round you both answer a question about yourselves, and guess what the
// other one said. Answers stay hidden until you have both locked in. Then you
// each say whether the other's guess about you was right. No scores, no
// streaks: just a fun way to learn little things about each other.

import { api, type Round, type RoundState, type Slot } from '../net/api';
import { cap, DOTS, esc } from './base';
import { RoundCard } from './round-card';

export class GuessGame extends RoundCard {
  protected icon = '🎲';
  protected title = 'Guess my answer';
  protected api = api.guess;
  protected askHint = 'Ask it about yourself, like "What\'s my…?" You\'ll both answer it.';

  protected html(s: RoundState) {
    const r = s.round;
    const { them } = this.names();
    let body: string;
    if (!r.meDone) {
      body = `
        ${r.youDone ? `<p class="g-nudge">💌 ${cap(them)} already answered. Your turn!</p>` : ''}
        <label class="g-field"><span>Your answer</span>
          <textarea data-keep="answer" rows="2" maxlength="200" placeholder="Answer for yourself…"></textarea></label>
        <label class="g-field"><span>What will ${them} say?</span>
          <textarea data-keep="guess" rows="2" maxlength="200" placeholder="Your guess…"></textarea></label>
        <button class="btn primary" data-lock>Lock it in 🔒</button>
        <p class="tiny muted">Nobody sees the answers until you've both locked in.</p>`;
    } else if (!r.revealed) {
      body = `
        <div class="g-wait">${DOTS}<p>Locked in! Waiting for ${them}…</p></div>
        <div class="g-mine">
          <div><span>You said</span>${esc(r.me!.answer ?? '')}</div>
          <div><span>Your guess for ${them}</span>${esc(r.me!.guess ?? '')}</div>
        </div>
        <p class="tiny muted">It opens up here as soon as ${them} answers.</p>`;
    } else {
      body = this.revealHtml(r) + '<button class="btn primary" data-next>Next question</button>';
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

  private revealHtml(r: Round) {
    const { them } = this.names();
    const m = r.me!;
    const y = r.you!;
    const theirVerdict =
      m.ok == null
        ? `<span class="g-pending">${cap(them)} is deciding if you got it…</span>`
        : m.ok
          ? '<span class="g-yes">💛 You got it!</span>'
          : '<span class="g-no">Not quite this time</span>';
    return `
      <div class="g-reveal">
        <div class="g-ans">
          <div class="g-who">${cap(them)}</div>
          <div class="g-said"><span>said</span>${esc(y.answer ?? '')}</div>
          <div class="g-guessed"><span>you guessed</span>${esc(m.guess ?? '')}</div>
          <div class="g-verdict">${theirVerdict}</div>
        </div>
        <div class="g-ans">
          <div class="g-who">You</div>
          <div class="g-said"><span>said</span>${esc(m.answer ?? '')}</div>
          <div class="g-guessed"><span>${them} guessed</span>${esc(y.guess ?? '')}</div>
          <div class="g-verdict g-judge">
            <span>Did ${them} get it?</span>
            <button class="g-pill ${y.ok === true ? 'on' : ''}" data-judge="1">💛 Yes</button>
            <button class="g-pill ${y.ok === false ? 'on' : ''}" data-judge="0">Not quite</button>
          </div>
        </div>
      </div>`;
  }

  private pastHtml(s: RoundState) {
    if (!s.past.length) return '';
    const { my, them } = this.names();
    const heart = (ok: boolean | null | undefined) => (ok ? ' 💛' : '');
    const items = s.past
      .map(
        (r) => `
        <li>
          <p class="g-pq">${esc(r.question)}</p>
          <p><b>${my || 'You'}:</b> ${esc(r.me?.answer ?? '')} <small>(${them} guessed ${esc(r.you?.guess ?? '')}${heart(r.you?.ok)})</small></p>
          <p><b>${cap(them)}:</b> ${esc(r.you?.answer ?? '')} <small>(you guessed ${esc(r.me?.guess ?? '')}${heart(r.me?.ok)})</small></p>
        </li>`,
      )
      .join('');
    return `<details class="g-past" data-id="past"><summary>Past questions (${s.past.length})</summary><ul>${items}</ul></details>`;
  }

  protected wire(root: HTMLElement, slot: Slot) {
    const r = this.state!.round;
    this.wireRound(root, slot);
    this.on('[data-lock]', () => {
      const answer = root.querySelector<HTMLTextAreaElement>('[data-keep="answer"]')!.value.trim();
      const guess = root.querySelector<HTMLTextAreaElement>('[data-keep="guess"]')!.value.trim();
      if (!answer || !guess) return this.flash('Write both your answer and your guess 🙂');
      this.act(() => this.api.answer(slot, r, { answer, guess }), () => this.clearKept('answer', 'guess'));
    });
    this.on('[data-judge]', (el) => this.act(() => this.api.judge(slot, r.id, el.dataset.judge === '1')));
  }
}
