// A little chat for the two of you, always one tap away: a tab on the left
// edge of the screen, above everything else, so you can talk while playing
// or doing anything in town. The tab wears a green dot while the other one
// is in the app too, and a count when there's something unread.
//
// It opens as a floating card from the top, so the bottom of whatever you were
// doing (a game's buttons, your rack of tiles) stays where you can reach it.
// A message that comes in while it's closed drops down as a little banner you
// can answer right there, without opening anything.

import { api, ApiError, type ChatMsg, type ChatState, type HereState, me, partnerOf } from '../net/api';
import { esc } from '../games/base';
import { faceUrl } from './faces';
import { springIn, springOut } from './motion';
import './chat.css';

const QUICK = ['❤️', '😂', '🥰', '😘', '🥺', '😍', '👍', '🔥', '🎉', '😭'];
const MORE = [
  '😀', '😁', '😆', '😅', '🤣', '😊', '😇', '🙂', '😉', '😌', '😋', '😛', '😜', '🤪', '😎', '🤩', '🥳', '😏',
  '😴', '🤤', '😳', '🥹', '😢', '😤', '😡', '🤯', '😱', '🤗', '🤭', '🫣', '🤔', '🙄', '😬', '🫠', '😮‍💨', '🤒',
  '💕', '💖', '💗', '💓', '💞', '💘', '💝', '🧡', '💛', '💚', '💙', '💜', '🤍', '💋', '🌹', '🌸', '✨', '⭐',
  '🙌', '👏', '🙏', '💪', '🤞', '✌️', '👋', '🤝', '👀', '💯', '☕', '🍕', '🍿', '🎮', '🏆', '🎲', '🐶', '🌙',
];
const STATUS_MS = 12_000;
const STATUS_HERE_MS = 5_000;
const OPEN_MS = 3_000;
/** a message all emoji (up to three) is shown big, without a bubble */
const bigEmoji = (t: string) => /^(\p{Extended_Pictographic}|\p{Emoji_Component}|‍|️|\s){1,24}$/u.test(t) && [...t.replace(/\s/g, '')].length <= 8 && !/[0-9#*]/.test(t);

const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const when = (at: number) => {
  const d = new Date(at);
  const today = new Date();
  const y = new Date(Date.now() - 86400_000);
  const day = d.toDateString() === today.toDateString() ? 'Today' : d.toDateString() === y.toDateString() ? 'Yesterday' : d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  return `${day} ${time(at)}`;
};
const ago = (at: number) => {
  const m = Math.max(1, Math.round((Date.now() - at) / 60_000));
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
};

export class ChatBox {
  private tab: HTMLButtonElement;
  private drawer: HTMLDivElement;
  private list: HTMLDivElement;
  private input: HTMLTextAreaElement;
  private head: HTMLDivElement;
  private picker: HTMLDivElement;
  private peek: HTMLDivElement;
  private banner: HTMLDivElement;
  private msgs: ChatMsg[] = [];
  private status: HereState | null = null;
  private theirRead = 0;
  private open = false;
  private timer = 0;
  private sending = false;
  private wasHere: boolean | null = null;
  private lastShown = 0;
  private bannerTimer = 0;

  constructor() {
    this.tab = document.createElement('button');
    this.tab.className = 'ch-tab';
    this.tab.setAttribute('aria-label', 'Chat');
    this.tab.innerHTML = '<span class="ch-ico">💬</span><i class="ch-dot"></i><b class="ch-count"></b>';
    this.tab.addEventListener('click', () => (this.open ? this.close() : this.show()));

    // "they just came in": a small pill by the tab
    this.peek = document.createElement('div');
    this.peek.className = 'ch-peek';

    // a message while the chat is closed: a banner you can answer from
    this.banner = document.createElement('div');
    this.banner.className = 'ch-banner';
    this.banner.setAttribute('role', 'alert');

    this.drawer = document.createElement('div');
    this.drawer.className = 'ch-drawer';
    this.drawer.setAttribute('role', 'dialog');
    this.drawer.setAttribute('aria-label', 'Chat');
    this.drawer.innerHTML = `
      <div class="ch-head"></div>
      <div class="ch-list" aria-live="polite"></div>
      <div class="ch-quick">${QUICK.map((e) => `<button type="button" data-emo="${e}">${e}</button>`).join('')}</div>
      <div class="ch-picker" hidden>${MORE.map((e) => `<button type="button" data-emo="${e}">${e}</button>`).join('')}</div>
      <form class="ch-form">
        <button type="button" class="ch-emo-btn" aria-label="More emoji">😊</button>
        <textarea rows="1" maxlength="1000" placeholder="Message" enterkeyhint="send"></textarea>
        <button class="ch-send" aria-label="Send" disabled><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </form>`;
    this.head = this.drawer.querySelector('.ch-head')!;
    this.list = this.drawer.querySelector('.ch-list')!;
    this.input = this.drawer.querySelector('textarea')!;
    this.picker = this.drawer.querySelector('.ch-picker')!;
    this.drawer.querySelector('form')!.addEventListener('submit', (e) => {
      e.preventDefault();
      this.send(this.input.value);
    });
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.send(this.input.value);
      }
    });
    this.input.addEventListener('input', () => this.grow());
    this.drawer.querySelector('.ch-emo-btn')!.addEventListener('click', () => {
      this.picker.hidden = !this.picker.hidden;
      this.drawer.classList.toggle('picking', !this.picker.hidden);
    });
    // an emoji goes into what you're writing, where the cursor is
    this.drawer.querySelectorAll<HTMLButtonElement>('[data-emo]').forEach((b) =>
      b.addEventListener('click', () => {
        const e = b.dataset.emo!;
        const i = this.input.selectionStart ?? this.input.value.length;
        const j = this.input.selectionEnd ?? i;
        this.input.value = this.input.value.slice(0, i) + e + this.input.value.slice(j);
        this.input.setSelectionRange(i + e.length, i + e.length);
        this.grow();
      }),
    );
    // taps inside the chat stay inside the chat (the town underneath mustn't pan)
    for (const el of [this.drawer, this.tab, this.peek, this.banner]) el.addEventListener('pointerdown', (e) => e.stopPropagation());

    document.body.append(this.tab, this.peek, this.banner, this.drawer);
    // when the keyboard comes up, the chat fills the space above it (header in view, typing box on the keys)
    // when the keyboard comes up, iPhone slides the page up under it. The chat follows what's
    // actually on screen: its top stays just under the clock and its typing box sits on the keys.
    const vv = window.visualViewport;
    let typing = false;
    const fit = () => {
      if (!vv) return;
      const keys = typing || innerHeight - vv.height > 120;
      const top = keys ? `calc(${vv.offsetTop}px + env(safe-area-inset-top) + 8px)` : '';
      for (const el of [this.drawer, this.banner]) el.style.top = top;
      this.drawer.style.height = keys ? `min(540px, calc(${vv.height}px - env(safe-area-inset-top) - 16px))` : '';
      this.drawer.classList.toggle('keys', keys);
      if (keys && this.open) this.list.scrollTop = this.list.scrollHeight;
      // iPhone may have nudged the whole page up to make room: put it back, the chat is already in view
      if (typing && (window.scrollY || document.documentElement.scrollTop || document.body.scrollTop)) {
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = document.body.scrollTop = 0;
      }
    };
    // follow the keyboard while it slides in (it reports its size in steps)
    const settle = () => [0, 120, 300, 500, 800].forEach((ms) => setTimeout(fit, ms));
    for (const el of [this.drawer, this.banner]) {
      el.addEventListener('focusin', (e) => {
        if (!(e.target as HTMLElement).matches('textarea, input')) return;
        typing = true;
        settle();
      });
      el.addEventListener('focusout', () => {
        typing = false;
        settle();
      });
    }
    vv?.addEventListener('resize', fit);
    vv?.addEventListener('scroll', fit);
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && this.tick());
    this.tick();
    if (new URLSearchParams(location.search).get('chat')) this.show();
  }

  /** the other one's name, ready to show */
  private get their() {
    const m = me();
    const n = m && this.status?.people[partnerOf(m)];
    return n ? esc(n) : 'Your person';
  }

  /** their little round picture: their character's face, or their first letter */
  private face(cls = '') {
    const m = me();
    const look = m ? this.status?.looks?.[partnerOf(m)] : null;
    return look
      ? `<span class="ch-face ${cls}"><img src="${faceUrl(look, partnerOf(m!))}" alt=""></span>`
      : `<span class="ch-face ch-letter ${cls}">${this.their.slice(0, 1)}</span>`;
  }

  /** check in now and then: say you're here, and see if they are */
  private async tick() {
    window.clearTimeout(this.timer);
    const slot = me();
    this.tab.hidden = !slot;
    if (slot && document.visibilityState === 'visible') {
      try {
        if (this.open) this.take(await api.chat.get(slot, this.msgs.at(-1)?.id ?? 0), true);
        else this.take(await api.here(slot), false);
      } catch {
        /* offline for a moment: try again next time */
      }
    }
    this.timer = window.setTimeout(() => this.tick(), this.open ? OPEN_MS : this.status?.here ? STATUS_HERE_MS : STATUS_MS);
  }

  private take(s: HereState | ChatState, full: boolean) {
    this.status = s;
    // they just came in: say so, softly
    if (this.wasHere === false && s.here && !this.open) this.pill(`🟢 ${this.their} just came in`);
    this.wasHere = s.here;
    if (full && 'messages' in s) {
      const known = new Set(this.msgs.map((m) => m.id));
      const fresh = s.messages.filter((m) => !known.has(m.id));
      if (fresh.length || !this.msgs.length || s.theirRead !== this.theirRead) {
        this.msgs = [...this.msgs, ...fresh].slice(-200);
        this.theirRead = s.theirRead;
        this.draw(fresh.length > 0 || !known.size);
      }
      if (s.last) this.lastShown = Math.max(this.lastShown, s.last.id);
    } else if (s.unread && s.last && s.last.id > this.lastShown) {
      // something new while the chat is closed: drop the banner down
      this.lastShown = s.last.id;
      this.showBanner(s.last.text, s.unread);
    }
    this.tab.classList.toggle('here', s.here);
    const count = this.open ? 0 : s.unread;
    this.tab.querySelector<HTMLElement>('.ch-count')!.textContent = count ? String(Math.min(count, 99)) : '';
    this.tab.classList.toggle('unread', !!count);
    this.drawHead();
  }

  private pill(html: string) {
    this.peek.innerHTML = html;
    this.peek.classList.add('show');
    window.clearTimeout(Number(this.peek.dataset.t ?? 0));
    this.peek.dataset.t = String(window.setTimeout(() => this.peek.classList.remove('show'), 4000));
  }

  // ---------- the banner: answer without opening the chat ----------

  private showBanner(text: string, unread: number) {
    if (this.open) return;
    const typing = this.banner.classList.contains('show') && this.banner.querySelector<HTMLInputElement>('input')?.value;
    if (typing) {
      // they wrote again while you're answering: just update what they said
      this.banner.querySelector('.ch-b-text')!.textContent = text;
      return;
    }
    this.banner.innerHTML = `
      <div class="ch-b-top" data-b-open>
        ${this.face('small')}
        <div class="ch-b-who"><b>${this.their}</b><span>${unread > 1 ? `${unread} new messages` : 'now'}</span></div>
        <button class="ch-b-x" data-b-x aria-label="Dismiss">✕</button>
      </div>
      <p class="ch-b-text" data-b-open></p>
      <form class="ch-b-form">
        <input type="text" maxlength="1000" placeholder="Reply…" enterkeyhint="send" autocomplete="off">
        <button class="ch-send" aria-label="Send reply"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </form>
      <div class="ch-b-quick">${['❤️', '😂', '🥰', '👍', '😘'].map((e) => `<button type="button" data-b-emo="${e}" aria-label="Send ${e}">${e}</button>`).join('')}</div>`;
    this.banner.querySelector('.ch-b-text')!.textContent = text;
    const input = this.banner.querySelector('input')!;
    this.banner.querySelectorAll('[data-b-open]').forEach((el) => el.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('[data-b-x]')) return;
      this.hideBanner();
      this.show();
    }));
    this.banner.querySelector('[data-b-x]')!.addEventListener('click', () => this.hideBanner());
    this.banner.querySelector('form')!.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!input.value.trim()) return input.focus();
      if (await this.send(input.value)) this.sentFromBanner();
    });
    this.banner.querySelectorAll<HTMLButtonElement>('[data-b-emo]').forEach((b) =>
      b.addEventListener('click', async () => {
        if (await this.send(b.dataset.bEmo!)) this.sentFromBanner();
      }),
    );
    // it stays while you're answering, and slips away on its own otherwise
    input.addEventListener('focus', () => window.clearTimeout(this.bannerTimer));
    input.addEventListener('blur', () => !input.value && this.later());
    // a swipe up puts it away
    let y0 = 0;
    this.banner.ontouchstart = (e) => (y0 = e.touches[0].clientY);
    this.banner.ontouchmove = (e) => {
      if (e.touches[0].clientY - y0 < -30) this.hideBanner();
    };
    this.banner.classList.add('show');
    springIn(this.banner, { y: -(this.banner.offsetHeight + 30), scale: 0.96 });
    this.later();
  }
  private later() {
    window.clearTimeout(this.bannerTimer);
    this.bannerTimer = window.setTimeout(() => this.hideBanner(), 9000);
  }
  private sentFromBanner() {
    this.banner.querySelector('.ch-b-form')!.innerHTML = '<p class="ch-b-sent">Sent ✓</p>';
    window.clearTimeout(this.bannerTimer);
    this.bannerTimer = window.setTimeout(() => this.hideBanner(), 1100);
  }
  private hideBanner() {
    window.clearTimeout(this.bannerTimer);
    (document.activeElement as HTMLElement | null)?.closest('.ch-banner') && (document.activeElement as HTMLElement).blur();
    if (!this.banner.classList.contains('show')) return;
    this.banner.classList.remove('show');
    springOut(this.banner, { y: -(this.banner.offsetHeight + 30), scale: 0.96 });
  }

  // ---------- the open chat ----------

  private drawHead() {
    const s = this.status;
    const where = !s ? '' : s.here ? '<span class="ch-on">Here now</span>' : s.seen ? `<span>Last here ${ago(s.seen)}</span>` : '<span>Not here yet</span>';
    this.head.innerHTML = `${this.face(s?.here ? 'live' : '')}<div><b>${this.their}</b>${where}</div><button class="ch-x" aria-label="Close chat">✕</button>`;
    this.head.querySelector('.ch-x')!.addEventListener('click', () => this.close());
  }

  private draw(scroll: boolean) {
    const mine = me();
    const nearBottom = this.list.scrollHeight - this.list.scrollTop - this.list.clientHeight < 80;
    const myLast = [...this.msgs].reverse().find((m) => m.by === mine);
    let html = '';
    this.msgs.forEach((m, i) => {
      const prev = this.msgs[i - 1];
      const next = this.msgs[i + 1];
      // a time between messages only when a while has passed
      if (!prev || m.at - prev.at > 15 * 60_000) html += `<p class="ch-time">${when(m.at)}</p>`;
      const first = !prev || prev.by !== m.by || m.at - prev.at > 15 * 60_000;
      const last = !next || next.by !== m.by || next.at - m.at > 15 * 60_000;
      const big = bigEmoji(m.text);
      html += `<div class="ch-msg ${m.by === mine ? 'me' : ''} ${first ? 'first' : ''} ${last ? 'last' : ''} ${big ? 'big' : ''}" title="${time(m.at)}"><p>${esc(m.text).replace(/\n/g, '<br>')}</p></div>`;
      if (m === myLast && this.theirRead >= m.id) html += '<small class="ch-seen">Seen</small>';
    });
    this.list.innerHTML = html || `<div class="ch-empty">${this.face('big')}<p>Say hi to ${this.their} 👋</p><small>${this.their} gets a notification if they're not in the app.</small></div>`;
    if (scroll || nearBottom) this.list.scrollTop = this.list.scrollHeight;
  }

  private grow() {
    this.input.style.height = 'auto';
    this.input.style.height = `${Math.min(110, this.input.scrollHeight)}px`;
    this.drawer.querySelector<HTMLButtonElement>('.ch-send')!.disabled = !this.input.value.trim();
  }

  /** send a message; true when it went */
  private async send(raw: string) {
    const slot = me();
    const text = raw.trim();
    if (!slot || !text || this.sending) return false;
    this.sending = true;
    try {
      const s = await api.chat.send(slot, text, this.msgs.at(-1)?.id ?? 0);
      if (this.open) {
        this.input.value = '';
        this.grow();
      }
      this.take(s, true);
      this.list.scrollTop = this.list.scrollHeight;
      return true;
    } catch (e) {
      this.pill(e instanceof ApiError ? esc(e.message) : "Couldn't send that. Try again?");
      return false;
    } finally {
      this.sending = false;
    }
  }

  show() {
    if (!me()) return;
    this.open = true;
    this.hideBanner();
    this.peek.classList.remove('show');
    this.drawer.classList.add('open');
    springIn(this.drawer, { y: -(this.drawer.offsetHeight + 40) });
    this.tab.classList.add('on');
    this.draw(true);
    this.drawHead();
    this.tick();
  }

  close() {
    this.open = false;
    this.input.blur();
    this.picker.hidden = true;
    this.drawer.classList.remove('open', 'picking');
    springOut(this.drawer, { y: -(this.drawer.offsetHeight + 40) });
    this.tab.classList.remove('on');
    this.tick();
  }
}
