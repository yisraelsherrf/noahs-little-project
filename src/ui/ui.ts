// The thin layer of interface over the town: name sign, three buttons, the
// label that pops up over a tapped building, and the sheet you step into.

import { makeCanvas } from '../art/core';
import * as B from '../art/buildings';
import type { Town, PlaceId, PlaceInfo } from '../scene/town';
import type { View } from '../scene/view';
import type { PhaseSetting } from '../scene/lighting';
import { Ambience } from './sound';

// 12x12 pixel icons as rectangle lists: [x, y, w, h]
type R = Array<[number, number, number, number]>;
const ICON: Record<string, R> = {
  sun: [[5, 0, 2, 2], [5, 10, 2, 2], [0, 5, 2, 2], [10, 5, 2, 2], [1, 1, 2, 2], [9, 1, 2, 2], [1, 9, 2, 2], [9, 9, 2, 2], [4, 3, 4, 6], [3, 4, 6, 4]],
  moon: [[4, 1, 4, 1], [3, 2, 3, 1], [2, 3, 3, 6], [3, 9, 3, 1], [4, 10, 5, 1], [8, 9, 2, 1], [5, 9, 1, 0]],
  dusk: [[2, 6, 8, 1], [3, 5, 6, 1], [4, 4, 4, 1], [0, 8, 12, 1], [2, 10, 8, 1], [5, 1, 2, 2]],
  dawn: [[2, 7, 8, 1], [3, 6, 6, 1], [4, 5, 4, 1], [0, 9, 12, 1], [5, 1, 2, 2], [1, 3, 2, 1], [9, 3, 2, 1]],
  auto: [[3, 0, 6, 1], [1, 1, 2, 1], [9, 1, 2, 1], [0, 2, 1, 8], [11, 2, 1, 8], [1, 10, 2, 1], [9, 10, 2, 1], [3, 11, 6, 1], [5, 3, 2, 4], [7, 6, 2, 2]],
  soundOn: [[0, 4, 3, 4], [3, 3, 1, 6], [4, 2, 1, 8], [5, 1, 1, 10], [7, 4, 1, 4], [9, 2, 1, 8], [8, 3, 1, 1], [8, 8, 1, 1]],
  soundOff: [[0, 4, 3, 4], [3, 3, 1, 6], [4, 2, 1, 8], [5, 1, 1, 10], [7, 4, 1, 1], [8, 5, 1, 1], [9, 6, 1, 1], [10, 7, 1, 1], [10, 4, 1, 1], [9, 5, 1, 1], [8, 6, 1, 1], [7, 7, 1, 1]],
  book: [[1, 1, 4, 10], [7, 1, 4, 10], [5, 2, 2, 9], [0, 2, 1, 9], [11, 2, 1, 9]],
  close: [[1, 1, 2, 2], [3, 3, 2, 2], [5, 5, 2, 2], [7, 7, 2, 2], [9, 9, 2, 2], [9, 1, 2, 2], [7, 3, 2, 2], [3, 7, 2, 2], [1, 9, 2, 2]],
};

function icon(name: string): string {
  const rects = ICON[name].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('');
  return `<svg viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">${rects}</svg>`;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, html?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

const PHASE_ORDER: PhaseSetting[] = ['auto', 'day', 'dusk', 'night', 'dawn'];
const PHASE_LABEL: Record<PhaseSetting, string> = {
  auto: 'Light follows your clock',
  day: 'Daytime',
  dusk: 'Golden hour',
  night: 'Night',
  dawn: 'Early morning',
};

const ROOM_ICONS: Record<PlaceId, string[]> = {
  house: ['🫙', '💌', '📦'],
  cafe: ['🔒', '🤔', '🌙', '📝'],
  cinema: ['🎞️', '🎬', '🎟️'],
  post: ['🖼️', '🎁', '✉️'],
  arcade: ['🕹️', '🏆', '📜'],
  lighthouse: ['🧭', '🍾'],
};

const SPRITES: Record<PlaceId, () => B.Sprite> = {
  house: B.beachHouse, cafe: B.cafe, cinema: B.cinema, post: B.postOffice, arcade: B.arcade, lighthouse: B.lighthouse,
};

export class UI {
  private bubble = el('div', 'bubble px-frame');
  private toastEl = el('div', 'toast px-frame');
  private scrim = el('div', 'scrim');
  private sheet = el('div', 'sheet');
  private phaseBtn: HTMLButtonElement;
  private soundBtn: HTMLButtonElement;
  private current: { info: PlaceInfo } | null = null;
  private toastTimer = 0;
  private hintShown = false;
  private sound = new Ambience();

  constructor(private root: HTMLElement, private town: Town, private view: View) {
    const hud = el('div', 'hud');
    const sign = el('div', 'sign', `<span class="dot"></span><span>Our Little World</span>`);
    const buttons = el('div', 'hud-buttons');
    this.phaseBtn = this.button('auto', 'Time of day', () => this.cyclePhase());
    this.soundBtn = this.button('soundOff', 'Sound', () => this.toggleSound());
    const journal = this.button('book', 'Pocket journal', () => this.openJournal());
    journal.appendChild(el('span', 'badge'));
    buttons.append(this.phaseBtn, this.soundBtn, journal);
    hud.append(sign, buttons);
    root.append(hud, this.bubble, this.toastEl, this.scrim, this.sheet);

    this.scrim.addEventListener('click', () => this.closeSheet());
    view.onTap = (wx, wy) => this.tap(wx, wy);
    view.onMove = () => this.hideHint();

    setTimeout(() => this.toast('Drag to look around · tap a building', 6000), 900);
    this.hintShown = true;
  }

  private button(ic: string, label: string, fn: () => void) {
    const b = el('button', 'px-btn', icon(ic));
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.title = label;
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      fn();
    });
    return b;
  }

  private hideHint() {
    if (this.hintShown) {
      this.hintShown = false;
      this.toastEl.classList.remove('show');
    }
    this.positionBubble();
  }

  toast(msg: string, ms = 2200) {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('show'), ms);
  }

  private cyclePhase() {
    const l = this.town.lighting;
    const next = PHASE_ORDER[(PHASE_ORDER.indexOf(l.setting) + 1) % PHASE_ORDER.length];
    l.setting = next;
    const ic = next === 'auto' ? 'auto' : next === 'day' ? 'sun' : next === 'night' ? 'moon' : next;
    this.phaseBtn.innerHTML = icon(ic);
    this.toast(PHASE_LABEL[next]);
  }

  private toggleSound() {
    const on = this.sound.toggle();
    this.soundBtn.innerHTML = icon(on ? 'soundOn' : 'soundOff');
    this.toast(on ? 'Waves on' : 'Quiet');
  }

  private tap(wx: number, wy: number) {
    this.hideHint();
    const hit = this.town.hitTest(wx, wy);
    if (!hit) {
      this.closeBubble();
      return;
    }
    if (this.current?.info.id === hit.info.id) {
      this.openPlace(hit.info);
      return;
    }
    this.current = { info: hit.info };
    this.town.selected = hit.info.id;
    this.bubble.innerHTML = '';
    const h = el('h3', '', hit.info.name);
    const p = el('p', '', hit.info.tagline);
    const go = el('button', 'go', 'Step inside →');
    go.addEventListener('click', () => this.openPlace(hit.info));
    this.bubble.append(h, p, go);
    // make sure the label has room above the building
    const [, sy] = this.view.worldToScreen(hit.top[0], hit.top[1]);
    if (sy < 170) this.view.focus(hit.top[0], hit.top[1], 0.5, 0.42, 0.6);
    this.bubble.classList.add('show');
    this.positionBubble();
  }

  positionBubble() {
    if (!this.current) return;
    const [x, y] = this.town.placeTop(this.current.info.id);
    const [sx, sy] = this.view.worldToScreen(x, y);
    const half = 120;
    const cx = Math.min(Math.max(sx, half + 8), innerWidth - half - 8);
    this.bubble.style.left = `${cx}px`;
    this.bubble.style.top = `${sy + 4}px`;
  }

  private closeBubble() {
    this.current = null;
    this.town.selected = null;
    this.bubble.classList.remove('show');
  }

  private openPlace(info: PlaceInfo) {
    this.closeBubble();
    const sprite = SPRITES[info.id]();
    const scale = Math.max(2, Math.min(4, Math.floor(140 / sprite.img.height)));
    const [c, g] = makeCanvas(sprite.img.width * scale, sprite.img.height * scale);
    g.imageSmoothingEnabled = false;
    g.drawImage(sprite.img, 0, 0, c.width, c.height);
    c.style.width = `${c.width}px`;
    c.style.height = `${c.height}px`;

    this.sheet.innerHTML = '';
    const head = el('div', 'sheet-head');
    head.appendChild(c);
    const close = this.button('close', 'Close', () => this.closeSheet());
    close.classList.add('sheet-close');
    head.appendChild(close);
    const body = el('div', 'sheet-body');
    body.append(el('h2', '', info.name), el('p', 'sub', info.tagline));
    info.rooms.forEach((r, i) => {
      const row = el('div', 'room');
      row.append(el('div', 'ico', ROOM_ICONS[info.id][i] ?? '✦'));
      const txt = el('div');
      txt.append(el('b', '', r.name), el('span', '', r.detail));
      row.append(txt, el('span', 'chip', 'Soon'));
      body.append(row);
    });
    this.sheet.append(head, body);
    this.scrim.classList.add('show');
    this.sheet.classList.add('show');
  }

  private openJournal() {
    this.closeBubble();
    this.sheet.innerHTML = '';
    const head = el('div', 'sheet-head');
    const [c, g] = makeCanvas(48, 40);
    // a little open book
    g.fillStyle = '#2b2438'; g.fillRect(4, 6, 40, 30);
    g.fillStyle = '#fbf3e1'; g.fillRect(6, 8, 17, 26); g.fillRect(25, 8, 17, 26);
    g.fillStyle = '#e6d2a8'; for (let y = 12; y < 32; y += 4) { g.fillRect(8, y, 13, 1); g.fillRect(27, y, 13, 1); }
    g.fillStyle = '#ef7aa7'; g.fillRect(36, 4, 3, 10);
    const s = 3;
    const [big, bg] = makeCanvas(48 * s, 40 * s);
    bg.imageSmoothingEnabled = false;
    bg.drawImage(c, 0, 0, big.width, big.height);
    big.style.width = `${big.width}px`;
    head.appendChild(big);
    const close = this.button('close', 'Close', () => this.closeSheet());
    close.classList.add('sheet-close');
    head.appendChild(close);
    const body = el('div', 'sheet-body');
    body.append(el('h2', '', 'Pocket journal'), el('p', 'sub', 'Everything new around town, in one place.'));
    const rows: Array<[string, string, string]> = [
      ['✨', "What's new", 'Letters, answers and turns waiting for you.'],
      ['🗓️', 'Our plans', 'Dates and adventures coming up.'],
      ['🎲', 'Games in progress', 'Whose turn it is.'],
      ['⭐', 'Favorites', 'The moments you starred.'],
      ['🧭', 'Town guide', 'Take the welcome tour again.'],
    ];
    for (const [ic, name, detail] of rows) {
      const row = el('div', 'room');
      row.append(el('div', 'ico', ic));
      const txt = el('div');
      txt.append(el('b', '', name), el('span', '', detail));
      row.append(txt, el('span', 'chip', 'Soon'));
      body.append(row);
    }
    this.sheet.append(head, body);
    this.scrim.classList.add('show');
    this.sheet.classList.add('show');
  }

  private closeSheet() {
    this.scrim.classList.remove('show');
    this.sheet.classList.remove('show');
  }
}
