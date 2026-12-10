// A little chat for the two of you, always one tap away: a tab on the left
// edge of the screen, above everything else, so you can talk while playing
// or doing anything in town. The tab wears a green dot while the other one
// is in the app too, and a count when there's something unread.
//
// It opens as a drawer from the top, so the bottom of whatever you were doing
// (a game's buttons, your rack of tiles) stays where you can reach it.

import { api, ApiError, type ChatMsg, type ChatState, type HereState, me, partnerOf } from '../net/api';
import { esc } from '../games/base';
import './chat.css';

const STATUS_MS = 10_000;
const OPEN_MS = 3_000;

const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const day = (at: number) => {
  const d = new Date(at);
  const today = new Date();
  const y = new Date(Date.now() - 86400_000);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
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
  private peek: HTMLDivElement;
  private msgs: ChatMsg[] = [];
  private status: HereState | null = null;
  private theirRead = 0;
  private open = false;
  private timer = 0;
  private sending = false;
  private wasHere: boolean | null = null;
  private lastPeek = 0;

  constructor() {
    this.tab = document.createElement('button');
    this.tab.className = 'ch-tab';
    this.tab.setAttribute('aria-label', 'Chat');
    this.tab.innerHTML = '<span class="ch-ico">💬</span><i class="ch-dot"></i><b class="ch-count"></b>';
    this.tab.addEventListener('click', () => (this.open ? this.close() : this.show()));

    this.peek = document.createElement('div');
    this.peek.className = 'ch-peek';
    this.peek.addEventListener('click', () => this.show());

    this.drawer = document.createElement('div');
    this.drawer.className = 'ch-drawer';
    this.drawer.setAttribute('role', 'dialog');
    this.drawer.setAttribute('aria-label', 'Chat');
    this.drawer.innerHTML = `
      <div class="ch-head"></div>
      <div class="ch-list" aria-live="polite"></div>
      <form class="ch-form"><textarea rows="1" maxlength="1000" placeholder="Say something…" enterkeyhint="send"></textarea><button class="ch-send" aria-label="Send">➤</button></form>`;
    this.head = this.drawer.querySelector('.ch-head')!;
    this.list = this.drawer.querySelector('.ch-list')!;
    this.input = this.drawer.querySelector('textarea')!;
    this.drawer.querySelector('form')!.addEventListener('submit', (e) => {
      e.preventDefault();
      this.send();
    });
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.send();
      }
    });
    this.input.addEventListener('input', () => this.grow());
    // taps inside the chat stay inside the chat (the town underneath mustn't pan)
    for (const el of [this.drawer, this.tab, this.peek]) el.addEventListener('pointerdown', (e) => e.stopPropagation());

    document.body.append(this.tab, this.peek, this.drawer);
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
    this.timer = window.setTimeout(() => this.tick(), this.open ? OPEN_MS : STATUS_MS);
  }

  private take(s: HereState | ChatState, full: boolean) {
    this.status = s;
    // they just came in: say so, softly
    if (this.wasHere === false && s.here) this.toast(`🟢 ${this.their} just came in`);
    this.wasHere = s.here;
    if (full && 'messages' in s) {
      const known = new Set(this.msgs.map((m) => m.id));
      const fresh = s.messages.filter((m) => !known.has(m.id));
      if (fresh.length || !this.msgs.length) {
        this.msgs = [...this.msgs, ...fresh].slice(-200);
        this.draw(true);
      }
      if (s.theirRead !== this.theirRead) {
        this.theirRead = s.theirRead;
        this.draw(false);
      }
    } else if (s.unread && s.last && s.last.id > this.lastPeek) {
      // something new while the chat is closed: a little bubble by the tab
      this.lastPeek = s.last.id;
      this.toast(`<b>${this.their}:</b> ${esc(s.last.text)}`);
    }
    this.tab.classList.toggle('here', s.here);
    const count = this.open ? 0 : s.unread;
    const c = this.tab.querySelector<HTMLElement>('.ch-count')!;
    c.textContent = count ? String(Math.min(count, 99)) : '';
    this.tab.classList.toggle('unread', !!count);
    this.drawHead();
  }

  private toast(html: string) {
    if (this.open) return;
    this.peek.innerHTML = html;
    this.peek.classList.add('show');
    window.clearTimeout(Number(this.peek.dataset.t ?? 0));
    this.peek.dataset.t = String(window.setTimeout(() => this.peek.classList.remove('show'), 4500));
  }

  private drawHead() {
    const s = this.status;
    const where = !s ? '' : s.here ? '<span class="ch-on">🟢 Here now</span>' : s.seen ? `<span>Last here ${ago(s.seen)}</span>` : '';
    this.head.innerHTML = `<div><b>${this.their}</b>${where}</div><button class="ch-x" aria-label="Close chat">✕</button>`;
    this.head.querySelector('.ch-x')!.addEventListener('click', () => this.close());
  }

  private draw(scroll: boolean) {
    const mine = me();
    const nearBottom = this.list.scrollHeight - this.list.scrollTop - this.list.clientHeight < 80;
    let lastDay = '';
    const myLast = [...this.msgs].reverse().find((m) => m.by === mine);
    const html = this.msgs
      .map((m) => {
        const d = day(m.at);
        const sep = d !== lastDay ? `<p class="ch-day">${d}</p>` : '';
        lastDay = d;
        const seen = m === myLast && this.theirRead >= m.id ? '<small class="ch-seen">Seen</small>' : '';
        return `${sep}<div class="ch-msg ${m.by === mine ? 'me' : ''}"><p>${esc(m.text).replace(/\n/g, '<br>')}</p><small>${time(m.at)}</small></div>${seen}`;
      })
      .join('');
    this.list.innerHTML = html || `<p class="ch-empty">Say hi to ${this.their} 👋<br><small>Messages stay here, and ${this.their} gets a notification if they're not in the app.</small></p>`;
    if (scroll || nearBottom) this.list.scrollTop = this.list.scrollHeight;
  }

  private grow() {
    this.input.style.height = 'auto';
    this.input.style.height = `${Math.min(110, this.input.scrollHeight)}px`;
  }

  private async send() {
    const slot = me();
    const text = this.input.value.trim();
    if (!slot || !text || this.sending) return;
    this.sending = true;
    try {
      const s = await api.chat.send(slot, text, this.msgs.at(-1)?.id ?? 0);
      this.input.value = '';
      this.grow();
      this.take(s, true);
      this.list.scrollTop = this.list.scrollHeight;
    } catch (e) {
      this.toast(e instanceof ApiError ? esc(e.message) : "Couldn't send that. Try again?");
    } finally {
      this.sending = false;
    }
  }

  show() {
    if (!me()) return;
    this.open = true;
    this.peek.classList.remove('show');
    this.drawer.classList.add('open');
    this.tab.classList.add('on');
    this.draw(true);
    this.drawHead();
    this.tick();
  }

  close() {
    this.open = false;
    this.input.blur();
    this.drawer.classList.remove('open');
    this.tab.classList.remove('on');
    this.tick();
  }
}
