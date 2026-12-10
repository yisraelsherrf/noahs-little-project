// The cozy pop-up card that every place and game opens in: a sheet that
// slides up from the bottom like on an iPhone. Swipe it down, tap outside it
// or tap ✕ to close.

import { sound } from './sound';
import { holdOff, springIn, springOut } from './motion';

export class Panels {
  private wrap: HTMLDivElement;
  private card: HTMLDivElement;
  /** what had focus before the sheet came up, to hand it back after */
  private opener: HTMLElement | null = null;
  private emptyLater = 0;
  onClose: () => void = () => {};

  constructor(parent: HTMLElement) {
    this.wrap = document.createElement('div');
    this.wrap.className = 'sheet-wrap';
    this.card = document.createElement('div');
    this.card.className = 'sheet';
    this.card.setAttribute('role', 'dialog');
    this.card.setAttribute('aria-modal', 'true');
    this.card.tabIndex = -1;
    this.wrap.appendChild(this.card);
    parent.appendChild(this.wrap);
    this.wrap.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (e.target === this.wrap) this.close();
    });
    addEventListener('keydown', (e) => e.key === 'Escape' && this.isOpen && this.close());
    this.swipeToClose();
    // a card tall enough to reach the top bar: the chat button steps aside while it's open
    new ResizeObserver(this.tall).observe(this.card);
    addEventListener('resize', this.tall);
  }

  /** the card element, for screens that update themselves while open */
  get el() {
    return this.card;
  }

  get isOpen() {
    return this.wrap.classList.contains('show');
  }

  /** Show a card with this content. */
  open(html: string) {
    clearTimeout(this.emptyLater);
    const was = this.isOpen;
    this.card.innerHTML = `<div class="sheet-grab" aria-hidden="true"></div><button class="sheet-close" aria-label="Close">✕</button>${html}`;
    this.card.querySelector('.sheet-close')!.addEventListener('click', () => this.close());
    if (!was) {
      sound.play('open');
      this.card.style.transform = '';
      this.card.scrollTop = 0;
      const a = document.activeElement as HTMLElement | null;
      this.opener = a && a !== document.body && !this.card.contains(a) ? a : null;
    }
    this.wrap.style.removeProperty('--fade');
    this.wrap.classList.add('show');
    document.documentElement.classList.add('sheet-up');
    this.tall();
    // a fresh card springs up from below, once: if it opens on a loading screen,
    // it waits (out of sight, briefly) for its real content, so it doesn't rise
    // short and then grow taller a moment later
    if (!was) this.rise();
    this.label();
    // screen readers and keyboards start inside the sheet
    if (!was) this.card.focus({ preventScroll: true });
  }

  private tall = () =>
    document.documentElement.classList.toggle('sheet-tall', this.isOpen && this.card.offsetHeight > innerHeight - 120);

  private rising = 0;
  private rise() {
    const n = ++this.rising;
    holdOff(this.card, { y: innerHeight });
    const loading = () => !!this.card.querySelector('.g-dots');
    let mo: MutationObserver | null = null;
    let wait = 0;
    const go = () => {
      mo?.disconnect();
      clearTimeout(wait);
      if (n !== this.rising || !this.isOpen) return;
      this.rising++;
      springIn(this.card, { y: this.card.offsetHeight || innerHeight });
    };
    // the card's content is drawn just after this (in the same moment), so look a tick later
    queueMicrotask(() => {
      if (!loading()) return go();
      mo = new MutationObserver(() => !loading() && go());
      mo.observe(this.card, { childList: true, subtree: true });
      wait = window.setTimeout(go, 650);
    });
  }

  /** the sheet is named by its heading (call again when the heading changes) */
  label() {
    const h = this.card.querySelector('h2');
    if (!h) return this.card.removeAttribute('aria-labelledby');
    h.id ||= 'sheet-title';
    this.card.setAttribute('aria-labelledby', h.id);
  }

  close() {
    if (!this.isOpen) return;
    sound.play('close');
    const pulled = this.card.classList.contains('dragging');
    this.card.classList.remove('dragging');
    if (pulled) this.card.style.transition = '';
    this.card.style.transform = '';
    this.wrap.style.removeProperty('--fade');
    this.wrap.classList.remove('show');
    this.rising++;
    // it glides away (a card already being pulled down just carries on with the slide)
    if (!pulled) springOut(this.card, { y: (this.card.offsetHeight || innerHeight) + 20 });
    document.documentElement.classList.remove('sheet-up', 'sheet-tall');
    (document.activeElement as HTMLElement | null)?.blur?.();
    const back = this.opener;
    this.opener = null;
    this.onClose();
    if (back?.isConnected) back.focus({ preventScroll: true });
    // once it has slid away, empty it, so games and timers inside it stop
    clearTimeout(this.emptyLater);
    this.emptyLater = window.setTimeout(() => {
      if (!this.isOpen) this.card.innerHTML = '';
    }, 520);
  }

  /** pull the sheet down from the top to put it away */
  private swipeToClose() {
    const card = this.card;
    let startY = 0;
    let dy = 0;
    let can = false;
    let dragging = false;
    let lastY = 0;
    let lastT = 0;
    let v = 0;
    card.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) return (can = false);
        const t = e.target as HTMLElement;
        // games and boxes you type in keep their own touches
        can = card.scrollTop <= 0 && !t.closest('input, textarea, select, canvas, [data-nodrag]') && !ownsTouch(t, card);
        startY = lastY = e.touches[0].clientY;
        lastT = performance.now();
        dragging = false;
        dy = v = 0;
      },
      { passive: true },
    );
    card.addEventListener(
      'touchmove',
      (e) => {
        if (!can) return;
        const y = e.touches[0].clientY;
        const d = y - startY;
        if (!dragging) {
          if (d < -4 || card.scrollTop > 0) return (can = false);
          if (d < 8) return;
          dragging = true;
          startY = y;
          card.classList.add('dragging');
        }
        e.preventDefault();
        const now = performance.now();
        v = (y - lastY) / Math.max(1, now - lastT);
        lastY = y;
        lastT = now;
        dy = Math.max(0, y - startY);
        card.style.transform = `translate3d(0, ${dy}px, 0)`;
        this.wrap.style.setProperty('--fade', (1 - Math.min(1, dy / card.offsetHeight) * 0.9).toFixed(3));
      },
      { passive: false },
    );
    const end = () => {
      if (!dragging) return;
      dragging = false;
      // a quick flick down, or pulled a good way: put it away; otherwise spring back
      if (v > 0.5 || dy > Math.min(160, card.offsetHeight * 0.33)) this.close();
      else {
        card.classList.remove('dragging');
        card.style.transform = '';
        this.wrap.style.removeProperty('--fade');
      }
    };
    card.addEventListener('touchend', end);
    card.addEventListener('touchcancel', end);
  }
}

/** something you drag inside a game (a joystick, a ship, a ball) says so with touch-action: none */
function ownsTouch(el: HTMLElement | null, stop: HTMLElement) {
  for (; el && el !== stop; el = el.parentElement) if (getComputedStyle(el).touchAction === 'none') return true;
  return false;
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
