// Our calendar: your plans, theirs, and the ones you make together, side by
// side. A month with coloured dots, the day you tap, what's coming up, and the
// days you're both free.

import { api, type CalDraft, type CalEvent, type CalendarState, type CalWho, type Slot } from '../net/api';
import { localDay } from '../shared/stories';
import { esc, SharedCard } from './base';
import './calendar.css';

type Filter = 'both' | 'mine' | 'theirs';
type Form = { id: number | null; who: CalWho; multi: boolean };

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const dateOf = (day: string) => new Date(`${day}T12:00:00`);
const plus = (day: string, n: number) => {
  const d = dateOf(day);
  d.setDate(d.getDate() + n);
  return localDay(d);
};
const longDay = (day: string) => dateOf(day).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const shortDay = (day: string) => `${dateOf(day).toLocaleDateString(undefined, { weekday: 'short' })} ${Number(day.slice(8))}`;
const clock = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
};
/** does a plan cover this day? */
export const covers = (e: CalEvent, day: string) => e.day <= day && (e.end ?? e.day) >= day;
/** coral for you, blue for them, purple for the two of you */
export const tone = (e: CalEvent, me: Slot) => (e.who === 'both' ? 'b' : e.who === me ? 'm' : 't');
const order = (a: CalEvent, b: CalEvent) => a.day.localeCompare(b.day) || (a.time ?? '').localeCompare(b.time ?? '') || a.id - b.id;

export class CalendarCard extends SharedCard<CalendarState> {
  protected icon = '📅';
  protected title = 'Our calendar';
  protected pollMs = 30_000;
  private filter: Filter = 'both';
  private month = '';
  private sel = '';
  private form: Form | null = null;
  private removing = false;

  protected reset() {
    const today = localDay();
    this.filter = 'both';
    this.sel = today;
    this.month = today.slice(0, 7);
    this.form = null;
    this.removing = false;
  }
  protected extraKey() {
    return [this.filter, this.month, this.sel, this.form, this.removing];
  }
  protected load(slot: Slot) {
    return api.calendar.get(slot);
  }

  private shown(s: CalendarState) {
    const { mine } = this.names();
    return s.events.filter((e) => this.filter === 'both' || (this.filter === 'mine' ? e.who === mine || e.who === 'both' : e.who !== mine));
  }

  protected html(s: CalendarState) {
    const { mine, them } = this.names();
    const today = localDay();
    const events = this.shown(s);
    const whoName = (e: CalEvent) => (e.who === 'both' ? 'Together' : e.who === mine ? 'You' : them);

    // the month: Monday-first weeks covering it, the other months' days faded
    const [y, m] = this.month.split('-').map(Number);
    const first = new Date(y, m - 1, 1);
    const start = localDay(new Date(y, m - 1, 1 - ((first.getDay() + 6) % 7)));
    const weeks = Math.ceil((((first.getDay() + 6) % 7) + new Date(y, m, 0).getDate()) / 7);
    let cells = '';
    for (let i = 0; i < weeks * 7; i++) {
      const day = plus(start, i);
      const on = events.filter((e) => covers(e, day));
      const dots = [...new Set(on.map((e) => tone(e, mine)))].map((t) => `<i class="${t}"></i>`).join('');
      cells += `<button class="cal-d ${day.slice(0, 7) !== this.month ? 'dim' : ''} ${day === today ? 'today' : ''} ${day === this.sel ? 'sel' : ''}" data-day="${day}" aria-label="${longDay(day)}${on.length ? `, ${on.length} ${on.length === 1 ? 'plan' : 'plans'}` : ''}">${Number(day.slice(8))}<span class="cal-dots">${dots}</span></button>`;
    }
    const monthName = first.toLocaleDateString(undefined, { month: 'long', year: y === new Date().getFullYear() ? undefined : 'numeric' });

    // the next two weeks: days with nothing planned for either of you
    let free = '';
    if (this.filter === 'both') {
      const days = Array.from({ length: 14 }, (_, i) => plus(today, i)).filter((d) => !s.events.some((e) => covers(e, d)));
      if (days.length) free = `<p class="cal-free">💚 You’re both free ${days.slice(0, 3).map(shortDay).join(', ').replace(/, ([^,]*)$/, ' and $1')}${days.length > 3 ? ' and more' : ''}</p>`;
    }

    const row = (e: CalEvent, showDay = false) => {
      const editable = e.who === mine || e.who === 'both';
      const when = e.end ? `${dateOf(e.day).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${dateOf(e.end).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}` : e.time ? clock(e.time) : 'All day';
      return `<li><button class="cal-ev" ${editable ? `data-edit="${e.id}"` : 'data-theirs'}>
        <span class="cal-bar ${tone(e, mine)}"></span>
        <span class="cal-tm">${showDay && !e.end ? `${shortDay(e.day)}<br>` : ''}${when}</span>
        <span class="cal-tx"><b>${esc(e.title)}</b><small>${whoName(e)}</small></span>
      </button></li>`;
    };
    const that = events.filter((e) => covers(e, this.sel)).sort(order);
    const soon = events.filter((e) => (e.end ?? e.day) >= today && !covers(e, this.sel)).sort(order).slice(0, 6);

    const tabs = `<div class="tabs nav cal-tabs">
        <button class="tab ${this.filter === 'both' ? 'on' : ''}" data-filter="both">Both</button>
        <button class="tab ${this.filter === 'mine' ? 'on' : ''}" data-filter="mine">Mine</button>
        <button class="tab ${this.filter === 'theirs' ? 'on' : ''}" data-filter="theirs">${them}’s</button>
      </div>`;

    return `
      ${this.head(`<p class="muted">Your plans and ${them}’s, side by side</p>`)}
      ${this.errorHtml()}
      ${this.form ? this.formHtml(s) : ''}
      ${tabs}
      <div class="cal-month"><button class="cal-nav" data-month="-1" aria-label="Last month">‹</button><b>${monthName}</b><button class="cal-nav" data-month="1" aria-label="Next month">›</button></div>
      <div class="cal-grid">${WEEKDAYS.map((d) => `<span class="cal-h">${d}</span>`).join('')}${cells}</div>
      <div class="cal-legend"><span><i class="m"></i>You</span><span><i class="t"></i>${them}</span><span><i class="b"></i>Together</span></div>
      ${free}
      <p class="cal-day">${this.sel === today ? 'Today · ' : ''}${longDay(this.sel)}</p>
      ${that.length ? `<ul class="cal-list">${that.map((e) => row(e)).join('')}</ul>` : '<p class="cal-none">Nothing planned. Tap ＋ to add something.</p>'}
      ${soon.length ? `<p class="cal-day">Coming up</p><ul class="cal-list">${soon.map((e) => row(e, true)).join('')}</ul>` : ''}
      ${this.form ? '' : '<div class="cal-fab-wrap"><button class="cal-fab" data-new aria-label="Add a plan">＋</button></div>'}
      ${this.footer()}`;
  }

  private formHtml(s: CalendarState) {
    const f = this.form!;
    const e = f.id != null ? s.events.find((x) => x.id === f.id) : null;
    return `
      <div class="cal-form">
        <p class="cal-form-title">${e ? 'Edit plan' : 'New plan'}</p>
        <input class="cal-in" data-keep="cal-title" maxlength="80" placeholder="What’s the plan?" value="${esc(e?.title ?? '')}" />
        <div class="cal-row">
          <label class="cal-field"><span>${f.multi ? 'From' : 'Day'}</span><input type="date" data-keep="cal-day" value="${e?.day ?? this.sel}" /></label>
          ${f.multi
            ? `<label class="cal-field"><span>Until</span><input type="date" data-keep="cal-end" value="${e?.end ?? plus(e?.day ?? this.sel, 1)}" /></label>`
            : `<label class="cal-field"><span>Time (optional)</span><input type="time" data-keep="cal-time" value="${e?.time ?? ''}" /></label>`}
        </div>
        <button class="g-link cal-multi" data-multi>${f.multi ? 'Just one day' : '＋ More than one day'}</button>
        <p class="cal-label">Whose plan?</p>
        <div class="cal-who">
          <button class="g-pill ${f.who !== 'both' ? 'on' : ''}" data-who="me">Mine</button>
          <button class="g-pill ${f.who === 'both' ? 'on' : ''}" data-who="both">Together 💜</button>
        </div>
        <button class="btn primary" data-save>${e ? 'Save' : 'Add it'}</button>
        <div class="cal-form-acts">
          <button class="g-link" data-cancel>Cancel</button>
          ${e ? `<button class="g-link cal-del" data-delete>${this.removing ? 'Tap again to delete' : 'Delete'}</button>` : ''}
        </div>
      </div>`;
  }

  protected wire(root: HTMLElement, slot: Slot) {
    this.wireCommon();
    this.on('[data-filter]', (el) => {
      this.filter = el.dataset.filter as Filter;
      this.render(true);
    });
    this.on('[data-month]', (el) => {
      const [y, m] = this.month.split('-').map(Number);
      const d = new Date(y, m - 1 + Number(el.dataset.month), 1);
      this.month = localDay(d).slice(0, 7);
      this.render(true);
    });
    this.on('[data-day]', (el) => {
      this.sel = el.dataset.day!;
      if (this.sel.slice(0, 7) !== this.month) this.month = this.sel.slice(0, 7);
      if (this.form && this.form.id == null) this.clearKept('cal-day');
      this.render(true);
    });
    const openForm = (f: Form) => {
      this.form = f;
      this.removing = false;
      this.clearKept('cal-title', 'cal-day', 'cal-time', 'cal-end');
      this.render(true);
      this.panels.el.scrollTop = 0;
      if (f.id == null) root.querySelector<HTMLInputElement>('[data-keep="cal-title"]')?.focus();
    };
    this.on('[data-new]', () => openForm({ id: null, who: slot, multi: false }));
    this.on('[data-edit]', (el) => {
      const e = this.state!.events.find((x) => x.id === Number(el.dataset.edit));
      if (e) openForm({ id: e.id, who: e.who, multi: !!e.end });
    });
    this.on('[data-theirs]', () => this.flash(`That’s ${this.names().them}’s plan, so only they can change it 🙂`));
    this.on('[data-who]', (el) => {
      this.form!.who = el.dataset.who === 'both' ? 'both' : slot;
      this.render(true);
    });
    this.on('[data-multi]', () => {
      this.form!.multi = !this.form!.multi;
      this.render(true);
    });
    this.on('[data-cancel]', () => {
      this.form = null;
      this.clearKept('cal-title', 'cal-day', 'cal-time', 'cal-end');
      this.render(true);
    });
    this.on('[data-save]', () => {
      const v = (k: string) => root.querySelector<HTMLInputElement>(`[data-keep="${k}"]`)?.value.trim() ?? '';
      const title = v('cal-title');
      if (!title) return root.querySelector<HTMLInputElement>('[data-keep="cal-title"]')!.focus();
      const day = v('cal-day');
      if (!day) return this.flash('Pick a day');
      const f = this.form!;
      const end = f.multi ? v('cal-end') : '';
      const draft: CalDraft = { who: f.who, title, day, end: end && end > day ? end : null, time: f.multi ? null : v('cal-time') || null };
      this.act(() => (f.id != null ? api.calendar.update(slot, f.id, draft) : api.calendar.add(slot, draft)), () => {
        this.form = null;
        this.sel = day;
        this.month = day.slice(0, 7);
        this.clearKept('cal-title', 'cal-day', 'cal-time', 'cal-end');
      });
    });
    this.on('[data-delete]', () => {
      if (!this.removing) {
        this.removing = true;
        return this.render(true);
      }
      const id = this.form!.id!;
      this.act(() => api.calendar.remove(slot, id), () => {
        this.form = null;
        this.removing = false;
      });
    });
  }
}
