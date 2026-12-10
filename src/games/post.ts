// The post office: write letters to each other. Send one now, or seal it
// until a special day; until then the other one only sees the envelope.

import { api, type LettersState, type Slot } from '../net/api';
import { localDay } from '../shared/stories';
import { cap, emptyState, esc, SharedCard } from './base';

type Tab = 'mailbox' | 'write' | 'sent';

function niceDate(v: number | string) {
  const d =
    typeof v === 'number'
      ? new Date(v)
      : (() => {
          const [y, m, dd] = v.split('-').map(Number);
          return new Date(y, m - 1, dd);
        })();
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'long', day: 'numeric', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
}

const paragraphs = (t: string) =>
  t
    .split(/\n+/)
    .map((p) => `<p>${esc(p)}</p>`)
    .join('');

export class PostCard extends SharedCard<LettersState> {
  protected icon = '📮';
  protected title = 'The post office';
  protected pollMs = 8000;
  private tab: Tab = 'mailbox';
  private reading: number | null = null;
  private sealing = false;
  private sentNote = false;

  protected reset() {
    this.tab = (['mailbox', 'write', 'sent'] as const).find((t) => t === this.section) ?? 'mailbox';
    this.reading = null;
    this.sealing = false;
    this.sentNote = false;
  }
  protected extraKey() {
    return [this.tab, this.reading, this.sealing, this.sentNote];
  }
  protected load(slot: Slot) {
    return api.letters.get(slot, localDay());
  }

  private go(tab: Tab) {
    this.tab = tab;
    this.reading = null;
    this.error = '';
    this.sentNote = false;
    this.render(true);
    this.panels.el.scrollTop = 0;
  }

  protected html(s: LettersState) {
    const { them } = this.names();
    const waiting = s.inbox.filter((l) => !l.sealed && !l.opened).length;
    const tabs = `
      <div class="tabs nav">
        <button class="tab ${this.tab === 'mailbox' ? 'on' : ''}" data-tab="mailbox">Mailbox${waiting ? ` <span class="badge">${waiting}</span>` : ''}</button>
        <button class="tab ${this.tab === 'write' ? 'on' : ''}" data-tab="write">Write</button>
        <button class="tab ${this.tab === 'sent' ? 'on' : ''}" data-tab="sent">Sent</button>
      </div>`;
    let body = '';
    if (this.reading != null) {
      const l = s.inbox.find((x) => x.id === this.reading);
      body = l?.text
        ? `<button class="g-link lv-back" data-back>‹ Mailbox</button>
           <div class="letter"><p class="letter-date">${niceDate(l.created)}</p>${paragraphs(l.text)}<p class="letter-sign">— ${cap(them)}</p></div>`
        : '';
    } else if (this.tab === 'mailbox') {
      const items = s.inbox
        .map((l) => {
          if (l.sealed)
            return `<li class="env sealed"><span class="env-icon">🔒</span><span><b>Sealed letter</b><small>Opens on ${niceDate(l.openOn!)}</small></span></li>`;
          return `
            <li><button class="env ${l.opened ? '' : 'new'}" data-read="${l.id}">
              <span class="env-icon">${l.opened ? '✉️' : '💌'}</span>
              <span><b>${l.opened ? esc((l.text ?? '').slice(0, 40)) + ((l.text ?? '').length > 40 ? '…' : '') : `A letter from ${cap(them)}!`}</b>
              <small>${l.openOn ? `Sealed until ${niceDate(l.openOn)}` : niceDate(l.created)}${l.opened ? '' : ' · tap to open'}</small></span>
            </button></li>`;
        })
        .join('');
      body = items
        ? `<ul class="envs">${items}</ul>`
        : emptyState('📭', `No letters from ${cap(them)} yet. Why not write the first one?`, '<button class="btn primary" data-tab="write">Write a letter ✍️</button>');
    } else if (this.tab === 'write') {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      body = `
        <label class="g-field"><span>Dear ${them},</span>
          <textarea data-keep="letter" rows="9" maxlength="5000" placeholder="Write your letter…"></textarea></label>
        <div class="g-field"><span>When can ${them} open it?</span>
          <div class="lv-who">
            <button class="g-pill ${this.sealing ? '' : 'on'}" data-seal="0">Right away</button>
            <button class="g-pill ${this.sealing ? 'on' : ''}" data-seal="1">On a special day 🔒</button>
          </div>
          ${this.sealing ? `<input type="date" class="date-input" data-keep="open-on" min="${localDay(tomorrow)}" />` : ''}
        </div>
        <button class="btn primary" data-send>Send it 📮</button>`;
    } else {
      const items = s.sent
        .map(
          (l) => `
          <li><details data-id="sent-${l.id}">
            <summary class="env"><span class="env-icon">✉️</span>
              <span><b>${niceDate(l.created)}</b>
              <small>${l.opened ? 'Opened 💛' : l.openOn ? `Sealed until ${niceDate(l.openOn)}` : 'Not opened yet'}</small></span></summary>
            <div class="letter small">${paragraphs(l.text)}</div>
          </details></li>`,
        )
        .join('');
      body = `${this.sentNote ? '<p class="g-yes">📮 Sent! It\'s on its way.</p>' : ''}${items ? `<ul class="envs">${items}</ul>` : emptyState('✉️', 'Nothing sent yet.', '<button class="btn primary" data-tab="write">Write a letter ✍️</button>')}`;
    }
    return `
      ${this.head()}
      ${this.reading == null ? tabs : ''}
      ${this.errorHtml()}
      ${body}
      ${this.footer()}`;
  }

  protected wire(root: HTMLElement, slot: Slot) {
    this.wireCommon();
    this.on('[data-tab]', (el) => this.go(el.dataset.tab as Tab));
    this.on('[data-back]', () => this.go('mailbox'));
    this.on('[data-read]', (el) => {
      const id = Number(el.dataset.read);
      const l = this.state!.inbox.find((x) => x.id === id);
      const show = () => {
        this.reading = id;
        this.panels.el.scrollTop = 0;
      };
      if (l && !l.opened) {
        el.classList.add('opening');
        setTimeout(() => this.act(() => api.letters.open(slot, localDay(), id), show), 350);
      } else {
        show();
        this.render(true);
      }
    });
    this.on('[data-seal]', (el) => {
      this.sealing = el.dataset.seal === '1';
      this.render(true);
    });
    this.on('[data-send]', () => {
      const ta = root.querySelector<HTMLTextAreaElement>('[data-keep="letter"]')!;
      const text = ta.value.trim();
      if (!text) return ta.focus();
      let openOn: string | null = null;
      if (this.sealing) {
        openOn = root.querySelector<HTMLInputElement>('[data-keep="open-on"]')?.value || null;
        if (!openOn) return this.flash('Pick the day it can be opened 🙂');
      }
      this.act(
        () => api.letters.send(slot, localDay(), text, openOn),
        () => {
          this.clearKept('letter', 'open-on');
          this.sealing = false;
          this.tab = 'sent';
          this.sentNote = true;
        },
      );
    });
  }
}
