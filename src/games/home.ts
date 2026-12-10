// The beach house's newer corners: the time-capsule bottle in the living
// room, the cookbook in the kitchen, the photo wall upstairs, and the dog.

import { api, type Capsule, type HomeState, type Slot } from '../net/api';
import { RECIPE_IDEAS, RECIPE_MOODS } from '../shared/recipes';
import { localDay } from '../shared/stories';
import { animate } from 'motion';
import { cap, esc, SharedCard } from './base';
import './home.css';

const DAY = 86_400_000;
const nice = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
const short = (t: number) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const daysTo = (day: string, from: string) => Math.round((Date.parse(`${day}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / DAY);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

abstract class HomeCard extends SharedCard<HomeState> {
  protected pollMs = 12000;
  protected load(slot: Slot) {
    return api.home.get(slot, localDay());
  }
  protected send(slot: Slot, path: string, body: Record<string, unknown> = {}, then?: () => void) {
    return this.act(() => api.home.post(slot, localDay(), path, body), then);
  }
}

// ---------- the bottle: notes sealed until a day you choose ----------

export class BottleCard extends HomeCard {
  protected icon = '🍾';
  protected title = 'Message in a bottle';
  private openId: number | null = null;
  private removing = false;
  private popped = false;

  protected reset() {
    this.openId = null;
    this.removing = false;
    this.popped = false;
  }
  protected extraKey() {
    return [this.openId, this.removing, this.popped];
  }

  protected html(s: HomeState) {
    const c = s.capsules.find((x) => x.id === this.openId);
    return c ? this.one(s, c) : this.shelf(s);
  }

  private countdown(s: HomeState, c: Capsule) {
    const n = daysTo(c.openOn, s.day);
    return n <= 0 ? 'ready to open' : n === 1 ? 'opens tomorrow' : `opens in ${n} days`;
  }

  private shelf(s: HomeState) {
    const row = (c: Capsule) => {
      const n = c.counts.a + c.counts.b;
      return `
        <li><button class="bt-row ${c.ready && !c.opened ? 'ready' : ''}" data-open="${c.id}">
          <span class="bt-ico">${c.opened ? '📜' : c.ready ? '🎉' : '🍾'}</span>
          <span class="bt-text"><b>${esc(c.title)}</b>
            <small>${c.opened ? `opened ${short(c.opened)}` : `${nice(c.openOn)} · ${this.countdown(s, c)}`}</small>
            <small>${n} ${n === 1 ? 'note' : 'notes'} inside</small></span>
          <span class="bt-go">›</span>
        </button></li>`;
    };
    const sealed = s.capsules.filter((c) => !c.opened);
    const opened = s.capsules.filter((c) => c.opened).sort((a, b) => b.opened! - a.opened!);
    const min = localDay(new Date(Date.now() + DAY));
    return `
      ${this.head('<p class="muted">Seal little notes in a bottle. Nobody can read them until the day you pick.</p>')}
      ${this.errorHtml()}
      ${sealed.length ? `<ul class="bt-list">${sealed.map(row).join('')}</ul>` : '<p class="muted">No bottles yet. Seal the first one!</p>'}
      <details class="g-past" data-id="new" ${sealed.length ? '' : 'open'}><summary>＋ Seal a new bottle</summary>
        <div class="g-ask bt-new">
          <div class="row"><input data-keep="title" maxlength="60" placeholder="What is it for? (Our anniversary…)" /></div>
          <label class="bt-date">Open it on <input type="date" data-keep="date" min="${min}" /></label>
          <button class="btn primary" data-seal>Seal the bottle</button>
        </div>
      </details>
      ${opened.length ? `<details class="g-past" data-id="opened"><summary>Opened bottles (${opened.length}) 📜</summary><ul class="bt-list">${opened.map(row).join('')}</ul></details>` : ''}
      ${this.footer()}`;
  }

  private one(s: HomeState, c: Capsule) {
    const { mine, theirs, them } = this.names();
    const back = '<button class="g-link lv-back" data-back>‹ All bottles</button>';
    const remove = this.removing
      ? '<button class="g-pill" data-remove>Really throw it back in the sea?</button>'
      : '<button class="g-link tiny" data-ask-remove>remove this bottle</button>';
    if (c.opened && c.notes) {
      const notes = c.notes
        .map(
          (n, i) => `
          <li class="tray-note ${n.from === mine ? 'mine' : ''} ${this.popped ? 'bt-pop' : ''}" style="--d:${i * 90}ms">
            <p>${esc(n.text).replace(/\n/g, '<br>')}</p>
            <small>${n.from === mine ? 'You' : cap(them)} · written ${short(n.created)}</small>
          </li>`,
        )
        .join('');
      return `
        ${back}
        <div class="sheet-icon">📜</div><h2>${esc(c.title)}</h2>
        <p class="muted">Sealed ${short(c.created)} · opened ${short(c.opened)}</p>
        ${this.errorHtml()}
        <ul class="tray-notes">${notes || '<li class="tray-note empty">The bottle was empty… but the thought was there ♡</li>'}</ul>
        ${remove}
        ${this.footer()}`;
    }
    if (c.ready) {
      return `
        ${back}
        <div class="sheet-icon bt-wiggle">🍾</div><h2>${esc(c.title)}</h2>
        <p class="muted">It's time! ${c.counts.a + c.counts.b} ${c.counts.a + c.counts.b === 1 ? 'note is' : 'notes are'} waiting inside.<br />Best opened together.</p>
        ${this.errorHtml()}
        <button class="btn primary" data-pop>Pop the cork 🎉</button>
        ${this.footer()}`;
    }
    const n = daysTo(c.openOn, s.day);
    return `
      ${back}
      <div class="sheet-icon">🍾</div><h2>${esc(c.title)}</h2>
      <div class="bt-count"><b>${n}</b><span>${n === 1 ? 'day' : 'days'} until ${nice(c.openOn)}</span></div>
      ${this.errorHtml()}
      <div class="row"><textarea data-keep="note" maxlength="1200" rows="4" placeholder="Something for future us to read…"></textarea></div>
      <button class="btn primary" data-slip>Slip it inside</button>
      <p class="muted bt-in">You've put in <b>${c.counts[mine]}</b>. ${cap(them)} has put in <b>${c.counts[theirs]}</b>.<br />No peeking until the day!</p>
      ${remove}
      ${this.footer()}`;
  }

  protected wire(root: HTMLElement, slot: Slot) {
    this.wireCommon();
    const go = (id: number | null) => {
      this.openId = id;
      this.removing = false;
      this.popped = false;
      this.error = '';
      this.render(true);
      this.panels.el.scrollTop = 0;
    };
    this.on('[data-open]', (el) => go(Number(el.dataset.open)));
    this.on('[data-back]', () => go(null));
    this.on('[data-seal]', () => {
      const title = root.querySelector<HTMLInputElement>('[data-keep="title"]')!;
      const date = root.querySelector<HTMLInputElement>('[data-keep="date"]')!;
      if (!title.value.trim()) return title.focus();
      if (!date.value) return date.focus();
      const before = new Set(this.state!.capsules.map((c) => c.id));
      this.send(slot, 'capsule', { title: title.value, openOn: date.value }, () => {
        this.clearKept('title', 'date');
        // straight into the new bottle, to write the first note
        this.openId = this.state!.capsules.find((c) => !before.has(c.id))?.id ?? null;
      });
    });
    this.on('[data-slip]', () => {
      const ta = root.querySelector<HTMLTextAreaElement>('[data-keep="note"]')!;
      if (!ta.value.trim()) return ta.focus();
      this.send(slot, 'capsule-note', { id: this.openId, text: ta.value }, () => this.clearKept('note'));
    });
    this.on('[data-pop]', () => this.send(slot, 'capsule-open', { id: this.openId }, () => (this.popped = true)));
    this.on('[data-ask-remove]', () => {
      this.removing = true;
      this.render(true);
    });
    this.on('[data-remove]', () => this.send(slot, 'capsule-remove', { id: this.openId }, () => (this.openId = null)));
  }
}

// ---------- the kitchen: recipes to try together ----------

type KTab = 'try' | 'made';
type Dish = { name: string; icon: string; id: number | null };

export class KitchenCard extends HomeCard {
  protected icon = '🍳';
  protected title = 'The kitchen';
  private tab: KTab = 'try';
  private mood: string | null = null;
  private ideas: number[] = [];
  private tonight: { name: string; icon: string; id: number | null } | null = null;
  private removing: number | null = null;
  /** the wheel on screen while it spins: what's on it, and where it will stop */
  private wheel: { items: Dish[]; stop: number; at: number; spin: boolean } | null = null;
  private spinSoon = false;

  protected reset() {
    this.wheel = null;
    this.spinSoon = false;
    this.tab = this.section === 'made' ? 'made' : 'try';
    this.mood = null;
    this.ideas = [];
    this.tonight = null;
    this.removing = null;
  }
  protected extraKey() {
    return [this.tab, this.mood, this.ideas, this.tonight, this.removing, this.wheel];
  }
  protected async load(slot: Slot) {
    const s = await super.load(slot);
    // came in by the pot on the stove: the wheel spins straight away
    if (this.section === 'pot' && !this.tonight) {
      this.section = undefined;
      this.spinSoon = true;
    }
    return s;
  }

  /** while the wheel turns, news from the other phone waits (a redraw would jolt it) */
  protected async refresh() {
    if (this.wheel?.spin) return;
    return super.refresh();
  }

  /** what goes on the wheel: our own list first, topped up with ideas so it's never too bare */
  private dishes(s: HomeState): Dish[] {
    const open = s.recipes.filter((r) => !r.made).map((r) => ({ name: r.name, icon: '🍲', id: r.id as number | null }));
    const out: Dish[] = [];
    while (out.length < 8 && open.length) out.push(open.splice(Math.floor(Math.random() * open.length), 1)[0]);
    const ideas = RECIPE_IDEAS.filter((i) => !this.has(i.name));
    while (out.length < 6 && ideas.length) {
      const i = ideas.splice(Math.floor(Math.random() * ideas.length), 1)[0];
      out.push({ ...i, id: null });
    }
    return out;
  }

  /** spin the wheel and land on tonight's dinner */
  private cook(s: HomeState) {
    const items = this.dishes(s);
    if (!items.length) return;
    let stop = Math.floor(Math.random() * items.length);
    if (items.length > 1) while (items[stop].name === this.tonight?.name) stop = Math.floor(Math.random() * items.length);
    if (calm()) {
      this.tonight = items[stop];
      return this.render(true);
    }
    // the wheel stays up once it has stopped, so the card doesn't jump; a new spin keeps going from where it stopped
    this.wheel = { items, stop, at: this.wheel ? this.wheel.at % 360 : 0, spin: true };
    this.tonight = null;
    this.render(true);
  }

  private wheelHtml(w: { items: Dish[]; at: number }) {
    const n = w.items.length;
    const a = 360 / n;
    const pt = (deg: number, r: number) => {
      const t = ((deg - 90) * Math.PI) / 180;
      return `${(Math.cos(t) * r).toFixed(2)} ${(Math.sin(t) * r).toFixed(2)}`;
    };
    const fills = ['#ffb36b', '#ffe08a', '#ff9eb0', '#bfe3a8', '#a8d8ff', '#e2c8ff', '#ffc9a3', '#c8f0e0'];
    const slices = w.items
      .map((d, i) => {
        const name = d.name.length > 16 ? d.name.slice(0, 15) + '…' : d.name;
        return `<path d="M0 0 L${pt(i * a, 96)} A96 96 0 0 1 ${pt((i + 1) * a, 96)} Z" fill="${fills[i % fills.length]}" />
          <text transform="rotate(${((i + 0.5) * a - 90).toFixed(2)}) translate(58 0)">${esc(name)}</text>`;
      })
      .join('');
    return `
      <div class="kt-wheel" aria-label="Spinning the wheel">
        <i class="kt-pointer"></i>
        <svg viewBox="-100 -100 200 200" data-wheel style="transform:rotate(${w.at.toFixed(1)}deg)"><circle r="99" fill="#fff" />${slices}<circle r="18" fill="#fff8ec" stroke="#e9c79a" stroke-width="3" /></svg>
        <span class="kt-hub">🥄</span>
      </div>`;
  }

  private deal(mood: string) {
    const all = RECIPE_IDEAS.map((r, i) => ({ r, i })).filter(({ r }) => r.mood === mood && !this.has(r.name));
    const out: number[] = [];
    while (out.length < 3 && all.length) out.push(all.splice(Math.floor(Math.random() * all.length), 1)[0].i);
    this.ideas = out;
  }
  private has(name: string) {
    return this.state!.recipes.some((r) => r.name.toLowerCase() === name.toLowerCase());
  }

  protected html(s: HomeState) {
    const { mine, theirs, them } = this.names();
    const open = s.recipes.filter((r) => !r.made);
    const made = s.recipes.filter((r) => r.made).sort((a, b) => b.made! - a.made!);
    const x = (id: number) =>
      this.removing === id
        ? `<button class="g-pill" data-remove="${id}">Remove?</button>`
        : `<button class="g-link sg-x" data-ask-remove="${id}" aria-label="Remove">✕</button>`;
    const link = (l: string | null) => (l ? `<a class="g-pill" href="${esc(l)}" target="_blank" rel="noopener noreferrer">Recipe ↗</a>` : '');
    const stars = (id: number, n: number | null, mineToo: boolean) =>
      [1, 2, 3, 4, 5]
        .map((i) => (mineToo ? `<button class="kt-star ${n && i <= n ? 'on' : ''}" data-rate="${id}" data-n="${i}" aria-label="${i} stars">★</button>` : `<i class="kt-star ${n && i <= n ? 'on' : ''}">★</i>`))
        .join('');
    const tryList = open
      .map(
        (r) => `
        <li class="sg-item"><div class="sg-text"><b>${esc(r.name)}</b><small>added by ${r.addedBy === mine ? 'you' : them}</small>
          <div class="kt-acts"><button class="g-pill" data-made="${r.id}">We made it ✓</button>${link(r.link)}</div></div>
          <div class="sg-acts">${x(r.id)}</div></li>`,
      )
      .join('');
    const madeList = made
      .map(
        (r) => `
        <li class="sg-item"><div class="sg-text"><b>${esc(r.name)}</b><small>made ${short(r.made!)}</small>
          <div class="kt-rate"><span>You</span><span class="kt-stars">${stars(r.id, r.stars[mine], true)}</span></div>
          <div class="kt-rate"><span>${cap(them)}</span><span class="kt-stars">${r.stars[theirs] ? stars(r.id, r.stars[theirs], false) : '<small>not yet</small>'}</span></div>
          <div class="kt-acts">${link(r.link)}<button class="g-link tiny" data-unmade="${r.id}">not made after all</button></div></div>
          <div class="sg-acts">${x(r.id)}</div></li>`,
      )
      .join('');
    const ideas = this.ideas
      .map((i) => RECIPE_IDEAS[i])
      .map((r, k) => `<li class="kt-idea" style="--d:${k * 60}ms"><span>${r.icon} ${esc(r.name)}</span><button class="g-pill" data-take="${esc(r.name)}">＋ Add</button></li>`)
      .join('');
    return `
      ${this.head(`<p class="muted">${this.tab === 'made' ? 'Everything we\'ve cooked, and how we rated it.' : this.tonight ? 'The pot has decided. Tonight we\'re cooking…' : 'Our list of things to cook together.'}</p>`)}
      ${this.errorHtml()}
      ${this.wheel ? this.wheelHtml(this.wheel) : ''}
      ${
        this.wheel?.spin
          ? ''
          : this.tonight
          ? `<div class="kt-pot"><small>Tonight we're making…</small><b>${this.tonight.icon} ${esc(this.tonight.name)}</b>
              <div>${this.tonight.id == null && !this.has(this.tonight.name) ? `<button class="g-pill" data-take="${esc(this.tonight.name)}">＋ Add to cookbook</button>` : ''}
              <button class="g-link" data-cook>spin again</button></div></div>`
          : this.wheel
          ? ''
          : '<button class="btn primary" data-cook>What should we cook? 🥄</button>'
      }
      <div class="tabs nav"><button class="tab ${this.tab === 'try' ? 'on' : ''}" data-tab="try">To try (${open.length})</button>
        <button class="tab ${this.tab === 'made' ? 'on' : ''}" data-tab="made">We made it (${made.length})</button></div>
      ${
        this.tab === 'try'
          ? `<div class="g-ask kt-add">
              <div class="row"><input data-keep="dish" maxlength="80" placeholder="Something to cook…" /></div>
              <div class="row"><input data-keep="link" maxlength="500" inputmode="url" autocapitalize="off" placeholder="Link to the recipe (if you have one)" /></div>
              <button class="btn" data-add>Add to the cookbook</button>
            </div>
            <p class="lv-label">Need an idea?</p>
            <div class="kt-moods">${RECIPE_MOODS.map((m) => `<button class="g-pill ${this.mood === m.mood ? 'on' : ''}" data-mood="${m.mood}">${m.label}</button>`).join('')}</div>
            ${ideas ? `<ul class="kt-ideas">${ideas}</ul>` : ''}
            ${tryList ? `<p class="lv-label">Our list</p><ul class="sg-list">${tryList}</ul>` : '<p class="muted">Nothing on the list yet.</p>'}`
          : madeList
            ? `<ul class="sg-list">${madeList}</ul>`
            : '<p class="muted">Nothing cooked yet. Tap “We made it” on a recipe once you have!</p>'
      }
      ${this.footer()}`;
  }

  protected wire(root: HTMLElement, slot: Slot) {
    this.wireCommon();
    this.on('[data-tab]', (el) => {
      this.tab = el.dataset.tab as KTab;
      this.removing = null;
      this.render(true);
    });
    this.on('[data-cook]', () => this.cook(this.state!));
    if (this.spinSoon) {
      this.spinSoon = false;
      setTimeout(() => this.live && !this.wheel && this.cook(this.state!), 350);
    }
    // the wheel is up: give it a good spin, slowing to a stop under the pointer
    const svg = root.querySelector<SVGElement>('[data-wheel]');
    if (svg && this.wheel?.spin) {
      const w = this.wheel;
      const a = 360 / w.items.length;
      const land = 360 * 5 - (w.stop + 0.5) * a + (Math.random() - 0.5) * a * 0.5;
      animate(svg, { transform: [`rotate(${w.at}deg)`, `rotate(${land}deg)`] }, { duration: 3.4, ease: [0.12, 0.8, 0.2, 1] }).then(() =>
        setTimeout(() => {
          if (this.wheel !== w) return;
          w.at = land;
          w.spin = false;
          this.tonight = w.items[w.stop];
          if (this.live) this.render(true);
        }, 350),
      );
    }
    this.on('[data-mood]', (el) => {
      this.mood = el.dataset.mood!;
      this.deal(this.mood);
      this.render(true);
    });
    this.on('[data-take]', (el) =>
      this.send(slot, 'recipe', { name: el.dataset.take }, () => {
        if (this.mood) this.deal(this.mood);
      }),
    );
    const add = () => {
      const dish = root.querySelector<HTMLInputElement>('[data-keep="dish"]')!;
      const link = root.querySelector<HTMLInputElement>('[data-keep="link"]')!;
      if (!dish.value.trim()) return dish.focus();
      this.send(slot, 'recipe', { name: dish.value, link: link.value }, () => this.clearKept('dish', 'link'));
    };
    this.on('[data-add]', add);
    root.querySelectorAll<HTMLInputElement>('.kt-add input').forEach((i) => i.addEventListener('keydown', (e) => e.key === 'Enter' && add()));
    this.on('[data-made]', (el) =>
      this.send(slot, 'recipe-made', { id: Number(el.dataset.made) }, () => {
        if (this.tonight?.id === Number(el.dataset.made)) this.tonight = null;
        this.tab = 'made';
      }),
    );
    this.on('[data-unmade]', (el) => this.send(slot, 'recipe-made', { id: Number(el.dataset.unmade), on: false }));
    this.on('[data-rate]', (el) => this.send(slot, 'recipe-rate', { id: Number(el.dataset.rate), stars: Number(el.dataset.n) }));
    this.on('[data-ask-remove]', (el) => {
      this.removing = Number(el.dataset.askRemove);
      this.render(true);
    });
    this.on('[data-remove]', (el) => this.send(slot, 'recipe-remove', { id: Number(el.dataset.remove) }, () => (this.removing = null)));
  }
}

// ---------- the photo wall upstairs ----------

/** shrink a photo from the phone so it travels and stores easily */
export async function shrink(file: Blob, maxSide = 1500, maxBytes = 800_000): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    let side = maxSide;
    let q = 0.84;
    for (let i = 0; i < 6; i++) {
      const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k);
      c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', q));
      if (blob && blob.size < maxBytes) return blob;
      side = Math.round(side * 0.82);
      q -= 0.05;
    }
    throw new Error('too big');
  } finally {
    URL.revokeObjectURL(url);
  }
}

export class WallCard extends HomeCard {
  protected icon = '📸';
  protected title = 'Our memory wall';
  protected pollMs = 20000;
  private draft: { blob: Blob; url: string } | null = null;
  private viewing: string | null = null;
  private removing = false;
  private working = false;

  protected reset() {
    this.drop();
    this.viewing = null;
    this.removing = false;
    this.working = false;
  }
  private drop() {
    if (this.draft) URL.revokeObjectURL(this.draft.url);
    this.draft = null;
  }
  protected extraKey() {
    return [this.draft?.url, this.viewing, this.removing, this.working];
  }

  protected html(s: HomeState) {
    const { mine, them } = this.names();
    const p = s.photos.find((x) => x.key === this.viewing);
    if (p) {
      return `
        <button class="g-link lv-back" data-back>‹ The wall</button>
        ${this.errorHtml()}
        <figure class="wl-big"><img src="/api/photo/${p.key}" alt="${esc(p.caption ?? 'A photo of us')}" />
          <figcaption>${p.caption ? `<b>${esc(p.caption)}</b>` : ''}<small>${p.day ? nice(p.day) : short(p.created)} · pinned by ${p.addedBy === mine ? 'you' : them}</small></figcaption></figure>
        <div class="row"><input data-keep="cap" maxlength="80" placeholder="${p.caption ? 'Change the caption…' : 'Add a caption…'}" /><button class="btn" data-recap>Save</button></div>
        ${this.removing ? '<button class="g-pill" data-remove>Really take it down?</button>' : '<button class="g-link tiny" data-ask-remove>take this photo down</button>'}
        ${this.footer()}`;
    }
    if (this.draft) {
      return `
        ${this.head()}
        ${this.errorHtml()}
        <figure class="wl-big wl-draft"><img src="${this.draft.url}" alt="The photo you picked" /></figure>
        <div class="g-ask">
          <div class="row"><input data-keep="newcap" maxlength="80" placeholder="A little caption…" /></div>
          <label class="bt-date">When was it? <input type="date" data-keep="newday" max="${localDay()}" /></label>
          <button class="btn primary" data-pin>Pin it on the wall 📌</button>
          <button class="g-link" data-cancel>never mind</button>
        </div>
        ${this.footer()}`;
    }
    const tiles = s.photos
      .map((ph, i) => {
        const tilt = ((i * 37) % 9) - 4;
        return `<li><button class="wl-tile" style="--tilt:${tilt}deg" data-view="${ph.key}">
          <img src="/api/photo/${ph.key}" loading="lazy" alt="${esc(ph.caption ?? 'A photo of us')}" />
          <span>${esc(ph.caption ?? (ph.day ? nice(ph.day) : ''))}</span></button></li>`;
      })
      .join('');
    return `
      ${this.head('<p class="muted">Our favourite moments, pinned up under the fairy lights.</p>')}
      ${this.errorHtml()}
      <label class="btn primary wl-pick ${this.working ? 'busy' : ''}">${this.working ? 'Getting it ready…' : '＋ Pin a photo'}
        <input type="file" accept="image/*" data-file hidden /></label>
      ${tiles ? `<ul class="wl-grid">${tiles}</ul>` : '<p class="muted wl-empty">The strings are waiting for their first photo.</p>'}
      ${this.footer()}`;
  }

  protected wire(root: HTMLElement, slot: Slot) {
    this.wireCommon();
    const file = root.querySelector<HTMLInputElement>('[data-file]');
    file?.addEventListener('change', async () => {
      const f = file.files?.[0];
      if (!f) return;
      this.working = true;
      this.error = '';
      this.render(true);
      try {
        const blob = await shrink(f);
        this.drop();
        this.draft = { blob, url: URL.createObjectURL(blob) };
      } catch {
        this.error = "That picture couldn't be read. Try another one?";
      }
      this.working = false;
      if (this.live) this.render(true);
    });
    this.on('[data-cancel]', () => {
      this.drop();
      this.render(true);
    });
    this.on('[data-pin]', () => {
      const d = this.draft!;
      const capt = root.querySelector<HTMLInputElement>('[data-keep="newcap"]')!.value.trim();
      const day = root.querySelector<HTMLInputElement>('[data-keep="newday"]')!.value;
      this.act(() => api.home.photo(slot, localDay(), d.blob, capt, day), () => {
        this.clearKept('newcap', 'newday');
        this.drop();
      });
    });
    this.on('[data-view]', (el) => {
      this.viewing = el.dataset.view!;
      this.removing = false;
      this.render(true);
      this.panels.el.scrollTop = 0;
    });
    this.on('[data-back]', () => {
      this.viewing = null;
      this.render(true);
    });
    this.on('[data-recap]', () => {
      const input = root.querySelector<HTMLInputElement>('[data-keep="cap"]')!;
      if (!input.value.trim()) return input.focus();
      this.send(slot, 'photo-caption', { key: this.viewing, caption: input.value }, () => this.clearKept('cap'));
    });
    this.on('[data-ask-remove]', () => {
      this.removing = true;
      this.render(true);
    });
    this.on('[data-remove]', () => this.send(slot, 'photo-remove', { key: this.viewing }, () => (this.viewing = null)));
  }
}

// ---------- the dog ----------

const HAPPY = ['wags so hard the whole dog wiggles', 'does a happy little snort', 'rolls over for belly rubs', 'leans in for more', 'gives your hand a lick', 'makes the tiniest happy grumble'];

export class PupCard extends HomeCard {
  protected icon = '🐶';
  protected title = 'The dog';
  protected pollMs = 15000;
  /** pets not sent yet (we send them in little batches) */
  private pending = 0;
  private petTimer = 0;
  private line = '';

  protected reset() {
    this.line = '';
  }
  protected extraKey() {
    return [this.line];
  }

  protected html(s: HomeState) {
    const { mine, theirs, them } = this.names();
    const pup = s.pup;
    if (!pup.name) {
      return `
        <div class="pup-face"><img src="/art/pup.webp" alt="A little French bulldog" /></div>
        <h2>He needs a name!</h2>
        <p class="muted">This little Frenchie moved into the beach house. What shall we call him?</p>
        ${this.errorHtml()}
        <div class="row"><input data-keep="pupname" maxlength="20" placeholder="His name…" /><button class="btn primary" data-name>That's him</button></div>
        ${this.footer()}`;
    }
    const name = esc(pup.name);
    const mood = pup.treated[mine] && pup.treated[theirs] ? 'Full of treats and very pleased with himself.' : pup.treated[mine] ? `Had your treat. Waiting for ${them}'s.` : pup.treated[theirs] ? `${cap(them)} gave him a treat today. He's looking at you now.` : 'Looking at the treat jar. Then at you. Then at the treat jar.';
    return `
      <button class="pup-face" data-pet aria-label="Pet ${name}"><img src="/art/pup.webp" alt="" draggable="false" /></button>
      <h2>${name}</h2>
      <p class="muted pup-line">${this.line ? `${name} ${this.line}.` : `Tap ${name} to pet him.`}</p>
      ${this.errorHtml()}
      <div class="pup-nums"><span><b data-pets>${pup.pets + this.pending}</b>pets</span><span><b>${pup.treats}</b>treats</span></div>
      <button class="btn ${pup.treated[mine] ? '' : 'primary'}" data-treat ${pup.treated[mine] ? 'disabled' : ''}>${pup.treated[mine] ? 'Treat given today 🦴' : 'Give a treat 🦴'}</button>
      <p class="muted tiny">${mood}</p>
      <details class="g-past" data-id="rename"><summary>Change his name</summary>
        <div class="row"><input data-keep="pupname" maxlength="20" placeholder="${name}" /><button class="btn" data-name>Save</button></div></details>
      ${this.footer()}`;
  }

  protected wire(root: HTMLElement, slot: Slot) {
    this.wireCommon();
    this.on('[data-name]', () => {
      const input = root.querySelector<HTMLInputElement>('[data-keep="pupname"]')!;
      if (!input.value.trim()) return input.focus();
      this.send(slot, 'pup-name', { name: input.value }, () => this.clearKept('pupname'));
    });
    this.on('[data-treat]', () => this.send(slot, 'pup-treat', {}, () => (this.line = 'crunches it up and asks for another')));
    const face = root.querySelector<HTMLElement>('[data-pet]');
    face?.addEventListener('pointerdown', (e) => {
      this.pending++;
      root.querySelector('[data-pets]')!.textContent = String(this.state!.pup.pets + this.pending);
      if (!calm()) {
        const h = document.createElement('i');
        h.className = 'pup-heart';
        h.textContent = pick(['💛', '❤️', '🧡', '💕']);
        const r = face.getBoundingClientRect();
        h.style.left = `${e.clientX - r.left}px`;
        h.style.top = `${e.clientY - r.top}px`;
        h.style.setProperty('--dx', `${Math.round(Math.random() * 60 - 30)}px`);
        face.appendChild(h);
        setTimeout(() => h.remove(), 900);
        face.classList.remove('boop');
        void face.offsetWidth;
        face.classList.add('boop');
      }
      if (this.pending % 5 === 1) root.querySelector('.pup-line')!.textContent = `${this.state!.pup.name} ${pick(HAPPY)}.`;
      clearTimeout(this.petTimer);
      this.petTimer = window.setTimeout(() => this.flush(slot), 900);
    });
  }

  /** send the pets so far */
  private async flush(slot: Slot) {
    const n = this.pending;
    if (!n) return;
    this.pending = 0;
    try {
      const s = await api.home.post(slot, localDay(), 'pup-pet', { n: Math.min(50, n) });
      if (this.live && !this.pending) this.state = s;
    } catch {
      /* the pets were still enjoyed */
    }
  }
}
