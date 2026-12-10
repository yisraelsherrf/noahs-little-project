// The beach house: the date jar and the love tray, now shared between your
// two phones.

import { api, type HouseState, type Slot } from '../net/api';
import { IDEAS } from '../shared/ideas';
import { animate } from 'motion';
import { calm } from '../ui/motion';
import { cap, esc, SharedCard } from './base';

type View = 'home' | 'jar' | 'tray';

const shortDate = (t: number) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

/** what was saved on this phone before the house had shared saving */
function localHouse(): { ideas: string[]; notes: { text: string; at: number }[] } | null {
  if (localStorage.getItem('olw.house.moved')) return null;
  try {
    const s = JSON.parse(localStorage.getItem('olw.house') ?? '{}');
    const ideas = Array.isArray(s.ideas) ? s.ideas : [];
    const notes = Array.isArray(s.notes) ? s.notes : [];
    return ideas.length || notes.length ? { ideas, notes } : null;
  } catch {
    return null;
  }
}

export class HouseCard extends SharedCard<HouseState> {
  protected icon = '🏡';
  protected title = 'The beach house';
  private view: View = 'home';
  private slip: string | null = null;
  private saidDone = false;
  /** a slip just came out of the jar: it springs up when drawn */
  private slipNew = false;
  private pulling = false;
  private removing: string | null = null;
  /** notes that were new when you opened the tray, so they stay marked while you read */
  private fresh = new Set<number>();

  /** open straight at the jar or the tray */
  openAt(view: View) {
    this.open();
    this.view = view;
  }

  protected reset() {
    this.view = (['jar', 'tray'] as const).find((v) => v === this.section) ?? 'home';
    this.slip = null;
    this.saidDone = false;
    this.removing = null;
    this.fresh.clear();
  }
  protected extraKey() {
    return [this.view, this.slip, this.saidDone, this.removing, [...this.fresh]];
  }

  protected async load(slot: Slot) {
    const old = localHouse();
    if (old) {
      const s = await api.house.import(slot, old.ideas, old.notes);
      localStorage.setItem('olw.house.moved', '1');
      return s;
    }
    return api.house.get(slot);
  }

  private go(view: View) {
    this.view = view;
    this.removing = null;
    this.error = '';
    if (view === 'tray') this.markSeen();
    this.render(true);
    this.panels.el.scrollTop = 0;
  }

  /** you've looked at the tray: tell the server quietly, but keep the new ones marked for now */
  private markSeen() {
    const s = this.state!;
    const { theirs } = this.names();
    const unseen = s.notes.filter((n) => n.from === theirs && !n.seen);
    if (!unseen.length || unseen.every((n) => this.fresh.has(n.id))) return;
    unseen.forEach((n) => this.fresh.add(n.id));
    api.house.seen(this.names().mine).then((st) => {
      if (this.live && !this.busy) {
        this.state = st;
        this.render();
      }
    }).catch(() => {});
  }

  protected html(s: HouseState) {
    if (this.view === 'jar') return this.jarHtml(s);
    if (this.view === 'tray') return this.trayHtml(s);
    return `
      ${this.head('<p class="muted">What shall we open?</p>')}
      ${this.errorHtml()}
      <div class="choice">
        <button class="btn" data-go="jar">🫙 The date jar</button>
        <button class="btn" data-go="tray">💌 The love tray${s.unseen ? ` <span class="badge">${s.unseen} new</span>` : ''}</button>
      </div>
      ${this.footer()}`;
  }

  // ---------- the date jar ----------

  private jarHtml(s: HouseState) {
    const { mine, them } = this.names();
    const own = s.ideas
      .map(
        (i) => `
        <li><span>${esc(i.text)} <small>· ${i.addedBy === mine ? 'you' : them}</small></span>
          ${this.removing === `i${i.id}` ? `<button class="g-pill" data-remove-idea="${i.id}">Remove?</button>` : `<button class="g-link sg-x" data-ask="i${i.id}" aria-label="Remove">✕</button>`}
        </li>`,
      )
      .join('');
    const done = s.done
      .map(
        (d) => `
        <li><span>${esc(d.text)}</span><time>${shortDate(d.at)}</time>
          ${this.removing === `d${d.id}` ? `<button class="g-pill" data-undone="${d.id}">Remove?</button>` : `<button class="g-link sg-x" data-ask="d${d.id}" aria-label="Remove">✕</button>`}
        </li>`,
      )
      .join('');
    return `
      <button class="g-link lv-back" data-go="home">‹ Beach house</button>
      <div class="sheet-icon jar-icon" data-jar>🫙</div>
      <h2>The date jar</h2>
      <p class="muted">Give it a shake and pull out a slip.</p>
      ${this.errorHtml()}
      ${this.slip ? `<div class="slip ${this.slipNew ? 'fresh' : ''}" data-slip>${esc(this.slip)}</div>` : ''}
      <button class="btn primary" data-pull>${this.slip ? 'Pull another' : 'Pull a slip'}</button>
      ${this.slip ? (this.saidDone ? '<p class="g-yes">💛 Saved to the dates we\'ve done</p>' : '<button class="g-link" data-did>✓ We did this one!</button>') : ''}
      <details class="g-past" data-id="own"><summary>Our own ideas (${s.ideas.length})</summary>
        <div class="row"><input data-keep="idea" maxlength="120" placeholder="Something we'd love to do…" /><button class="btn" data-add>Add</button></div>
        ${own ? `<ul class="notes jar-list">${own}</ul>` : ''}
      </details>
      ${done ? `<details class="g-past" data-id="done"><summary>Dates we've done (${s.done.length}) 💛</summary><ul class="notes jar-list">${done}</ul></details>` : ''}
      ${this.footer()}`;
  }

  // ---------- the love tray ----------

  private trayHtml(s: HouseState) {
    const { mine, them } = this.names();
    const notes = s.notes
      .map((n) => {
        const fromMe = n.from === mine;
        const isNew = !fromMe && (this.fresh.has(n.id) || !n.seen);
        return `
          <li class="tray-note ${fromMe ? 'mine' : ''} ${isNew ? 'new' : ''}">
            <p>${esc(n.text).replace(/\n/g, '<br>')}</p>
            <small>${fromMe ? 'You' : cap(them)} · ${shortDate(n.created)}${isNew ? ' · <b>new</b>' : ''}${fromMe && n.seen ? ` · seen 💛` : ''}</small>
          </li>`;
      })
      .join('');
    return `
      <button class="g-link lv-back" data-go="home">‹ Beach house</button>
      <div class="sheet-icon">💌</div>
      <h2>The love tray</h2>
      <p class="muted">Leave a little note on the tray for each other.</p>
      ${this.errorHtml()}
      <div class="row"><textarea data-keep="note" maxlength="600" rows="3" placeholder="Write a little note…"></textarea></div>
      <button class="btn primary" data-leave>Leave it on the tray</button>
      <ul class="tray-notes">${notes || '<li class="tray-note empty">The tray is empty. Be the first ♡</li>'}</ul>
      ${this.footer()}`;
  }

  protected wire(root: HTMLElement, slot: Slot) {
    this.wireCommon();
    // a note arrived while you're looking at the tray: it's read
    if (this.view === 'tray') this.markSeen();
    this.on('[data-go]', (el) => this.go(el.dataset.go as View));
    const fresh = root.querySelector<HTMLElement>('[data-slip].fresh');
    if (fresh) {
      this.slipNew = false;
      if (calm()) fresh.classList.remove('fresh');
      else
        animate(
          fresh,
          { transform: ['translateY(-70px) scale(0.3) rotate(-12deg)', 'translateY(0px) scale(1) rotate(-1.5deg)'], opacity: [0, 1] },
          { type: 'spring', bounce: 0.45, duration: 0.7 },
        );
    }
    this.on('[data-pull]', () => {
      const all = [...IDEAS, ...this.state!.ideas.map((i) => i.text)];
      let pick = all[Math.floor(Math.random() * all.length)];
      if (all.length > 1) while (pick === this.slip) pick = all[Math.floor(Math.random() * all.length)];
      if (this.pulling) return;
      const jar = root.querySelector<HTMLElement>('[data-jar]');
      const land = () => {
        this.pulling = false;
        this.slip = pick;
        this.slipNew = true;
        this.saidDone = false;
        if (this.live) this.render(true);
      };
      if (calm() || !jar) return land();
      this.pulling = true;
      // shake the jar (a little hop and a wobble), paper bits fly out, then the slip
      animate(jar, { rotate: [0, -16, 14, -12, 10, -6, 3, 0], y: [0, -8, 0, -8, 0, -4, 0, 0] }, { duration: 0.8, ease: 'easeInOut' });
      setTimeout(() => confetti(jar), 520);
      setTimeout(land, 780);
    });
    this.on('[data-did]', () => this.act(() => api.house.done(slot, this.slip!), () => (this.saidDone = true)));
    this.on('[data-ask]', (el) => {
      this.removing = el.dataset.ask!;
      this.render(true);
    });
    this.on('[data-remove-idea]', (el) =>
      this.act(() => api.house.removeIdea(slot, Number(el.dataset.removeIdea)), () => (this.removing = null)),
    );
    this.on('[data-undone]', (el) => this.act(() => api.house.undone(slot, Number(el.dataset.undone)), () => (this.removing = null)));
    const addIdea = () => {
      const input = root.querySelector<HTMLInputElement>('[data-keep="idea"]')!;
      const text = input.value.trim();
      if (!text) return input.focus();
      this.act(() => api.house.idea(slot, text), () => this.clearKept('idea'));
    };
    this.on('[data-add]', addIdea);
    root.querySelector<HTMLInputElement>('[data-keep="idea"]')?.addEventListener('keydown', (e) => e.key === 'Enter' && addIdea());
    this.on('[data-leave]', () => {
      const ta = root.querySelector<HTMLTextAreaElement>('[data-keep="note"]')!;
      const text = ta.value.trim();
      if (!text) return ta.focus();
      this.act(() => api.house.note(slot, text), () => this.clearKept('note'));
    });
  }
}

/** little paper slips that puff out of the top of the jar */
function confetti(jar: HTMLElement) {
  const r = jar.getBoundingClientRect();
  const colours = ['#ffd27a', '#ff9eb0', '#a8d8ff', '#c8f0b0', '#e2c8ff'];
  for (let i = 0; i < 7; i++) {
    const bit = document.createElement('i');
    bit.className = 'jar-bit';
    bit.style.left = `${r.left + r.width / 2 - 5}px`;
    bit.style.top = `${r.top + r.height * 0.2}px`;
    bit.style.background = colours[i % colours.length];
    document.body.appendChild(bit);
    const dx = (Math.random() - 0.5) * 150;
    const up = 50 + Math.random() * 60;
    animate(
      bit,
      { x: [0, dx * 0.6, dx], y: [0, -up, -up + 70], rotate: [0, (Math.random() - 0.5) * 540], opacity: [1, 1, 0] },
      { duration: 0.9, ease: 'easeOut' },
    ).then(() => bit.remove());
  }
}
