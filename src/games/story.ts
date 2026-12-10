// "Today's story" by the pastries: one little question a day, the same for
// both of you. Write your story to read the other's, and leave a heart.

import { api, type Slot, type StoryDay, type StoryState } from '../net/api';
import { localDay } from '../shared/stories';
import { SharedCard, cap, esc } from './base';

function niceDay(day: string, today: string) {
  if (day === today) return 'Today';
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (localDay(yesterday) === day) return 'Yesterday';
  return date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
}

const paragraphs = (t: string) =>
  t
    .split(/\n+/)
    .map((p) => `<p>${esc(p)}</p>`)
    .join('');

export class StoryCard extends SharedCard<StoryState> {
  protected icon = '🥐';
  protected title = "Today's story";
  /** the days whose story you are writing or fixing right now */
  private writing = new Set<string>();

  protected reset() {
    this.writing.clear();
  }
  protected extraKey() {
    return [...this.writing];
  }
  protected load(slot: Slot) {
    return api.story.get(slot, localDay());
  }

  protected html(s: StoryState) {
    const t = s.today;
    const today = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    const past = s.past.length
      ? `<details class="g-past st-past" data-id="past"><summary>Earlier stories (${s.past.length})</summary>
          <div class="st-days">${s.past.map((d) => `<div class="st-day"><p class="st-date">${niceDay(d.day, t.day)}</p>${this.dayHtml(d, false)}</div>`).join('')}</div>
        </details>`
      : '';
    return `
      ${this.head(`<p class="muted st-today">${today}</p>`)}
      ${this.errorHtml()}
      ${this.dayHtml(t, true)}
      ${past}
      ${this.footer()}`;
  }

  /** one day: the question, and the two stories */
  private dayHtml(d: StoryDay, isToday: boolean) {
    const { them } = this.names();
    const q = isToday
      ? `<div class="g-card ${d.canSwap ? 'has-again' : ''}"><span class="g-card-label">Today's question</span><p>${esc(d.prompt)}</p>
          ${d.canSwap ? `<button class="g-again" data-swap="${d.day}" aria-label="Different question" title="Different question">🔄</button>` : ''}</div>`
      : `<p class="g-pq">${esc(d.prompt)}</p>`;
    if (!d.me || this.writing.has(d.day)) {
      return `
        ${q}
        ${d.youDone && !d.me ? `<p class="g-nudge">💌 ${cap(them)} already wrote theirs. Write yours to read it!</p>` : ''}
        <label class="g-field"><textarea data-keep="st-${d.day}" rows="${isToday ? 6 : 4}" maxlength="1500"
          placeholder="Tell your story…">${esc(d.me?.text ?? '')}</textarea></label>
        <button class="btn ${isToday ? 'primary' : ''}" data-write="${d.day}">${d.me ? 'Save' : 'Share my story'}</button>
        ${isToday && !d.me ? `<p class="tiny muted">You'll see ${them}'s story once you've written yours.</p>` : ''}`;
    }
    const theirs = d.you
      ? `<div class="st-story">
          <p class="st-who">${cap(them)}</p>
          ${paragraphs(d.you.text)}
          <button class="g-pill st-heart ${d.you.heart ? 'on' : ''}" data-heart="${d.day}" data-on="${d.you.heart ? 0 : 1}">${d.you.heart ? '💛 Loved it' : '🤍 Leave a heart'}</button>
        </div>`
      : `<p class="lv-theirs muted">${cap(them)} hasn't written ${isToday ? 'theirs yet today' : 'theirs for this day'}.</p>`;
    return `
      ${q}
      <div class="st-story mine">
        <p class="st-who">You ${d.me.heart ? `<span class="st-loved">💛 ${cap(them)} loved this</span>` : ''}</p>
        ${paragraphs(d.me.text)}
        <button class="g-link" data-fix="${d.day}">edit</button>
      </div>
      ${theirs}`;
  }

  protected wire(root: HTMLElement, slot: Slot) {
    this.wireCommon();
    const today = this.state!.today.day;
    this.on('[data-write]', (el) => {
      const day = el.dataset.write!;
      const ta = root.querySelector<HTMLTextAreaElement>(`[data-keep="st-${day}"]`)!;
      const text = ta.value.trim();
      if (!text) return ta.focus();
      this.act(() => api.story.write(slot, day, today, text), () => {
        this.writing.delete(day);
        this.clearKept(`st-${day}`);
      });
    });
    this.on('[data-fix]', (el) => {
      this.writing.add(el.dataset.fix!);
      this.render(true);
      root.querySelector<HTMLTextAreaElement>(`[data-keep="st-${el.dataset.fix}"]`)?.focus();
    });
    this.on('[data-swap]', (el) => this.act(() => api.story.swap(slot, el.dataset.swap!)));
    this.on('[data-heart]', (el) => this.act(() => api.story.heart(slot, el.dataset.heart!, today, el.dataset.on === '1')));
  }
}
