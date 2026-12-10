// The lighthouse: shine a light on your dreams. A shared list of places to
// go, things to do and someday wishes, and the ones that came true.

import { api, type Dream, type DreamKind, type People, type Slot } from '../net/api';
import { esc, SharedCard } from './base';

type State = { people: People; dreams: Dream[] };

const KINDS: { kind: DreamKind; icon: string; label: string; title: string }[] = [
  { kind: 'place', icon: '🌍', label: 'A place', title: 'Places to go' },
  { kind: 'do', icon: '✨', label: 'Something to do', title: 'Things to do' },
  { kind: 'someday', icon: '🏡', label: 'Someday', title: 'Someday' },
];

export class DreamsCard extends SharedCard<State> {
  protected icon = '🌟';
  protected title = 'The lighthouse';
  protected pollMs = 12000;
  private kind: DreamKind = 'place';
  private beam: number | null = null;
  private removing: number | null = null;

  protected reset() {
    this.kind = KINDS.find((k) => k.kind === this.section)?.kind ?? 'place';
    this.beam = null;
    this.removing = null;
  }
  protected extraKey() {
    return [this.kind, this.beam, this.removing];
  }
  protected load(slot: Slot) {
    return api.dreams.get(slot);
  }

  protected html(s: State) {
    const { mine, them } = this.names();
    const open = s.dreams.filter((d) => !d.done);
    const done = s.dreams.filter((d) => d.done).sort((a, b) => b.done! - a.done!);
    // the lighthouse beam lands on one dream
    if ((this.beam == null || !open.some((d) => d.id === this.beam)) && open.length)
      this.beam = open[Math.floor(Math.random() * open.length)].id;
    const lit = open.find((d) => d.id === this.beam);
    const groups = KINDS.map(({ kind, icon, title }) => {
      const items = open
        .filter((d) => d.kind === kind)
        .map(
          (d) => `
          <li class="sg-item mv-item">
            <div class="sg-text"><b>${esc(d.text)}</b><small>added by ${d.addedBy === mine ? 'you' : them}${d.due ? ` · ⏳ by ${esc(d.dueLabel ?? new Date(`${d.due}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }))}` : ''}${d.onGlobe ? ' · 📍 on the globe' : ''}</small></div>
            <div class="sg-acts">
              <button class="g-pill" data-done="${d.id}">Done ✓</button>
              ${this.removing === d.id ? `<button class="g-pill" data-remove="${d.id}">Remove?</button>` : `<button class="g-link sg-x" data-ask-remove="${d.id}" aria-label="Remove">✕</button>`}
            </div>
          </li>`,
        )
        .join('');
      return items ? `<p class="lv-label">${icon} ${title}</p><ul class="sg-list">${items}</ul>` : '';
    }).join('');
    const came = done
      .map(
        (d) => `
        <li class="sg-item mv-item"><div class="sg-text"><b>${KINDS.find((k) => k.kind === d.kind)!.icon} ${esc(d.text)}</b>
          <small>came true ${new Date(d.done!).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</small>
          ${d.doneNote ? `<p class="sg-note">“${esc(d.doneNote)}”</p>` : ''}
          ${d.photo ? `<img class="dr-memory" src="/api/photo/${d.photo}" alt="" loading="lazy" />` : ''}</div>
          <div class="sg-acts"><button class="g-link" data-undo="${d.id}">undo</button></div></li>`,
      )
      .join('');
    return `
      ${this.head('<p class="muted">Shine a light on your wishes: places to go, things to do, someday.</p>')}
      ${this.errorHtml()}
      ${lit ? `<div class="beam"><small>The light shines on…</small><b>${esc(lit.text)}</b>${open.length > 1 ? '<button class="g-link" data-shine>shine somewhere else</button>' : ''}</div>` : ''}
      <div class="g-ask dream-add">
        <div class="row"><input data-keep="dream" maxlength="160" placeholder="One day we'll…" /></div>
        <div class="lv-who">${KINDS.map((k) => `<button class="g-pill ${this.kind === k.kind ? 'on' : ''}" data-kind="${k.kind}">${k.icon} ${k.label}</button>`).join('')}</div>
        <button class="btn primary" data-add>Add our dream</button>
      </div>
      ${groups || '<p class="muted">No wishes yet. Add the first one!</p>'}
      ${came ? `<details class="g-past" data-id="done"><summary>Wishes that came true (${done.length}) 🌟</summary><ul class="sg-list">${came}</ul></details>` : ''}
      ${this.footer()}`;
  }

  protected wire(root: HTMLElement, slot: Slot) {
    this.wireCommon();
    this.on('[data-kind]', (el) => {
      this.kind = el.dataset.kind as DreamKind;
      root.querySelectorAll('[data-kind]').forEach((b) => b.classList.toggle('on', b === el));
    });
    const add = () => {
      const input = root.querySelector<HTMLInputElement>('[data-keep="dream"]')!;
      const text = input.value.trim();
      if (!text) return input.focus();
      this.act(() => api.dreams.add(slot, text, this.kind), () => this.clearKept('dream'));
    };
    this.on('[data-add]', add);
    root.querySelector<HTMLInputElement>('[data-keep="dream"]')?.addEventListener('keydown', (e) => e.key === 'Enter' && add());
    this.on('[data-shine]', () => {
      const open = this.state!.dreams.filter((d) => !d.done && d.id !== this.beam);
      this.beam = open[Math.floor(Math.random() * open.length)].id;
      this.render(true);
    });
    this.on('[data-done]', (el) => this.act(() => api.dreams.done(slot, Number(el.dataset.done), true)));
    this.on('[data-undo]', (el) => this.act(() => api.dreams.done(slot, Number(el.dataset.undo), false)));
    this.on('[data-ask-remove]', (el) => {
      this.removing = Number(el.dataset.askRemove);
      this.render(true);
    });
    this.on('[data-remove]', (el) => this.act(() => api.dreams.remove(slot, Number(el.dataset.remove)), () => (this.removing = null)));
  }
}
