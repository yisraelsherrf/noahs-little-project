// "Guess my answer" at the café table.
//
// Each round you both answer a question about yourselves, and guess what the
// other one said. Answers stay hidden until you have both locked in. Then you
// each say whether the other's guess about you was right. No scores, no
// streaks: just a fun way to learn little things about each other.

import './guess.css';
import { api, ApiError, me, partnerOf, setMe, type GuessRound, type GuessState, type People, type Slot } from '../net/api';
import { escapeHtml as esc, type Panels } from '../ui/panels';

const POLL_MS = 4000;
const DOTS = '<div class="g-dots"><i></i><i></i><i></i></div>';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export class GuessGame {
  private root: HTMLElement | null = null;
  private state: GuessState | null = null;
  private shownKey = '';
  private timer = 0;
  private asking = false;
  private busy = false;
  private error = '';

  constructor(private panels: Panels) {
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.live) this.refresh();
    });
  }

  /** open the game (asking who you are first, the first time on this device) */
  open() {
    this.panels.open('<div class="guess" data-guess></div>');
    this.root = this.panels.el.querySelector<HTMLElement>('[data-guess]');
    this.state = null;
    this.shownKey = '';
    this.asking = false;
    this.error = '';
    if (me()) this.start();
    else this.who();
  }

  private get live() {
    return !!this.root?.isConnected && this.panels.isOpen;
  }

  private set(html: string) {
    if (this.root) this.root.innerHTML = html;
  }

  // ---------- who's here ----------

  private async who() {
    clearInterval(this.timer);
    this.set(`<div class="sheet-icon">☕</div><h2>Who's here?</h2>${DOTS}`);
    let people: People;
    try {
      people = (await api.world()).people;
    } catch (e) {
      return this.offline(e, () => this.who());
    }
    const nameForm = (label: string) => `
      <div class="row"><input data-name maxlength="24" autocomplete="given-name" placeholder="Your name" /></div>
      <button class="btn primary" data-join>${label}</button>`;
    if (people.a && people.b) {
      this.set(`
        <div class="sheet-icon">☕</div>
        <h2>Who's playing?</h2>
        <p class="muted">Pick yourself. This phone will remember it.</p>
        <div class="choice">
          <button class="btn" data-pick="a">${esc(people.a)}</button>
          <button class="btn" data-pick="b">${esc(people.b)}</button>
        </div>`);
    } else if (people.a || people.b) {
      const slot: Slot = people.a ? 'a' : 'b';
      this.set(`
        <div class="sheet-icon">☕</div>
        <h2>Who's here?</h2>
        <p class="muted">Is this ${esc(people[slot]!)}?</p>
        <button class="btn" data-pick="${slot}">Yes, it's me</button>
        <p class="muted g-or">No? Then type your name:</p>
        ${nameForm("That's me")}`);
    } else {
      this.set(`
        <div class="sheet-icon">☕</div>
        <h2>Welcome to the café</h2>
        <p class="muted">First, what's your name? Then the other one joins from their phone.</p>
        ${nameForm("That's me")}`);
    }
    this.root!.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach((b) =>
      b.addEventListener('click', () => {
        setMe(b.dataset.pick as Slot);
        this.start();
      }),
    );
    const input = this.root!.querySelector<HTMLInputElement>('[data-name]');
    const join = async () => {
      const name = input!.value.trim();
      if (!name) return input!.focus();
      try {
        const res = await api.setName(name);
        setMe(res.slot);
        this.start();
      } catch (e) {
        this.flash(e instanceof ApiError ? e.message : 'Something went wrong');
      }
    };
    this.root!.querySelector('[data-join]')?.addEventListener('click', join);
    input?.addEventListener('keydown', (e) => e.key === 'Enter' && join());
  }

  // ---------- the game ----------

  private async start() {
    this.set(`<div class="sheet-icon">🎲</div><h2>Guess my answer</h2>${DOTS}`);
    await this.refresh();
    clearInterval(this.timer);
    // keep an eye out for the other one's answer while the card is open
    this.timer = window.setInterval(() => {
      if (!this.live) return clearInterval(this.timer);
      if (!document.hidden && !this.busy) this.refresh();
    }, POLL_MS);
  }

  private async refresh() {
    const slot = me();
    if (!slot) return this.who();
    try {
      const s = await api.guess(slot);
      if (!this.live) return;
      this.state = s;
      // the other phone may have taken this seat's name away: ask again
      if (!s.people[slot]) {
        setMe(null);
        return this.who();
      }
      this.render();
    } catch (e) {
      if (!this.state) this.offline(e, () => this.start());
    }
  }

  private offline(e: unknown, retry: () => void) {
    this.set(`
      <div class="sheet-icon">☁️</div>
      <h2>Hmm…</h2>
      <p class="muted">${esc(e instanceof ApiError ? e.message : "Couldn't reach the café right now.")}</p>
      <button class="btn primary" data-retry>Try again</button>`);
    this.root?.querySelector('[data-retry]')?.addEventListener('click', retry);
  }

  /** draw the card, keeping anything you were in the middle of typing */
  private render(force = false) {
    const s = this.state!;
    const key = JSON.stringify([s.round, s.past.length, s.people, this.asking, this.error]);
    if (!force && key === this.shownKey) return;
    const prevQuestion = this.root!.querySelector<HTMLElement>('[data-question]')?.dataset.question;
    const kept = new Map<string, string>();
    this.root!.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-keep]').forEach((el) =>
      kept.set(el.dataset.keep!, el.value),
    );
    const focused = (document.activeElement as HTMLElement | null)?.dataset?.keep;
    this.shownKey = key;
    this.set(this.html(s));
    // a new question means a fresh start; the same one keeps your words
    const sameQuestion = prevQuestion === undefined || prevQuestion === s.round.question;
    this.root!.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-keep]').forEach((el) => {
      const k = el.dataset.keep!;
      if (kept.has(k) && (sameQuestion || k === 'ask')) el.value = kept.get(k)!;
      if (k === focused) el.focus();
    });
    this.wire();
  }

  private names() {
    const s = this.state!;
    const mine = me()!;
    const theirs = partnerOf(mine);
    const them = s.people[theirs] ? esc(s.people[theirs]!) : 'your person';
    return { mine, theirs, my: esc(s.people[mine] ?? ''), them };
  }

  private html(s: GuessState) {
    const r = s.round;
    const { them } = this.names();
    const nobodyAnswered = !r.meDone && !r.youDone;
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
    const links = [
      nobodyAnswered ? '<button class="g-link" data-skip>Different question</button>' : '',
      nobodyAnswered || r.revealed ? `<button class="g-link" data-ask-toggle>${this.asking ? 'Never mind' : 'Ask your own'}</button>` : '',
    ].join('');
    const ask = this.asking && (nobodyAnswered || r.revealed)
      ? `<div class="g-ask">
          <p class="tiny muted">Ask it about yourself, like "What's my…?" You'll both answer it.</p>
          <div class="row"><input data-keep="ask" maxlength="160" placeholder="Your question…" /></div>
          <button class="btn" data-ask>${r.revealed ? 'Ask it next' : 'Ask this instead'}</button>
        </div>`
      : '';
    return `
      <div class="sheet-icon">🎲</div>
      <h2>Guess my answer</h2>
      <div class="g-card" data-question="${esc(r.question)}">
        <span class="g-card-label">${r.askedBy ? `${r.askedBy === me() ? 'You ask' : `${cap(them)} asks`}` : 'Question'}</span>
        <p>${esc(r.question)}</p>
      </div>
      ${this.error ? `<p class="g-err">${esc(this.error)}</p>` : ''}
      ${body}
      ${links ? `<div class="g-links">${links}</div>` : ''}
      ${ask}
      ${this.pastHtml(s)}
      <p class="tiny muted g-whoami">Playing as ${this.names().my} · <button class="g-link" data-switch>not you?</button></p>`;
  }

  private revealHtml(r: GuessRound) {
    const { them } = this.names();
    const m = r.me!;
    const y = r.you!;
    const theirVerdict =
      m.guessOk == null
        ? `<span class="g-pending">${cap(them)} is deciding if you got it…</span>`
        : m.guessOk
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
            <button class="g-pill ${y.guessOk === true ? 'on' : ''}" data-judge="1">💛 Yes</button>
            <button class="g-pill ${y.guessOk === false ? 'on' : ''}" data-judge="0">Not quite</button>
          </div>
        </div>
      </div>`;
  }

  private pastHtml(s: GuessState) {
    if (!s.past.length) return '';
    const { my, them } = this.names();
    const heart = (ok: boolean | null) => (ok ? ' 💛' : '');
    const items = s.past
      .map(
        (r) => `
        <li>
          <p class="g-pq">${esc(r.question)}</p>
          <p><b>${my || 'You'}:</b> ${esc(r.me?.answer ?? '')} <small>(${them} guessed ${esc(r.you?.guess ?? '')}${heart(r.you?.guessOk ?? null)})</small></p>
          <p><b>${cap(them)}:</b> ${esc(r.you?.answer ?? '')} <small>(you guessed ${esc(r.me?.guess ?? '')}${heart(r.me?.guessOk ?? null)})</small></p>
        </li>`,
      )
      .join('');
    return `<details class="g-past"><summary>Past questions (${s.past.length})</summary><ul>${items}</ul></details>`;
  }

  private wire() {
    const root = this.root!;
    const on = (sel: string, fn: (el: HTMLElement) => void) =>
      root.querySelectorAll<HTMLElement>(sel).forEach((el) => el.addEventListener('click', () => fn(el)));
    const slot = me()!;
    const r = this.state!.round;
    on('[data-lock]', () => {
      const answer = root.querySelector<HTMLTextAreaElement>('[data-keep="answer"]')!.value.trim();
      const guess = root.querySelector<HTMLTextAreaElement>('[data-keep="guess"]')!.value.trim();
      if (!answer || !guess) return this.flash('Write both your answer and your guess 🙂');
      this.act(() => api.answer(slot, r, answer, guess));
    });
    on('[data-judge]', (el) => this.act(() => api.judge(slot, r.id, el.dataset.judge === '1')));
    on('[data-next]', () => this.act(() => api.next(slot, r.id)));
    on('[data-skip]', () => this.act(() => api.skip(slot, r.id)));
    on('[data-ask-toggle]', () => {
      this.asking = !this.asking;
      this.error = '';
      this.render();
      if (this.asking) root.querySelector<HTMLInputElement>('[data-keep="ask"]')?.focus();
    });
    on('[data-ask]', () => {
      const input = root.querySelector<HTMLInputElement>('[data-keep="ask"]')!;
      const text = input.value.trim();
      if (!text) return input.focus();
      this.act(() => api.ask(slot, r.id, text), () => {
        this.asking = false;
      });
    });
    on('[data-switch]', () => {
      setMe(null);
      this.who();
    });
  }

  /** send something to the server, then show the new state */
  private async act(fn: () => Promise<GuessState>, then?: () => void) {
    if (this.busy) return;
    this.busy = true;
    this.root!.querySelectorAll('button').forEach((b) => (b.disabled = true));
    try {
      this.state = await fn();
      this.error = '';
      then?.();
    } catch (e) {
      this.error = e instanceof ApiError ? e.message : 'Something went wrong';
      // whatever changed on the other phone, show it
      try {
        this.state = await api.guess(me()!);
      } catch {
        /* keep what we have */
      }
    } finally {
      this.busy = false;
    }
    if (this.live) this.render(true);
  }

  private flash(msg: string) {
    let el = this.root!.querySelector<HTMLElement>('.g-err');
    if (!el) {
      el = document.createElement('p');
      el.className = 'g-err';
      this.root!.querySelector('.g-card, h2')?.after(el);
    }
    el.textContent = msg;
  }
}

/** a little nudge for the town, if there is something waiting for you at the café */
export async function guessNudge(): Promise<string | null> {
  const slot = me();
  if (!slot) return null;
  try {
    const s = await api.guess(slot);
    const them = s.people[partnerOf(slot)] ?? 'Your person';
    const r = s.round;
    if (!r.meDone && r.youDone) return `☕ ${them} answered a question at the café. Your turn!`;
    if (r.revealed && r.you?.guessOk == null) return `☕ Your answers at the café are open. Come see!`;
  } catch {
    /* no nudge then */
  }
  return null;
}
