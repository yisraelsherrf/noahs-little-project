// What every shared card (café games, beach house, post office, …) has in
// common: asking who's on this phone the first time, loading from the shared
// server, checking back for the other one's moves while the card is open,
// and never losing what you were typing.

import './cards.css';
import { api, ApiError, me, partnerOf, setMe, type People, type Slot } from '../net/api';
import { forget } from '../net/push';
import { escapeHtml as esc, type Panels } from '../ui/panels';

export const DOTS = '<div class="g-dots"><i></i><i></i><i></i></div>';
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export { esc };
/** A friendly empty screen: a big emoji, a line of text and an optional button. */
export const emptyState = (emoji: string, text: string, button = '') =>
  `<div class="g-empty"><span class="g-empty-icon">${emoji}</span><p>${text}</p>${button}</div>`;

type Inputs = HTMLInputElement | HTMLTextAreaElement;

export abstract class SharedCard<S extends { people: People }> {
  protected root: HTMLElement | null = null;
  protected state: S | null = null;
  protected busy = false;
  protected error = '';
  private shownKey = '';
  private timer = 0;
  /** bumps on every open and every send, so a slower, older load can't paint over newer news */
  private seq = 0;
  /** news came in while a box was being typed in: draw it when they're done */
  private held = false;
  /** how often to look for the other one's moves while open (0: never) */
  protected pollMs = 4000;
  protected abstract icon: string;
  protected abstract title: string;

  constructor(protected panels: Panels) {
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.live && this.state) this.refresh();
    });
  }

  /** which part of the card to show first (when opened from a spot inside a place) */
  protected section: string | undefined;
  /** opened from one thing in a room: the card is about just that thing, and wears its name */
  private as: { icon: string; title: string } | undefined;

  /** open the card (asking who you are first, the first time on this device) */
  open(section?: string, as?: { icon: string; title: string }) {
    this.section = section;
    this.as = section ? as : undefined;
    this.panels.open(`<div class="guess ${section ? 'solo' : ''}" data-card></div>`);
    this.root = this.panels.el.querySelector<HTMLElement>('[data-card]');
    this.seq++;
    this.held = false;
    // done typing (focus left the box): show anything that came in meanwhile
    this.root?.addEventListener('focusout', () =>
      setTimeout(() => {
        if (this.held && this.live && !this.typing()) this.render();
      }),
    );
    this.state = null;
    this.shownKey = '';
    this.error = '';
    this.reset();
    if (me()) this.start();
    else this.who();
  }

  /** forget per-visit things (which page of the card you're on, …) */
  protected reset() {}
  protected abstract load(me: Slot): Promise<S>;
  protected abstract html(s: S): string;
  protected abstract wire(root: HTMLElement, me: Slot): void;
  /** anything else the picture depends on, besides the state */
  protected extraKey(): unknown {
    return null;
  }

  protected get live() {
    return !!this.root?.isConnected && this.panels.isOpen;
  }

  protected set(html: string) {
    if (!this.root) return;
    this.root.innerHTML = html;
    this.panels.label();
  }

  /** a box in this card is being typed in right now */
  protected typing() {
    const a = document.activeElement;
    if (!this.root || !a || !this.root.contains(a)) return false;
    if (a instanceof HTMLTextAreaElement) return true;
    return a instanceof HTMLInputElement && !['checkbox', 'radio', 'button', 'submit', 'range', 'color', 'file'].includes(a.type);
  }

  protected head(sub = '') {
    return `<div class="sheet-icon">${this.as?.icon ?? this.icon}</div><h2>${this.as?.title ?? this.title}</h2>${sub}`;
  }

  // ---------- who's here ----------

  protected async who() {
    clearInterval(this.timer);
    this.set(`<div class="sheet-icon">☕</div><h2>Who's here?</h2>${DOTS}`);
    let people: People;
    try {
      people = (await api.world()).people;
    } catch (e) {
      return this.offline(e, () => this.who());
    }
    const nameForm = `
      <div class="row"><input data-name maxlength="24" autocomplete="given-name" placeholder="Your name" /></div>
      <button class="btn primary" data-join>That's me</button>`;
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
        ${nameForm}`);
    } else {
      this.set(`
        <div class="sheet-icon">☕</div>
        <h2>Welcome to the café</h2>
        <p class="muted">First, what's your name? Then the other one joins from their phone.</p>
        ${nameForm}`);
    }
    this.root!.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach((b) =>
      b.addEventListener('click', () => {
        setMe(b.dataset.pick as Slot);
        this.start();
      }),
    );
    const input = this.root!.querySelector<HTMLInputElement>('[data-name]');
    let joining = false;
    const join = async () => {
      const name = input!.value.trim();
      if (!name) return input!.focus();
      // one tap, one name (a double tap mustn't take both seats)
      if (joining) return;
      joining = true;
      try {
        const res = await api.setName(name);
        setMe(res.slot);
        this.start();
      } catch (e) {
        this.flash(e instanceof ApiError ? e.message : 'Something went wrong');
      } finally {
        joining = false;
      }
    };
    this.root!.querySelector('[data-join]')?.addEventListener('click', join);
    input?.addEventListener('keydown', (e) => e.key === 'Enter' && join());
  }

  // ---------- loading and drawing ----------

  protected async start() {
    this.set(this.head(DOTS));
    await this.refresh();
    clearInterval(this.timer);
    if (!this.pollMs) return;
    // keep an eye out for the other one's moves while the card is open
    this.timer = window.setInterval(() => {
      if (!this.live) return clearInterval(this.timer);
      if (!document.hidden && !this.busy) this.refresh();
    }, this.pollMs);
  }

  protected async refresh() {
    const slot = me();
    if (!slot) return this.who();
    if (this.busy) return;
    const n = ++this.seq;
    try {
      const s = await this.load(slot);
      if (n !== this.seq || !this.live || this.busy) return;
      this.state = s;
      // the other phone may have changed this seat's name: ask again
      if (!s.people[slot]) {
        setMe(null);
        return this.who();
      }
      // don't pull the box out from under someone mid-sentence (it would close the keyboard)
      if (this.typing() && this.shownKey) {
        this.held = true;
        return;
      }
      this.render();
    } catch (e) {
      if (n === this.seq && !this.state && this.live) this.offline(e, () => this.start());
    }
  }

  protected offline(e: unknown, retry: () => void) {
    this.set(`
      <div class="sheet-icon">☁️</div>
      <h2>Hmm…</h2>
      <p class="muted">${esc(e instanceof ApiError ? e.message : "Couldn't reach the café right now.")}</p>
      <button class="btn primary" data-retry>Try again</button>`);
    this.root?.querySelector('[data-retry]')?.addEventListener('click', retry);
  }

  /** draw the card, keeping anything you were in the middle of typing and where you had scrolled to */
  protected render(force = false) {
    const s = this.state!;
    this.held = false;
    const key = JSON.stringify([s, this.error, this.extraKey()]);
    if (!force && key === this.shownKey) return;
    const root = this.root!;
    const kept = new Map<string, string>();
    root.querySelectorAll<Inputs>('[data-keep]').forEach((el) => kept.set(el.dataset.keep!, el.value));
    const active = document.activeElement as Inputs | null;
    const focused = active?.dataset?.keep;
    let caret: [number | null, number | null] = [null, null];
    try {
      caret = [active?.selectionStart ?? null, active?.selectionEnd ?? null];
    } catch {
      /* some inputs have no caret */
    }
    const open = new Set([...root.querySelectorAll<HTMLDetailsElement>('details[data-id][open]')].map((d) => d.dataset.id));
    const scroll = this.panels.el.scrollTop;
    this.shownKey = key;
    this.set(this.html(s));
    root.querySelectorAll<Inputs>('[data-keep]').forEach((el) => {
      const k = el.dataset.keep!;
      if (kept.has(k) && kept.get(k) !== '') el.value = kept.get(k)!;
      if (k === focused) {
        el.focus({ preventScroll: true });
        try {
          if (caret[0] !== null) el.setSelectionRange(caret[0], caret[1] ?? caret[0]);
        } catch {
          /* some inputs have no caret */
        }
      }
    });
    root.querySelectorAll<HTMLDetailsElement>('details[data-id]').forEach((d) => open.has(d.dataset.id) && (d.open = true));
    this.panels.el.scrollTop = scroll;
    this.wire(root, me()!);
  }

  /** forget what was typed in some boxes (after it was sent) */
  protected clearKept(...keys: string[]) {
    for (const k of keys) {
      const el = this.root?.querySelector<Inputs>(`[data-keep="${k}"]`);
      if (el) el.value = '';
    }
  }

  protected names() {
    const s = this.state!;
    const mine = me()!;
    const theirs = partnerOf(mine);
    return {
      mine,
      theirs,
      my: esc(s.people[mine] ?? ''),
      them: s.people[theirs] ? esc(s.people[theirs]!) : 'your person',
    };
  }

  /** "Playing as … · not you?" lives in the menu now, so cards end clean */
  protected footer() {
    return '';
  }

  protected on(sel: string, fn: (el: HTMLElement) => void) {
    this.root!.querySelectorAll<HTMLElement>(sel).forEach((el) => el.addEventListener('click', () => fn(el)));
  }

  /** the bits every card has: "not you?" */
  protected wireCommon() {
    this.on('[data-switch]', () => {
      const was = me();
      if (was) forget(was);
      setMe(null);
      this.who();
    });
  }

  /** send something to the server, then show the new state */
  protected async act(fn: () => Promise<S>, then?: () => void) {
    if (this.busy) return;
    this.busy = true;
    const n = ++this.seq;
    this.root!.querySelectorAll('button').forEach((b) => (b.disabled = true));
    try {
      const s = await fn();
      if (n !== this.seq) return;
      this.state = s;
      this.error = '';
      then?.();
    } catch (e) {
      if (n !== this.seq) return;
      this.error = e instanceof ApiError ? e.message : 'Something went wrong';
      // whatever changed on the other phone, show it
      try {
        this.state = await this.load(me()!);
      } catch {
        /* keep what we have */
      }
    } finally {
      this.busy = false;
    }
    if (this.live) this.render(true);
  }

  protected flash(msg: string) {
    let el = this.root!.querySelector<HTMLElement>('.g-err');
    if (!el) {
      el = document.createElement('p');
      el.className = 'g-err';
      this.root!.querySelector('.g-card, h2')?.after(el);
    }
    el.textContent = msg;
  }

  protected errorHtml() {
    return this.error ? `<p class="g-err">${esc(this.error)}</p>` : '';
  }
}
