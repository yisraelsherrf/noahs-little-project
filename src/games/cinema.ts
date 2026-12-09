// The cinema: a shared list of movies to watch, a little "pick tonight's
// movie" spinner, and hearts for the ones you've seen.

import { api, type Movie, type MoviesState, type Slot } from '../net/api';
import { FILM_MOODS, FILMS } from '../shared/films';
import { cap, esc, SharedCard } from './base';

const hearts = (n: number | null) => (n ? '❤️'.repeat(n) + '<span class="hearts-off">' + '♡'.repeat(5 - n) + '</span>' : '');

export class CinemaCard extends SharedCard<MoviesState> {
  protected icon = '🎬';
  protected title = 'The cinema';
  protected pollMs = 10000;
  private tonight: number | null = null;
  private spinning: string | null = null;
  private removing: number | null = null;
  private adding = false;
  private view: 'list' | 'ideas' = 'list';
  private mood: string | null = null;
  private reel: number[] = [];
  private autoSpin = false;

  protected reset() {
    this.view = this.section === 'projector' ? 'ideas' : 'list';
    this.mood = null;
    this.reel = [];
    this.autoSpin = this.section === 'popcorn';
    this.tonight = null;
    this.spinning = null;
    this.removing = null;
    this.adding = false;
  }
  protected extraKey() {
    return [this.tonight, this.spinning, this.removing, this.adding, this.view, this.mood, this.reel];
  }
  protected load(slot: Slot) {
    return api.movies.get(slot);
  }

  private known(title: string) {
    const t = title.toLowerCase();
    return [...this.state!.list, ...this.state!.watched].some((m) => m.title.toLowerCase() === t);
  }
  /** thread a new reel: a few movies of this mood that aren't on our list yet */
  private thread(mood: string) {
    const all = FILMS.map((f, i) => ({ f, i })).filter(({ f }) => f.moods.includes(mood) && !this.known(f.title) && !this.reel.includes(FILMS.indexOf(f)));
    const pool = all.length >= 4 ? all : FILMS.map((f, i) => ({ f, i })).filter(({ f }) => f.moods.includes(mood) && !this.known(f.title));
    const out: number[] = [];
    while (out.length < 4 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].i);
    this.reel = out;
  }

  private ideasHtml() {
    const reel = this.reel
      .map((i) => FILMS[i])
      .map(
        (f, k) => `
        <li class="reel-item" style="--d:${k * 70}ms"><div><b>${esc(f.title)}</b><small>${f.year} · ${f.moods
          .map((m) => FILM_MOODS.find((x) => x.key === m)?.label.replace(/^\S+ /, ''))
          .filter(Boolean)
          .slice(0, 3)
          .join(' · ')}</small></div>
          ${this.known(f.title) ? '<span class="g-yes">On our list ✓</span>' : `<button class="g-pill" data-take="${esc(f.title)}">＋ Add</button>`}</li>`,
      )
      .join('');
    return `
      ${this.head('<p class="muted">What are we in the mood for?</p>')}
      ${this.errorHtml()}
      <div class="tabs nav"><button class="tab" data-view="list">Our list</button><button class="tab on" data-view="ideas">Suggestions</button></div>
      <div class="reel-moods">${FILM_MOODS.map((m) => `<button class="g-pill ${this.mood === m.key ? 'on' : ''}" data-mood="${m.key}">${m.label}</button>`).join('')}</div>
      ${
        this.mood
          ? reel
            ? `<ul class="reel">${reel}</ul><button class="btn" data-mood="${this.mood}">Show me others 🎞️</button>`
            : '<p class="muted">You already have every one of these on your list!</p>'
          : '<p class="muted reel-hint">Pick a mood and the projector will find a few.</p>'
      }
      ${this.footer()}`;
  }

  protected html(s: MoviesState) {
    if (this.view === 'ideas') return this.ideasHtml();
    const { mine, them } = this.names();
    const pick = this.tonight != null ? s.list.find((m) => m.id === this.tonight) : null;
    const spinner = this.spinning
      ? `<div class="tonight spinning"><span>🎞️</span><b>${esc(this.spinning)}</b></div>`
      : pick
        ? `<div class="tonight pop"><small>Tonight's movie</small><b>${esc(pick.title)}</b>
            <button class="g-pill" data-watched="${pick.id}">We watched it ✓</button></div>`
        : '';
    const list = s.list
      .map(
        (m) => `
        <li class="sg-item mv-item">
          <div class="sg-text"><b>${esc(m.title)}</b>${m.note ? `<p class="sg-note">${esc(m.note)}</p>` : ''}<small>added by ${m.addedBy === mine ? 'you' : them}</small></div>
          <div class="sg-acts">
            <button class="g-pill" data-watched="${m.id}">Watched ✓</button>
            ${this.removing === m.id ? `<button class="g-pill" data-remove="${m.id}">Remove?</button>` : `<button class="g-link sg-x" data-ask-remove="${m.id}" aria-label="Remove">✕</button>`}
          </div>
        </li>`,
      )
      .join('');
    // movies you've seen but not rated yet come first, so the hearts are right there
    const unrated = s.watched.filter((m) => m.rating[mine] == null);
    const rated = s.watched.filter((m) => m.rating[mine] != null);
    const toRate = unrated.map((m) => this.watchedHtml(m)).join('');
    const watched = rated.map((m) => this.watchedHtml(m)).join('');
    const form = this.adding
      ? `<div class="g-ask sg-form">
          <div class="row"><input data-keep="title" maxlength="120" placeholder="Movie name" /></div>
          <div class="row"><input data-keep="note" maxlength="160" placeholder="A note (optional)" /></div>
          <button class="btn primary" data-add>Add to our list</button>
          <button class="g-link" data-cancel>Never mind</button>
        </div>`
      : '<button class="btn" data-adding>Add a movie 🍿</button>';
    return `
      ${this.head('<p class="muted">Movie nights for two.</p>')}
      ${this.errorHtml()}
      <div class="tabs nav"><button class="tab on" data-view="list">Our list</button><button class="tab" data-view="ideas">Suggestions</button></div>
      ${spinner}
      ${toRate ? `<p class="lv-label">How was it?</p><ul class="sg-list mv-watched">${toRate}</ul>` : ''}
      ${s.list.length > 1 && !this.spinning ? `<button class="btn primary" data-spin>🎲 ${pick ? 'Pick another' : "Pick tonight's movie"}</button>` : ''}
      <p class="lv-label">To watch (${s.list.length})</p>
      ${list ? `<ul class="sg-list">${list}</ul>` : '<p class="muted">Nothing on the list yet. Add the first movie!</p>'}
      ${form}
      ${watched ? `<details class="g-past" data-id="watched" ${s.list.length ? '' : 'open'}><summary>Watched together (${rated.length})</summary><ul class="sg-list mv-watched">${watched}</ul></details>` : ''}
      ${this.footer()}`;
  }

  private watchedHtml(m: Movie) {
    const { mine, theirs, them } = this.names();
    const myRating = m.rating[mine];
    const theirRating = m.rating[theirs];
    const pills = [1, 2, 3, 4, 5]
      .map((n) => `<button class="heart-btn ${myRating && n <= myRating ? 'on' : ''}" data-rate="${m.id}" data-n="${n}" aria-label="${n} hearts">${myRating && n <= myRating ? '❤️' : '♡'}</button>`)
      .join('');
    return `
      <li class="sg-item mv-item mv-done">
        <div class="sg-text">
          <b>${esc(m.title)}</b>
          <small>${new Date(m.watched!).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</small>
          <div class="mv-rate"><span>You</span>${pills}</div>
          ${m.review[mine] ? `<p class="sg-note">“${esc(m.review[mine]!)}”</p>` : `<div class="row mv-review"><input data-keep="rv-${m.id}" maxlength="200" placeholder="What did you think? (optional)" /><button class="g-pill" data-review="${m.id}">Save</button></div>`}
          <div class="mv-rate"><span>${cap(them)}</span>${theirRating ? hearts(theirRating) : '<small class="muted">hasn\'t rated yet</small>'}</div>
          ${m.review[theirs] ? `<p class="sg-note">“${esc(m.review[theirs]!)}”</p>` : ''}
        </div>
      </li>`;
  }

  protected wire(root: HTMLElement, slot: Slot) {
    this.wireCommon();
    this.on('[data-view]', (el) => {
      this.view = el.dataset.view as 'list' | 'ideas';
      this.render(true);
      this.panels.el.scrollTop = 0;
    });
    this.on('[data-mood]', (el) => {
      this.mood = el.dataset.mood!;
      this.thread(this.mood);
      this.render(true);
    });
    this.on('[data-take]', (el) => this.act(() => api.movies.add(slot, el.dataset.take!, '')));
    // came in by the popcorn: the lights go down and a movie gets picked
    if (this.autoSpin && this.view === 'list') {
      this.autoSpin = false;
      const list = this.state!.list;
      if (list.length > 1) setTimeout(() => root.querySelector<HTMLElement>('[data-spin]')?.click(), 350);
      else if (list.length === 1) this.tonight = list[0].id, this.render(true);
      else this.flash('Add a few movies first, then the popcorn picks one 🍿');
    }
    this.on('[data-adding]', () => {
      this.adding = true;
      this.render(true);
      root.querySelector<HTMLInputElement>('[data-keep="title"]')?.focus();
    });
    this.on('[data-cancel]', () => {
      this.adding = false;
      this.render(true);
    });
    this.on('[data-add]', () => {
      const v = (k: string) => root.querySelector<HTMLInputElement>(`[data-keep="${k}"]`)!.value.trim();
      if (!v('title')) return root.querySelector<HTMLInputElement>('[data-keep="title"]')!.focus();
      this.act(() => api.movies.add(slot, v('title'), v('note')), () => {
        this.adding = false;
        this.clearKept('title', 'note');
      });
    });
    this.on('[data-ask-remove]', (el) => {
      this.removing = Number(el.dataset.askRemove);
      this.render(true);
    });
    this.on('[data-remove]', (el) => this.act(() => api.movies.remove(slot, Number(el.dataset.remove)), () => (this.removing = null)));
    this.on('[data-watched]', (el) =>
      this.act(() => api.movies.watched(slot, Number(el.dataset.watched), true), () => (this.tonight = null)),
    );
    this.on('[data-rate]', (el) => this.act(() => api.movies.rate(slot, Number(el.dataset.rate), Number(el.dataset.n))));
    this.on('[data-review]', (el) => {
      const id = Number(el.dataset.review);
      const input = root.querySelector<HTMLInputElement>(`[data-keep="rv-${id}"]`)!;
      const text = input.value.trim();
      if (!text) return input.focus();
      const m = this.state!.watched.find((x) => x.id === id)!;
      const rating = m.rating[this.names().mine];
      if (!rating) return this.flash('Tap the hearts first 🙂');
      this.act(() => api.movies.rate(slot, id, rating, text), () => this.clearKept(`rv-${id}`));
    });
    this.on('[data-spin]', () => {
      // flick through the titles, slowing down, and land on one
      const list = this.state!.list;
      let delay = 60;
      let i = Math.floor(Math.random() * list.length);
      const step = () => {
        i = (i + 1) % list.length;
        this.spinning = list[i].title;
        if (this.live) this.render(true);
        delay *= 1.18;
        if (delay < 420) setTimeout(step, delay);
        else
          setTimeout(() => {
            this.spinning = null;
            this.tonight = list[i].id;
            if (this.live) this.render(true);
          }, 500);
      };
      step();
    });
  }
}
