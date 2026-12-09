// The little dashboard behind the top-right button: what's waiting for you,
// a few quick things to do, what your person has been up to, and the
// settings. Meant to be glanced at, not studied.

import './dash.css';
import { api, type Mood, type Overview, type Slot } from '../net/api';
import { localDay } from '../shared/stories';
import { esc, SharedCard } from './base';
import { NEWS_AT } from './news';

type Go = { scene: string; spot: string; place: string };

export const MOODS: Record<Mood, [string, string]> = {
  sunny: ['☀️', 'Sunny'],
  cozy: ['🧸', 'Cozy'],
  busy: ['🏃', 'Busy'],
  tired: ['😴', 'Tired'],
  blue: ['🌧️', 'A bit blue'],
  missing: ['💞', 'Missing you'],
};

/** where the things in "while you were away" live */
const AWAY_AT: Record<string, Go> = {
  letter: NEWS_AT.letter,
  tray: NEWS_AT.tray,
  story: NEWS_AT.story,
  night: NEWS_AT.night,
  wish: { scene: 'lighthouse-inside', spot: 'lighthouse:list', place: 'lighthouse' },
  globe: { scene: 'travel-inside', spot: 'travel:passport', place: 'ferry' },
  movies: { scene: 'cinema-inside', spot: 'cinema:list', place: 'cinema' },
  songs: { scene: 'cafe-inside', spot: 'music', place: 'cafe' },
  cookbook: { scene: 'house-kitchen', spot: 'kitchen:book', place: 'house' },
  photos: { scene: 'house-upstairs', spot: 'wall:photos', place: 'house' },
  jar: { scene: 'house-inside', spot: 'house:jar', place: 'house' },
};

const ago = (at: number) => {
  const m = Math.max(0, Math.round((Date.now() - at) / 60_000));
  if (m < 2) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'yesterday' : `${d} days ago`;
};

export class DashCard extends SharedCard<Overview> {
  protected icon = '🏡';
  protected title = 'Our little world';
  protected pollMs = 20_000;
  /** the settings rows (evening, sounds, …): the app owns them and lends them to the card */
  settings: HTMLElement | null = null;
  /** walk somewhere and open something there */
  onGo: (to: Go, how?: 'write') => void = () => {};
  onLight: () => void = () => {};
  onPup: () => void = () => {};
  onYear: () => void = () => {};
  /** is the dog out with us right now? */
  pupOut: () => boolean = () => false;
  /** your person's mood changed (for the windows of the beach house) */
  onState: (s: Overview) => void = () => {};

  protected load(slot: Slot) {
    return api.overview.get(slot, localDay());
  }
  protected extraKey() {
    return [this.pupOut(), localStorage.getItem('olw.dream.skip')];
  }

  protected html(s: Overview) {
    const { my, them } = this.names();
    this.onState(s);
    const hour = new Date().getHours();
    const hello = hour < 5 ? 'Still up' : hour < 12 ? 'Good morning' : hour < 18 ? 'Hi' : 'Good evening';
    const seen = s.them.seenAt ? `${them} was here ${ago(s.them.seenAt)}` : `Waiting for ${them} to drop by`;

    // a gentle reminder to write last night's dream down, with the one before it
    const nudge =
      !s.dream.today && localStorage.getItem('olw.dream.skip') !== localDay()
        ? `<div class="ds-dream">
             <p class="ds-dream-q">🌙 Did you dream last night?</p>
             ${s.dream.last ? `<p class="ds-dream-last">Last one you wrote: <i>${esc(s.dream.last.title || s.dream.last.text)}</i></p>` : ''}
             <div class="ds-dream-row"><button class="ds-mini primary" data-act="dream">Write it down</button><button class="ds-mini" data-skip>Not today</button></div>
           </div>`
        : '';

    const WAIT: Record<string, [string, string]> = {
      guess: ['🎲', `${them} answered in Guess my answer`],
      reveal: ['🕯️', `${them} put a card down in Blind reveal`],
      story: ['🥐', `${them} wrote today's story`],
      tray: ['💌', 'A note on the love tray'],
      bottle: ['🍾', 'A time capsule is ready to open'],
      letter: ['📮', `A letter from ${them}`],
      arcade: ['🕹️', 'Your turn at the arcade'],
      night: ['🌙', `${them} wrote down a dream`],
      advent: ['🎄', "Today's December door"],
    };
    const waiting = s.waiting.filter((w) => WAIT[w]);
    const wait = waiting.length
      ? `<section><h3>Waiting for you</h3><div class="ds-list">${waiting
          .map((w) => `<button class="ds-row" data-wait="${w}"><span class="ds-i">${WAIT[w][0]}</span><span class="ds-t">${WAIT[w][1]}</span><span class="ds-go" aria-hidden="true">›</span></button>`)
          .join('')}</div></section>`
      : `<p class="ds-calm">✨ Nothing waiting. You're all caught up.</p>`;

    const dog = esc(s.pup ?? 'the dog');
    const quick = `<section><div class="ds-quick">
        <button data-act="light"><span>💛</span>Send a light</button>
        <button data-act="dream"><span>🌙</span>Log a dream</button>
        <button data-act="letter"><span>✒️</span>Write a letter</button>
        <button data-act="wish"><span>⭐</span>Make a wish</button>
        <button data-act="pup" class="wide"><span>${this.pupOut() ? '🏠' : '🐶'}</span>${this.pupOut() ? `Send ${dog} home` : `Call ${dog}`}</button>
      </div></section>`;

    const away = s.away.length
      ? `<section><h3>While you were away</h3><div class="ds-list">${s.away
          .map(
            (a, i) =>
              `<button class="ds-row" ${a.go && AWAY_AT[a.go] ? `data-away="${i}"` : 'disabled'}><span class="ds-i">${a.icon}</span><span class="ds-t">${a.plain ? '' : `${them} `}${esc(a.text)}</span><span class="ds-when">${ago(a.at)}</span></button>`,
          )
          .join('')}</div></section>`
      : '';

    const tm = s.mood.them;
    const bits = [
      tm ? `<li><span>${MOODS[tm.m][0]}</span>Feeling <b>${MOODS[tm.m][1].toLowerCase()}</b> <i>${ago(tm.at)}</i></li>` : '',
      s.them.wishes.length ? `<li><span>⭐</span>Wishing for <b>${esc(s.them.wishes[0])}</b>${s.them.wishes.length > 1 ? ` <i>+${s.them.wishes.length - 1} more</i>` : ''}</li>` : '',
      s.them.trip ? `<li><span>🧳</span>Wants to go to <b>${esc(s.them.trip)}</b></li>` : '',
      s.them.dream ? `<li><span>🌙</span>Last dreamt${s.them.dream.title ? ` <b>${esc(s.them.dream.title)}</b>` : ' something'}</li>` : '',
    ].filter(Boolean);
    const board = `<section><h3>${them}'s board</h3>${bits.length ? `<ul class="ds-board">${bits.join('')}</ul>` : `<p class="ds-calm">Quiet for now. ${them}'s wishes, trips and dreams show up here.</p>`}</section>`;

    const mine = s.mood.me?.m;
    const mood = `<section><h3>How are you feeling?</h3><div class="ds-moods">${(Object.keys(MOODS) as Mood[])
      .map((m) => `<button data-mood="${m}" class="${m === mine ? 'on' : ''}" aria-pressed="${m === mine}"><span>${MOODS[m][0]}</span>${MOODS[m][1]}</button>`)
      .join('')}</div><p class="ds-fine">${them} sees it on their board, and in the windows of the beach house.</p></section>`;

    const u = s.us;
    const us = `<section><h3>The two of you</h3><div class="ds-us">
        <div><b>${u.scores.me}–${u.scores.them}</b><span>games won</span></div>
        <div><b>${u.wishes.done}/${u.wishes.all}</b><span>wishes come true</span></div>
        <div><b>${u.places}</b><span>places been</span></div>
        <div><b>${u.letters}</b><span>letters</span></div>
      </div><div class="ds-list ds-year"><button class="ds-row" data-act="year"><span class="ds-i">📖</span><span class="ds-t">Our year so far</span><span class="ds-go" aria-hidden="true">›</span></button></div></section>`;

    return `<div class="dash">
      <div class="ds-head"><h2>${hello}, ${my}</h2><p>${seen}</p></div>
      ${nudge}${wait}${quick}${away}${board}${mood}${us}
      <section><h3>Settings</h3><div data-settings></div></section>
    </div>${this.errorHtml()}`;
  }

  protected wire(root: HTMLElement, slot: Slot) {
    const s = this.state!;
    if (this.settings) {
      // these rows are lent, not redrawn: wake them if a send put every button to sleep
      this.settings.querySelectorAll('button').forEach((b) => (b.disabled = false));
      root.querySelector('[data-settings]')?.appendChild(this.settings);
    }
    this.on('[data-wait]', (el) => this.onGo(NEWS_AT[el.dataset.wait!]));
    this.on('[data-away]', (el) => {
      const a = s.away[Number(el.dataset.away)];
      if (a?.go) this.onGo(AWAY_AT[a.go]);
    });
    this.on('[data-skip]', () => {
      localStorage.setItem('olw.dream.skip', localDay());
      this.render();
    });
    this.on('[data-mood]', (el) => {
      const m = el.dataset.mood as Mood;
      this.act(() => api.overview.mood(slot, localDay(), s.mood.me?.m === m ? null : m));
    });
    this.on('[data-act]', (el) => {
      const a = el.dataset.act;
      if (a === 'light') this.onLight();
      else if (a === 'pup') {
        this.onPup();
        this.render();
      } else if (a === 'dream') this.onGo(NEWS_AT.night, 'write');
      else if (a === 'letter') this.onGo({ scene: 'post-inside', spot: 'post:write', place: 'post' });
      else if (a === 'wish') this.onGo(AWAY_AT.wish);
      else if (a === 'year') this.onYear();
    });
  }
}
