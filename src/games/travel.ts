// The seaplane dock: the departures board of places you want to go (with a
// countdown once there's a date) and the passport, stamped for everywhere
// you've been. The pins themselves live on the globe.

import { api, type Pin, type Slot, type TravelState } from '../net/api';
import { country, dayText, flag } from '../story/globe';
import { esc, SharedCard } from './base';
import './travel.css';

const DAY = 86_400_000;
const INKS = ['#c2416b', '#2f6fb0', '#2e8f6e', '#b5622a', '#6a4fb3', '#1f8a9a', '#a8423f'];
const SHAPES = ['round', 'box', 'oval', 'hex'] as const;

/** whole days from today until a YYYY-MM-DD day (negative once it has passed) */
function daysUntil(day: string) {
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = day.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - today) / DAY);
}

function when(p: Pin) {
  if (!p.day) return 'SOMEDAY';
  const n = daysUntil(p.day);
  if (n < 0) return 'DID WE GO?';
  if (n === 0) return 'TODAY!';
  if (n === 1) return 'TOMORROW';
  if (n < 100) return `${n} DAYS`;
  return dayText(p.day, true).toUpperCase();
}

/** split-flap letters, each on its own little tile */
function flaps(text: string, width: number, row: number) {
  const clean = text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 !?.'&-]/g, ' ')
    .slice(0, width)
    .padEnd(width, ' ');
  return [...clean].map((c, i) => `<i style="--d:${row * 70 + i * 28}ms">${c === ' ' ? '&nbsp;' : esc(c)}</i>`).join('');
}

/** a rubber stamp, a little different for every place */
function stamp(p: Pin) {
  const h = (p.id * 2654435761) >>> 0;
  const ink = INKS[p.id % INKS.length];
  const shape = SHAPES[(h >>> 20) % SHAPES.length];
  const tilt = ((h >>> 8) % 17) - 8;
  const name = p.name.length > 16 ? `${p.name.slice(0, 15)}…` : p.name;
  const sub = p.day ? dayText(p.day, true) : country(p.cc) || 'together';
  const frame =
    shape === 'round'
      ? '<circle cx="60" cy="60" r="54"/><circle cx="60" cy="60" r="46" stroke-dasharray="3 4"/>'
      : shape === 'box'
        ? '<rect x="6" y="18" width="108" height="84" rx="10"/><rect x="13" y="25" width="94" height="70" rx="6" stroke-dasharray="6 4"/>'
        : shape === 'oval'
          ? '<ellipse cx="60" cy="60" rx="55" ry="40"/><ellipse cx="60" cy="60" rx="47" ry="32" stroke-dasharray="2 4"/>'
          : '<path d="M60 6 107 33v54L60 114 13 87V33z"/><path d="M60 16 98 38v44L60 104 22 82V38z" stroke-dasharray="5 4"/>';
  return `
    <li class="stamp" style="--ink:${ink};--tilt:${tilt}deg" title="${esc(p.name)}">
      <svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.4">${frame}</g></svg>
      <span class="stamp-in"><em>${flag(p.cc)}</em><b>${esc(name)}</b><small>${esc(sub)}</small></span>
    </li>`;
}

export class TravelCard extends SharedCard<TravelState> {
  protected icon = '🛩️';
  protected title = 'The seaplane dock';
  protected pollMs = 15000;
  private picked: number | null = null;
  private spinning = false;
  /** set by the app: close the card and open the globe */
  onGlobe: () => void = () => {};

  protected reset() {
    this.picked = null;
    this.spinning = false;
  }
  protected extraKey() {
    return [this.section, this.picked];
  }
  protected load(slot: Slot) {
    return api.travel.get(slot);
  }

  protected html(s: TravelState) {
    return this.section === 'passport' ? this.passport(s) : this.board(s);
  }

  private board(s: TravelState) {
    const byDay = (a: Pin, b: Pin) => (a.day ?? '9999').localeCompare(b.day ?? '9999') || a.created - b.created;
    const booked = s.pins.filter((p) => p.kind === 'plan').sort(byDay);
    const want = s.pins.filter((p) => p.kind === 'want').sort(byDay);
    // the countdown is for the next trip with a date: booked ones first
    const next = [...booked, ...want].find((p) => p.day && daysUntil(p.day) >= 0);
    const rows = want
      .slice(0, 12)
      .map(
        (p, r) => `
        <li class="${p.id === this.picked ? 'picked' : ''}" data-row="${p.id}">
          <span class="dep-flag">${flag(p.cc)}</span>
          <span class="dep-to">${flaps(p.name, 12, r)}</span>
          <span class="dep-when">${flaps(when(p), 10, r)}</span>
        </li>`,
      )
      .join('');
    const trips = booked
      .map((p) => {
        const n = p.day ? daysUntil(p.day) : null;
        const left = n == null ? '' : n < 0 ? 'Did we go? Tap the pin' : n === 0 ? 'Today! ✈️' : n === 1 ? 'Tomorrow!' : `${n} days to go`;
        const date = p.day ? dayText(p.day) : p.rough ? esc(p.rough) : 'Date to come';
        return `
        <li class="bk-trip">
          <span class="bk-flag">${flag(p.cc)}</span>
          <span class="bk-text"><b>${esc(p.name)}</b><small>${date}${left ? ` · ${left}` : ''}</small></span>
          <span class="bk-tag">Booked</span>
        </li>`;
      })
      .join('');
    const n = next ? daysUntil(next.day!) : 0;
    return `
      ${this.head('<p class="muted">The trips we’ve booked, and everywhere we want to go someday.</p>')}
      ${this.errorHtml()}
      ${
        next
          ? `<div class="dep-next"><small>Next take-off</small><b>${flag(next.cc)} ${esc(next.name)}</b>
              <span><i>${n}</i> ${n === 1 ? 'day' : 'days'} to go</span></div>`
          : ''
      }
      <p class="lv-label">✈️ Booked</p>
      ${trips ? `<ul class="bk-list">${trips}</ul>` : '<p class="bk-empty">Nothing booked yet. On the globe, tap a pin and choose “It’s booked”, or pick “Booked” before you search.</p>'}
      <p class="lv-label">⭐ Someday</p>
      <div class="dep">
        <div class="dep-head"><span>✈︎ Departures</span><span>Take-off</span></div>
        ${rows ? `<ul>${rows}</ul>` : '<p class="dep-empty">No flights yet.<br />Pin a place on the globe.</p>'}
        ${want.length > 12 ? `<p class="dep-more">+ ${want.length - 12} more on the globe</p>` : ''}
      </div>
      ${want.length > 1 ? '<button class="btn primary" data-spin>Where next? 🎲</button>' : ''}
      <button class="btn" data-globe>Open the globe 🌍</button>
      <button class="g-link" data-go="passport">see our passport</button>
      ${this.footer()}`;
  }

  private passport(s: TravelState) {
    const been = s.pins
      .filter((p) => p.kind === 'been')
      .sort((a, b) => (a.day ?? '').localeCompare(b.day ?? '') || (a.went ?? a.created) - (b.went ?? b.created));
    const countries = new Set(been.map((p) => p.cc).filter(Boolean));
    const want = s.pins.length - been.length;
    return `
      ${this.head('<p class="muted">A stamp for every place we’ve been together.</p>')}
      ${this.errorHtml()}
      <div class="pass">
        <div class="pass-top"><b>Our passport</b><span>${esc(s.people.a ?? '')}${s.people.a && s.people.b ? ' &amp; ' : ''}${esc(s.people.b ?? '')}</span></div>
        <div class="pass-nums">
          <span><b>${been.length}</b>${been.length === 1 ? 'place' : 'places'}</span>
          <span><b>${countries.size}</b>${countries.size === 1 ? 'country' : 'countries'}</span>
          <span><b>${want}</b>still to go</span>
        </div>
        ${been.length ? `<ul class="stamps">${been.map(stamp).join('')}</ul>` : '<p class="pass-empty">No stamps yet.<br />Add a place we’ve been on the globe, or tap “We went!” on a place we wanted to go.</p>'}
      </div>
      <button class="btn primary" data-globe>Open the globe 🌍</button>
      <button class="g-link" data-go="board">see the departures board</button>
      ${this.footer()}`;
  }

  protected wire(root: HTMLElement) {
    this.wireCommon();
    this.on('[data-globe]', () => {
      this.panels.close();
      this.onGlobe();
    });
    this.on('[data-go]', (el) => {
      this.section = el.dataset.go;
      this.render(true);
    });
    this.on('[data-spin]', () => {
      if (this.spinning) return;
      const rows = [...root.querySelectorAll<HTMLElement>('[data-row]')];
      if (rows.length < 2) return;
      // the light runs down the board, slows, and lands on one
      this.spinning = true;
      const end = Math.floor(Math.random() * rows.length);
      const steps = rows.length * 2 + end;
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let i = calm ? steps : 0;
      const tick = () => {
        rows.forEach((r, k) => r.classList.toggle('picked', k === i % rows.length));
        if (i >= steps) {
          this.spinning = false;
          this.picked = Number(rows[end].dataset.row);
          rows[end].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          const name = this.state?.pins.find((p) => p.id === this.picked)?.name;
          if (name) this.flash(`Next stop: ${name} ✈️`);
          return;
        }
        i++;
        setTimeout(tick, 60 + 240 * (i / steps) ** 3);
      };
      tick();
    });
    // came in by the seaplane: the board starts picking where we go next right away
    if (this.section === 'spin') {
      this.section = 'board';
      setTimeout(() => root.querySelector<HTMLElement>('[data-spin]')?.click(), 420);
    }
  }
}
