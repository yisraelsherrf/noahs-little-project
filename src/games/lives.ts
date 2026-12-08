// "Imaginary lives" on the bookshelf: pick a pretend life (a bakery by the
// sea, a lighthouse, a camper van…) and fill it in together. For each little
// question, the other's answer shows once you've given yours.

import { api, type Life, type LifeSummary, type People, type Slot } from '../net/api';
import { SCENARIOS } from '../shared/lives';
import { SharedCard, cap, esc } from './base';

type State = { people: People; lives?: LifeSummary[]; life?: Life };
type View = { page: 'list' } | { page: 'pick' } | { page: 'life'; id: number };

export class LivesCard extends SharedCard<State> {
  protected icon = '📖';
  protected title = 'Imaginary lives';
  private view: View = { page: 'list' };
  private offer: number[] = [];
  private editing = new Set<number>();

  protected reset() {
    this.view = { page: 'list' };
    this.editing.clear();
  }
  protected extraKey() {
    return [this.view, this.offer, [...this.editing]];
  }

  protected async load(slot: Slot): Promise<State> {
    if (this.view.page === 'life') return api.lives.one(slot, this.view.id);
    return api.lives.list(slot);
  }

  private go(view: View) {
    this.view = view;
    this.editing.clear();
    this.error = '';
    this.state = null;
    this.set(this.head('<div class="g-dots"><i></i><i></i><i></i></div>'));
    this.panels.el.scrollTop = 0;
    this.refresh();
  }

  protected html(s: State) {
    if (this.view.page === 'life' && s.life) return this.lifeHtml(s.life);
    if (this.view.page === 'pick') return this.pickHtml(s.lives ?? []);
    return this.listHtml(s.lives ?? []);
  }

  // ---------- all your lives ----------

  private listHtml(lives: LifeSummary[]) {
    const { mine, theirs, them } = this.names();
    const items = lives
      .map((l) => {
        const done = l[mine] === l.total && l[theirs] === l.total;
        return `
          <button class="lv-item" data-open="${l.id}">
            <span class="lv-icon">${l.icon}</span>
            <span class="lv-text"><b>${esc(l.title)}</b>
              <small>${done ? '✨ All filled in' : `You ${l[mine]}/${l.total} · ${cap(them)} ${l[theirs]}/${l.total}`}</small></span>
            <span class="lv-go">›</span>
          </button>`;
      })
      .join('');
    return `
      ${this.head('<p class="muted">Dream up another life together, and see who would do what.</p>')}
      ${this.errorHtml()}
      <button class="btn primary" data-new>Start a new life ✨</button>
      ${items ? `<div class="lv-list"><p class="lv-label">Our lives so far</p>${items}</div>` : ''}
      ${this.footer()}`;
  }

  // ---------- choosing a new one ----------

  private shuffleOffer(lives: LifeSummary[]) {
    const started = new Set(lives.map((l) => l.scenario));
    let pool = SCENARIOS.map((_, i) => i).filter((i) => !started.has(i));
    if (pool.length < 3) pool = SCENARIOS.map((_, i) => i);
    const out: number[] = [];
    while (out.length < 3 && pool.length) out.push(...pool.splice(Math.floor(Math.random() * pool.length), 1));
    this.offer = out;
  }

  private pickHtml(lives: LifeSummary[]) {
    if (!this.offer.length) this.shuffleOffer(lives);
    const cards = this.offer
      .map(
        (i) => `
        <button class="lv-pick" data-scenario="${i}">
          <span class="lv-icon">${SCENARIOS[i].icon}</span><b>${esc(SCENARIOS[i].title)}</b>
        </button>`,
      )
      .join('');
    return `
      <button class="g-link lv-back" data-back>‹ Our lives</button>
      ${this.head('<p class="muted">Pick a life to imagine…</p>')}
      ${this.errorHtml()}
      <div class="lv-picks">${cards}</div>
      <div class="g-links"><button class="g-link" data-shuffle>Show me others</button></div>
      <div class="g-ask">
        <p class="lv-label">…or dream up your own</p>
        <div class="row"><input data-keep="title" maxlength="80" placeholder="We live on a tiny island…" /></div>
        <button class="btn" data-custom>Start this life</button>
      </div>`;
  }

  // ---------- one life ----------

  private whoName(v: string | null) {
    const s = this.state!;
    if (v === 'both') return 'Both of us';
    if (v === 'a' || v === 'b') return esc(s.people[v] ?? '?');
    return '';
  }

  private lifeHtml(life: Life) {
    const { them, mine } = this.names();
    const s = this.state!;
    const allDone = life.prompts.every((p) => p.me != null && p.youDone);
    const prompts = life.prompts
      .map((p, i) => {
        let mineHtml: string;
        let theirsHtml: string;
        if (p.who) {
          const opt = (v: string, label: string) =>
            `<button class="g-pill ${p.me === v ? 'on' : ''}" data-who="${i}" data-value="${v}">${label}</button>`;
          // the same order on both phones
          mineHtml = `<div class="lv-who">${opt('a', esc(s.people.a ?? (mine === 'a' ? 'Me' : cap(them))))}${opt('b', esc(s.people.b ?? (mine === 'b' ? 'Me' : cap(them))))}${opt('both', 'Both of us')}</div>`;
          theirsHtml =
            p.me == null
              ? p.youDone
                ? `<p class="lv-theirs muted">✓ ${cap(them)} answered. Pick yours to see!</p>`
                : ''
              : p.you != null
                ? `<p class="lv-theirs">${cap(them)} says: <b>${this.whoName(p.you)}</b>${p.you === p.me ? ' 💞 you agree!' : ''}</p>`
                : `<p class="lv-theirs muted">${cap(them)} hasn't picked yet</p>`;
        } else if (p.me == null || this.editing.has(i)) {
          mineHtml = `
            <div class="row"><input data-keep="p${i}" maxlength="240" placeholder="Your idea…" value="${esc(p.me ?? '')}" /></div>
            <button class="btn lv-save" data-save="${i}">Save</button>`;
          theirsHtml = p.youDone && p.me == null ? `<p class="lv-theirs muted">✓ ${cap(them)} answered. Write yours to see!</p>` : '';
        } else {
          mineHtml = `<p class="lv-mine"><span>You</span>${esc(p.me)} <button class="g-link" data-edit="${i}">edit</button></p>`;
          theirsHtml =
            p.you != null
              ? `<p class="lv-mine"><span>${cap(them)}</span>${esc(p.you)}</p>`
              : `<p class="lv-theirs muted">${cap(them)} hasn't answered yet</p>`;
        }
        return `<div class="lv-prompt"><p class="lv-q">${esc(p.q)}</p>${mineHtml}${theirsHtml}</div>`;
      })
      .join('');
    return `
      <button class="g-link lv-back" data-back>‹ Our lives</button>
      <div class="sheet-icon">${life.icon}</div>
      <h2 class="lv-title">${esc(life.title)}</h2>
      <p class="muted">Imagine it… then answer each one.</p>
      ${this.errorHtml()}
      ${allDone ? '<p class="rv-match">✨ This life is all filled in ✨</p>' : ''}
      <div class="lv-prompts">${prompts}</div>
      ${this.footer()}`;
  }

  // ---------- buttons ----------

  protected wire(root: HTMLElement, slot: Slot) {
    this.wireCommon();
    this.on('[data-new]', () => {
      this.offer = [];
      this.go({ page: 'pick' });
    });
    this.on('[data-back]', () => this.go({ page: 'list' }));
    this.on('[data-open]', (el) => this.go({ page: 'life', id: Number(el.dataset.open) }));
    this.on('[data-shuffle]', () => {
      this.shuffleOffer(this.state!.lives ?? []);
      this.render(true);
    });
    const started = (s: State) => {
      if (s.life) this.view = { page: 'life', id: s.life.id };
      return s;
    };
    this.on('[data-scenario]', (el) => this.act(async () => started(await api.lives.start(slot, { scenario: Number(el.dataset.scenario) }))));
    this.on('[data-custom]', () => {
      const input = root.querySelector<HTMLInputElement>('[data-keep="title"]')!;
      const title = input.value.trim();
      if (!title) return input.focus();
      this.act(async () => started(await api.lives.start(slot, { title })), () => this.clearKept('title'));
    });
    const life = this.state!.life;
    if (!life) return;
    this.on('[data-who]', (el) => this.act(() => api.lives.answer(slot, life.id, Number(el.dataset.who), el.dataset.value!)));
    this.on('[data-edit]', (el) => {
      this.editing.add(Number(el.dataset.edit));
      this.render(true);
      root.querySelector<HTMLInputElement>(`[data-keep="p${el.dataset.edit}"]`)?.focus();
    });
    root.querySelectorAll<HTMLInputElement>('[data-keep^="p"]').forEach((input) =>
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') root.querySelector<HTMLButtonElement>(`[data-save="${input.dataset.keep!.slice(1)}"]`)?.click();
      }),
    );
    this.on('[data-save]', (el) => {
      const i = Number(el.dataset.save);
      const input = root.querySelector<HTMLInputElement>(`[data-keep="p${i}"]`)!;
      const value = input.value.trim();
      if (!value) return input.focus();
      this.act(() => api.lives.answer(slot, life.id, i, value), () => {
        this.editing.delete(i);
        this.clearKept(`p${i}`);
      });
    });
  }
}
