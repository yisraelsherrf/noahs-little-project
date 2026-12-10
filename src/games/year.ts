// "Our year": a small storybook of what the two of you did in town this
// year, to read together (or print and keep).

import './year.css';
import { api, type Slot, type YearState } from '../net/api';
import { localDay } from '../shared/stories';
import { emptyState, esc, SharedCard } from './base';

export class YearCard extends SharedCard<YearState> {
  protected icon = '📖';
  protected title = 'Our year';
  protected pollMs = 0;

  protected load(slot: Slot) {
    return api.year(slot, localDay());
  }

  protected html(s: YearState) {
    const { my, them } = this.names();
    const c = s.counts;
    const page = (icon: string, title: string, body: string) => `<section class="yb-page"><h3><span>${icon}</span>${title}</h3>${body}</section>`;
    const list = (items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
    const nums: [number, string, string][] = [
      [c.stories, 'café stories', '🥐'],
      [c.letters, 'letters', '✉️'],
      [c.lights, 'lights sent', '💛'],
      [c.notes, 'love notes', '💌'],
      [c.dreams, 'dreams shared', '🌙'],
      [c.games, 'games played', '🕹️'],
      [c.photos, 'photos pinned', '📸'],
      [c.songs, 'songs added', '🎵'],
    ];
    const shown = nums.filter(([n]) => n > 0);
    const pages = [
      shown.length ? page('✨', 'In numbers', `<div class="yb-nums">${shown.map(([n, what, i]) => `<div><b>${n}</b><span>${i} ${what}</span></div>`).join('')}</div>`) : '',
      s.wishes.length ? page('🌟', 'Wishes that came true', list(s.wishes.map((w) => `${esc(w.text)}${w.note ? `<i>${esc(w.note)}</i>` : ''}`))) : '',
      s.places.length ? page('🌍', 'Places we went', `<p class="yb-tags">${s.places.map((p) => `<span>${esc(p)}</span>`).join('')}</p>`) : '',
      s.dates.length ? page('🫙', 'Dates from the jar', list(s.dates.map(esc))) : '',
      s.movies.length ? page('🎬', 'Movies we watched', list(s.movies.map((m) => `${esc(m.title)}${m.stars ? `<i>${'★'.repeat(Math.round(m.stars))}</i>` : ''}`))) : '',
      s.recipes.length ? page('🍳', 'Things we cooked', list(s.recipes.map(esc))) : '',
      s.dreamTitles.length ? page('🌙', 'Dreams we told each other', list(s.dreamTitles.map(esc))) : '',
      s.photos.length
        ? page('📸', 'From the memory wall', `<div class="yb-photos">${s.photos.map((p) => `<figure><img src="/api/photo/${p.key}" loading="lazy" alt="${esc(p.caption ?? 'A photo of us')}" />${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}</figure>`).join('')}</div>`)
        : '',
    ].filter(Boolean);
    return `<div class="yearbook">
      <div class="yb-cover"><p class="yb-year">${s.year}</p><h2>${my} &amp; ${them}</h2><p>Our little world, so far</p></div>
      ${pages.length ? pages.join('') : emptyState('📖', 'The book is still empty. Everything you do in town this year gets a page here.')}
      ${pages.length ? `<p class="yb-end">…and the year isn't over yet.</p><button class="btn" data-print>Print or save as PDF</button>` : ''}
    </div>`;
  }

  protected wire() {
    this.on('[data-print]', () => {
      // paper gets its own copy of the book, outside the sheet (which is pinned to the screen)
      document.querySelector('.print-root')?.remove();
      const copy = document.createElement('div');
      copy.className = 'print-root';
      copy.appendChild(this.root!.querySelector('.yearbook')!.cloneNode(true));
      document.body.appendChild(copy);
      addEventListener('afterprint', () => copy.remove(), { once: true });
      window.print();
    });
  }
}
