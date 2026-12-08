// The record player: play soft café music, and keep a shared list of your
// songs (with a link to listen, and why the song matters).

import { api, type People, type Slot, type Song } from '../net/api';
import type { Panels } from '../ui/panels';
import { SharedCard, esc } from './base';
import { music } from './music';

type State = { people: People; songs: Song[] };

/** only plain web links become buttons */
function safeLink(link: string | null) {
  if (!link) return null;
  try {
    const u = new URL(link);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null;
  } catch {
    return null;
  }
}

export class SongsCard extends SharedCard<State> {
  protected icon = '🎶';
  protected title = 'The record player';
  protected pollMs = 15000;
  private removing: number | null = null;
  private adding = false;

  constructor(panels: Panels) {
    super(panels);
    music.onChange(() => {
      if (this.live && this.state) this.render(true);
    });
  }

  protected reset() {
    this.removing = null;
    this.adding = false;
  }
  protected extraKey() {
    return [music.playing, this.removing, this.adding];
  }
  protected load(slot: Slot) {
    return api.songs.list(slot);
  }

  protected html(s: State) {
    const { mine, them } = this.names();
    const items = s.songs
      .map((song) => {
        const link = safeLink(song.link);
        const by = song.addedBy === mine ? 'you' : them;
        return `
          <li class="sg-item">
            <div class="sg-text">
              <b>${esc(song.title)}</b>${song.artist ? `<span class="sg-artist">${esc(song.artist)}</span>` : ''}
              ${song.note ? `<p class="sg-note">“${esc(song.note)}”</p>` : ''}
              <small>added by ${by}</small>
            </div>
            <div class="sg-acts">
              ${link ? `<a class="g-pill" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Listen ↗</a>` : ''}
              ${
                this.removing === song.id
                  ? `<button class="g-pill" data-remove="${song.id}">Remove?</button>`
                  : `<button class="g-link sg-x" data-ask-remove="${song.id}" aria-label="Remove">✕</button>`
              }
            </div>
          </li>`;
      })
      .join('');
    const form = this.adding
      ? `<div class="g-ask sg-form">
          <div class="row"><input data-keep="title" maxlength="100" placeholder="Song name" /></div>
          <div class="row"><input data-keep="artist" maxlength="80" placeholder="Who sings it (optional)" /></div>
          <div class="row"><input data-keep="link" maxlength="500" inputmode="url" placeholder="A link to listen (optional)" /></div>
          <div class="row"><input data-keep="note" maxlength="160" placeholder="Why this song? (optional)" /></div>
          <button class="btn primary" data-add>Add to our songs</button>
          <button class="g-link" data-cancel>Never mind</button>
        </div>`
      : '<button class="btn" data-adding>Add a song ♪</button>';
    return `
      ${this.head()}
      <div class="sg-player ${music.playing ? 'on' : ''}">
        <div class="sg-record"><span></span></div>
        <div>
          <button class="btn primary" data-play>${music.playing ? '⏸ Pause the music' : '▶ Play café music'}</button>
          <p class="tiny muted">${music.playing ? 'It keeps playing while you walk around.' : 'Soft music made right here. Turn your sound on 🔈'}</p>
        </div>
      </div>
      ${this.errorHtml()}
      <p class="lv-label">Our songs</p>
      ${items ? `<ul class="sg-list">${items}</ul>` : `<p class="muted">No songs yet. Add the first one ♡</p>`}
      ${form}
      ${this.footer()}`;
  }

  protected wire(root: HTMLElement, slot: Slot) {
    this.wireCommon();
    this.on('[data-play]', () => music.toggle());
    this.on('[data-adding]', () => {
      this.adding = true;
      this.render(true);
      root.querySelector<HTMLInputElement>('[data-keep="title"]')?.focus();
    });
    this.on('[data-cancel]', () => {
      this.adding = false;
      this.render(true);
    });
    this.on('[data-ask-remove]', (el) => {
      this.removing = Number(el.dataset.askRemove);
      this.render(true);
    });
    this.on('[data-remove]', (el) => this.act(() => api.songs.remove(slot, Number(el.dataset.remove)), () => (this.removing = null)));
    this.on('[data-add]', () => {
      const v = (k: string) => root.querySelector<HTMLInputElement>(`[data-keep="${k}"]`)!.value.trim();
      if (!v('title')) return root.querySelector<HTMLInputElement>('[data-keep="title"]')!.focus();
      this.act(
        () => api.songs.add(slot, { title: v('title'), artist: v('artist'), link: v('link'), note: v('note') }),
        () => {
          this.adding = false;
          this.clearKept('title', 'artist', 'link', 'note');
        },
      );
    });
  }
}

