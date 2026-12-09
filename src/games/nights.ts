// The dream log, on the window seat in the lamp room: write last night's
// dream down before it floats away, read the other one's over coffee, and
// leave a little reaction. Nothing here judges or explains a dream; the two
// of you do that.

import { canDictate, wireDictate } from '../ui/dictate';
import { api, ApiError, type NightDraft, type NightDream, type NightMood, type NightReact, type NightShare, type NightsState, type Slot } from '../net/api';
import { localDay } from '../shared/stories';
import { cap, esc, SharedCard } from './base';
import './nights.css';

const MOODS: { id: NightMood; icon: string; label: string }[] = [
  { id: 'sweet', icon: '☀️', label: 'Sweet' },
  { id: 'magic', icon: '🌈', label: 'Magical' },
  { id: 'funny', icon: '😂', label: 'Funny' },
  { id: 'strange', icon: '🌫️', label: 'Strange' },
  { id: 'sad', icon: '🌧️', label: 'Sad' },
  { id: 'scary', icon: '⛈️', label: 'Scary' },
];
const MOOD = Object.fromEntries(MOODS.map((m) => [m.id, m]));
const REACTS: { id: NightReact; icon: string; label: string }[] = [
  { id: 'aww', icon: '🫶', label: 'Aww' },
  { id: 'whoa', icon: '😮', label: 'Whoa' },
  { id: 'haha', icon: '😂', label: 'Haha' },
  { id: 'breakfast', icon: '☕', label: 'Tell me over breakfast' },
];
const REACT = Object.fromEntries(REACTS.map((r) => [r.id, r]));
const SHARES: { id: NightShare; icon: string; label: string; hint: (them: string) => string }[] = [
  { id: 'all', icon: '🌙', label: 'Share it', hint: (t) => `${cap(t)} can read it and leave a reaction.` },
  { id: 'title', icon: '🤫', label: 'Just the name', hint: (t) => `${cap(t)} sees the name only. Tell the rest in person.` },
  { id: 'me', icon: '🔒', label: 'Just for me', hint: () => 'Only you can see this one.' },
];
const DRAFT = 'olw.dreamlog.draft';

type Form = Omit<NightDraft, 'title' | 'text'>;

/** a tidied dream starts with its key moments, one "• " line each */
const KEYS = 'Key moments';
const splitKeys = (t: string) => {
  const lines = t.replace(/\r/g, '').split('\n');
  if (lines[0]?.trim() !== KEYS) return { keys: [] as string[], body: t.trim() };
  let i = 1;
  const keys: string[] = [];
  while (i < lines.length && /^\s*•/.test(lines[i])) keys.push(lines[i++].replace(/^\s*•\s*/, '').trim());
  return { keys, body: lines.slice(i).join('\n').trim() };
};
const joinKeys = (keys: string[], body: string) => (keys.length ? `${KEYS}\n${keys.map((k) => `• ${k}`).join('\n')}\n\n${body}` : body);

const paragraphs = (t: string) => {
  const { keys, body } = splitKeys(t);
  const words = body
    .split(/\n+/)
    .filter((p) => p.trim())
    .map((p) => `<p>${esc(p)}</p>`)
    .join('');
  return keys.length ? `<div class="dl-keys"><p class="dl-keys-h">${KEYS}</p><ul>${keys.map((k) => `<li>${esc(k)}</li>`).join('')}</ul></div>${words}` : words;
};

function addDays(day: string, n: number) {
  const [y, m, d] = day.split('-').map(Number);
  return localDay(new Date(y, m - 1, d + n));
}

/** the night a dream came from, named by the morning after */
function nightName(day: string, today: string) {
  if (day === today) return 'Last night';
  if (day === addDays(today, -1)) return 'The night before';
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

export class NightsCard extends SharedCard<NightsState> {
  protected icon = '🌙';
  protected title = 'Dream log';
  /** the dream being written (or fixed); null while the pen is down */
  private form: Form | null = null;
  private show: 'both' | 'mine' | 'theirs' = 'both';
  /** whose take is being written, and which dream is about to be thrown away */
  private noting: number | null = null;
  private deleting: number | null = null;
  /** the exact words from before a tidy, so it can be undone */
  private raw: { title: string; text: string } | null = null;
  private tidying = false;
  private marked = false;
  private sent = '';
  /** opened from the dashboard's "Log a dream": go straight to the notebook */
  writeNext = false;

  protected reset() {
    this.form = null;
    this.noting = null;
    this.deleting = null;
    this.marked = false;
    this.sent = '';
  }
  protected extraKey() {
    return [this.form, this.show, this.noting, this.deleting, this.sent];
  }
  protected load(slot: Slot) {
    // opening the log is what makes the other one's new dreams "seen"
    if (!this.marked) {
      this.marked = true;
      return api.nights.seen(slot);
    }
    return api.nights.get(slot);
  }

  protected html(s: NightsState) {
    const today = localDay();
    const { them } = this.names();
    const wroteToday = s.dreams.some((d) => d.mine && d.night === today);
    const list = s.dreams.filter((d) => this.show === 'both' || (this.show === 'mine') === d.mine);
    const nights = [...new Set(list.map((d) => d.night))];
    const body = nights.length
      ? nights
          .map(
            (n) => `<section class="dl-night"><p class="dl-date">${nightName(n, today)}</p>
              ${list.filter((d) => d.night === n).map((d) => this.dreamHtml(d)).join('')}</section>`,
          )
          .join('')
      : s.dreams.length
        ? `<p class="muted dl-empty">${this.show === 'mine' ? "You haven't written one down yet." : `${cap(them)} hasn't shared one yet.`}</p>`
        : `<div class="dl-empty"><p>🌙</p><p class="muted">No dreams yet. Keep your phone close tonight, and write the first one down when you wake up. Even a fragment counts.</p></div>`;
    const pen = this.form
      ? this.formHtml(today)
      : `<button class="dl-start ${wroteToday ? '' : 'fresh'}" data-start>
          <span class="dl-moon" aria-hidden="true">🌙</span>
          <span><b>${wroteToday ? 'Another dream?' : 'Last night I dreamt…'}</b><small>Write it down before it floats away</small></span>
        </button>`;
    return `
      ${this.head()}
      ${this.errorHtml()}
      ${this.sent ? `<p class="dl-sent" role="status">${esc(this.sent)}</p>` : ''}
      ${pen}
      ${
        s.dreams.length
          ? `<div class="dl-tabs" role="tablist">${(['both', 'mine', 'theirs'] as const)
              .map((t) => `<button class="g-pill ${this.show === t ? 'on' : ''}" role="tab" aria-selected="${this.show === t}" data-show="${t}">${t === 'both' ? 'Both' : t === 'mine' ? 'Mine' : cap(them)}</button>`)
              .join('')}</div>`
          : ''
      }
      <div class="dl-list">${body}</div>
      ${s.dreams.length ? this.statsHtml(s, today) : ''}
      ${this.footer()}`;
  }

  /** the open notebook: the words first, everything else optional */
  private formHtml(today: string) {
    const f = this.form!;
    const { them } = this.names();
    const nights = [0, -1, -2, -3, -4, -5, -6].map((n) => addDays(today, n));
    if (!nights.includes(f.night)) nights.push(f.night);
    const pill = (attr: string, on: boolean, html: string, label?: string) =>
      `<button class="g-pill ${on ? 'on' : ''}" ${attr} aria-pressed="${on}"${label ? ` aria-label="${label}"` : ''}>${html}</button>`;
    return `
      <div class="dl-pen">
        <label class="dl-when"><span>From</span>
          <select data-night aria-label="Which night">${nights
            .map((n) => `<option value="${n}" ${n === f.night ? 'selected' : ''}>${nightName(n, today)}</option>`)
            .join('')}</select></label>
        <input class="dl-title-in" data-keep="dl-title" maxlength="80" placeholder="Give it a name (optional)" aria-label="Name of the dream" autocomplete="off" />
        <textarea data-keep="dl-text" rows="6" maxlength="3000" placeholder="A place, a face, a feeling… even a fragment counts." aria-label="Your dream"></textarea>
        <div class="dl-tools">
          ${canDictate() ? '<button class="dic" data-dictate type="button"></button>' : ''}
          <button class="dic tidy" data-tidy type="button" hidden></button>
        </div>
        <p class="dl-label">Dream weather</p>
        <div class="dl-pills">${MOODS.map((m) => pill(`data-mood="${m.id}"`, f.mood === m.id, `${m.icon} ${m.label}`)).join('')}</div>
        <div class="dl-pills">
          ${pill('data-flag="lucid"', f.lucid, '✨ I knew I was dreaming')}
          ${pill('data-flag="recurring"', f.recurring, '🔁 Had it before')}
          ${pill('data-flag="you"', f.you, `💛 ${cap(them)} was in it`)}
        </div>
        <p class="dl-label">Who can read it</p>
        <div class="dl-pills dl-share" role="radiogroup" aria-label="Who can read it">${SHARES.map(
          (o) => `<button class="g-pill ${f.share === o.id ? 'on' : ''}" role="radio" aria-checked="${f.share === o.id}" data-share="${o.id}">${o.icon} ${o.label}</button>`,
        ).join('')}</div>
        <p class="tiny muted dl-hint">${esc(SHARES.find((o) => o.id === f.share)!.hint(them))}</p>
        <button class="btn primary" data-save>${f.id ? 'Save changes' : 'Save to the log'}</button>
        <button class="g-link" data-cancel>${f.id ? 'Never mind' : 'Not now'}</button>
      </div>`;
  }

  private dreamHtml(d: NightDream) {
    const { them } = this.names();
    const who = d.mine ? 'You' : cap(them);
    const mood = d.mood ? MOOD[d.mood] : null;
    const tags = [
      d.lucid ? '<span class="dl-tag">✨ Lucid</span>' : '',
      d.recurring ? '<span class="dl-tag">🔁 Again</span>' : '',
      d.you ? `<span class="dl-tag gold">💛 ${d.mine ? `${cap(them)} was in it` : 'You were in it!'}</span>` : '',
      d.mine && d.share === 'me' ? '<span class="dl-tag">🔒 Just for you</span>' : '',
      d.mine && d.share === 'title' ? '<span class="dl-tag">🤫 Name only</span>' : '',
    ].join('');
    const words = d.text == null ? `<p class="muted dl-secret">🤫 ${cap(them)} will tell you this one in person.</p>` : `<div class="dl-words">${paragraphs(d.text)}</div>`;
    let after = '';
    if (d.mine) {
      const theirs = [
        d.react ? `<p class="dl-got">${REACT[d.react].icon} ${cap(them)}: ${REACT[d.react].label}</p>` : '',
        d.note ? `<p class="dl-got">💭 ${cap(them)} thinks: “${esc(d.note)}”</p>` : '',
      ].join('');
      after =
        this.deleting === d.id
          ? `<div class="dl-actions"><span class="tiny">Throw this dream away?</span><button class="g-link danger" data-del-yes="${d.id}">Yes, delete it</button><button class="g-link" data-del-no>Keep it</button></div>`
          : `${theirs}<div class="dl-actions"><button class="g-link" data-edit="${d.id}">edit</button><button class="g-link" data-del="${d.id}">delete</button></div>`;
    } else {
      const reacts = REACTS.map(
        (r) => `<button class="g-pill ${d.react === r.id ? 'on' : ''}" data-react="${r.id}" data-id="${d.id}" aria-pressed="${d.react === r.id}">${r.icon} ${r.label}</button>`,
      ).join('');
      const note =
        this.noting === d.id
          ? `<div class="dl-note"><input data-keep="dl-note-${d.id}" maxlength="300" placeholder="What do you think it means?" aria-label="Your take on the dream" autocomplete="off" enterkeyhint="send" />
              <button class="btn small" data-note-save="${d.id}">Send</button></div>`
          : d.note
            ? `<p class="dl-got mine">💭 Your take: “${esc(d.note)}” <button class="g-link" data-note="${d.id}">change</button></p>`
            : `<button class="g-link" data-note="${d.id}">💭 What do you think it means?</button>`;
      after = `
        <div class="dl-reacts">${reacts}</div>
        ${note}
        ${d.mood === 'scary' ? `<button class="g-link dl-light" data-light>💛 Send ${cap(them)} a light</button>` : ''}`;
    }
    return `
      <article class="dl-dream ${d.mine ? 'mine' : 'theirs'} ${d.mood ? `m-${d.mood}` : ''}">
        <header>
          <span class="dl-mood" aria-hidden="true">${mood?.icon ?? '🌙'}</span>
          <div><b>${esc(d.title ?? 'A dream')}</b><small>${who}${mood ? ` · ${mood.label}` : ''}${d.edited ? ' · edited' : ''}</small></div>
        </header>
        ${tags ? `<div class="dl-tags">${tags}</div>` : ''}
        ${words}
        ${after}
      </article>`;
  }

  /** this month at a glance: a dot for every night, coloured by its dream's weather */
  private statsHtml(s: NightsState, today: string) {
    const { them } = this.names();
    const [y, m] = today.split('-').map(Number);
    const days = new Date(y, m, 0).getDate();
    const todayN = Number(today.slice(8));
    const row = (mine: boolean) => {
      const by = new Map<number, string>();
      for (const d of s.dreams) {
        if (d.mine !== mine || !d.night.startsWith(today.slice(0, 7))) continue;
        const n = Number(d.night.slice(8));
        if (!by.has(n) || d.mood) by.set(n, d.mood ?? 'none');
      }
      return Array.from({ length: days }, (_, i) => {
        const v = by.get(i + 1);
        return `<i class="${v ? `on m-${v}` : i + 1 > todayN ? 'later' : ''}"></i>`;
      }).join('');
    };
    const month = new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'long' });
    const visits = s.stats.meInTheirs + s.stats.themInMine;
    return `
      <div class="dl-stats">
        <p class="dl-label">${month}</p>
        <div class="dl-strip"><small>You</small><div class="dl-dots" aria-label="Your dreams this month">${row(true)}</div></div>
        <div class="dl-strip"><small>${cap(them)}</small><div class="dl-dots" aria-label="${cap(them)}'s dreams this month">${row(false)}</div></div>
        <p class="tiny muted">🌙 ${s.stats.mine + s.stats.theirs} ${s.stats.mine + s.stats.theirs === 1 ? 'dream' : 'dreams'} in the log${
          visits ? ` · 💛 you've visited each other's dreams ${visits} ${visits === 1 ? 'time' : 'times'}` : ''
        }</p>
      </div>`;
  }

  // ---------- writing ----------

  private startForm(d?: NightDream) {
    this.deleting = null;
    this.raw = null;
    if (d) {
      this.form = { id: d.id, night: d.night, mood: d.mood, lucid: d.lucid, recurring: d.recurring, you: d.you, share: d.share };
      this.render(true);
      this.fill(d.title ?? '', d.text ?? '');
      return;
    }
    // a half-written dream from earlier (the app closed, the phone slept) comes back
    let saved: (Form & { title?: string; text?: string }) | null = null;
    try {
      saved = JSON.parse(localStorage.getItem(DRAFT) ?? 'null');
    } catch {
      /* start fresh */
    }
    const fresh = saved && !saved.id;
    this.form = fresh
      ? { night: saved!.night, mood: saved!.mood ?? null, lucid: !!saved!.lucid, recurring: !!saved!.recurring, you: !!saved!.you, share: saved!.share ?? 'all' }
      : { night: localDay(), mood: null, lucid: false, recurring: false, you: false, share: 'all' };
    this.render(true);
    this.fill(fresh ? (saved!.title ?? '') : '', fresh ? (saved!.text ?? '') : '');
  }

  private fill(title: string, text: string) {
    const t = this.root!.querySelector<HTMLInputElement>('[data-keep="dl-title"]');
    const x = this.root!.querySelector<HTMLTextAreaElement>('[data-keep="dl-text"]');
    if (t && title) t.value = title;
    if (x) {
      if (text) x.value = text;
      x.focus({ preventScroll: true });
      x.closest('.dl-pen')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }

  /** keep what's written on this phone too, so nothing is lost if the app closes */
  private keepDraft() {
    if (!this.form || this.form.id) return;
    const title = this.root!.querySelector<HTMLInputElement>('[data-keep="dl-title"]')?.value ?? '';
    const text = this.root!.querySelector<HTMLTextAreaElement>('[data-keep="dl-text"]')?.value ?? '';
    if (title.trim() || text.trim()) localStorage.setItem(DRAFT, JSON.stringify({ ...this.form, title, text }));
    else localStorage.removeItem(DRAFT);
  }

  protected wire(root: HTMLElement, slot: Slot) {
    this.wireCommon();
    if (this.writeNext) {
      this.writeNext = false;
      if (!this.form) return this.startForm();
    }
    this.on('[data-start]', () => this.startForm());
    this.on('[data-show]', (el) => {
      this.show = el.dataset.show as typeof this.show;
      this.render(true);
    });
    // the open notebook
    const tidyBtn = root.querySelector<HTMLButtonElement>('[data-tidy]');
    const box = root.querySelector<HTMLTextAreaElement>('[data-keep="dl-text"]');
    const titleIn = root.querySelector<HTMLInputElement>('[data-keep="dl-title"]');
    const paintTidy = () => {
      if (!tidyBtn || !box) return;
      const enough = splitKeys(box.value).body.split(/\s+/).filter(Boolean).length >= 6;
      tidyBtn.hidden = !this.raw && !enough;
      tidyBtn.disabled = this.tidying;
      tidyBtn.innerHTML = this.tidying ? '<span>Tidying…</span>' : this.raw ? '<span>↩ My exact words</span>' : '<span>✨ Tidy it up</span>';
    };
    // typing or dictating more means this is your text now: tidy it again if you like
    box?.addEventListener('input', () => {
      this.raw = null;
      paintTidy();
    });
    tidyBtn?.addEventListener('click', async () => {
      if (!box || !titleIn || this.tidying) return;
      if (this.raw) {
        box.value = this.raw.text;
        titleIn.value = this.raw.title;
        this.raw = null;
        this.keepDraft();
        return paintTidy();
      }
      this.tidying = true;
      paintTidy();
      const before = { title: titleIn.value, text: box.value };
      try {
        const t = await api.tidy(splitKeys(box.value).body);
        // only if nothing changed while it was away
        if (box.value === before.text) {
          box.value = joinKeys(t.moments, t.story);
          if (!titleIn.value.trim() && t.title) titleIn.value = t.title;
          this.raw = before;
          this.keepDraft();
          box.scrollTop = 0;
        }
      } catch (e) {
        this.flash(e instanceof ApiError ? e.message : "Couldn't tidy that. Try again?");
      }
      this.tidying = false;
      paintTidy();
    });
    paintTidy();
    const mic = root.querySelector<HTMLButtonElement>('[data-dictate]');
    if (mic) wireDictate(mic, () => this.root?.querySelector<HTMLTextAreaElement>('[data-keep="dl-text"]') ?? null, (msg) => this.flash(msg));
    root.querySelectorAll('[data-keep="dl-title"], [data-keep="dl-text"]').forEach((el) => el.addEventListener('input', () => this.keepDraft()));
    root.querySelector<HTMLSelectElement>('[data-night]')?.addEventListener('change', (e) => {
      this.form!.night = (e.target as HTMLSelectElement).value;
      this.keepDraft();
    });
    this.on('[data-mood]', (el) => {
      const m = el.dataset.mood as NightMood;
      this.form!.mood = this.form!.mood === m ? null : m;
      this.keepDraft();
      this.render(true);
    });
    this.on('[data-flag]', (el) => {
      const k = el.dataset.flag as 'lucid' | 'recurring' | 'you';
      this.form![k] = !this.form![k];
      this.keepDraft();
      this.render(true);
    });
    this.on('[data-share]', (el) => {
      this.form!.share = el.dataset.share as NightShare;
      this.keepDraft();
      this.render(true);
    });
    this.on('[data-cancel]', () => {
      // a new dream stays as a draft for later; fixing an old one just stops
      if (this.form && !this.form.id) this.keepDraft();
      this.form = null;
      this.clearKept('dl-title', 'dl-text');
      this.render(true);
    });
    this.on('[data-save]', () => {
      const ta = root.querySelector<HTMLTextAreaElement>('[data-keep="dl-text"]')!;
      const text = ta.value.trim();
      if (!text) return ta.focus();
      const title = root.querySelector<HTMLInputElement>('[data-keep="dl-title"]')!.value.trim() || null;
      const f = this.form!;
      const isNew = !f.id;
      this.act(
        () => api.nights.write(slot, { ...f, title, text }),
        () => {
          if (isNew) localStorage.removeItem(DRAFT);
          this.form = null;
          this.show = this.show === 'theirs' ? 'both' : this.show;
          this.sent = isNew ? (f.share === 'me' ? '🔒 Saved, just for you' : `🌙 Saved. ${cap(this.names().them)} will see it`) : 'Saved';
          this.clearKept('dl-title', 'dl-text');
          setTimeout(() => {
            this.sent = '';
            if (this.live && !this.busy) this.render();
          }, 3500);
        },
      );
    });
    // your dreams
    this.on('[data-edit]', (el) => {
      const d = this.state!.dreams.find((x) => x.id === Number(el.dataset.edit));
      if (d) this.startForm(d);
    });
    this.on('[data-del]', (el) => {
      this.deleting = Number(el.dataset.del);
      this.render(true);
    });
    this.on('[data-del-no]', () => {
      this.deleting = null;
      this.render(true);
    });
    this.on('[data-del-yes]', (el) => this.act(() => api.nights.remove(slot, Number(el.dataset.delYes)), () => (this.deleting = null)));
    // their dreams
    this.on('[data-react]', (el) => {
      const d = this.state!.dreams.find((x) => x.id === Number(el.dataset.id));
      if (!d) return;
      const r = el.dataset.react as NightReact;
      this.act(() => api.nights.react(slot, d.id, { react: d.react === r ? null : r }));
    });
    this.on('[data-note]', (el) => {
      this.noting = Number(el.dataset.note);
      this.render(true);
      const input = root.querySelector<HTMLInputElement>(`[data-keep="dl-note-${this.noting}"]`);
      const d = this.state!.dreams.find((x) => x.id === this.noting);
      if (input) {
        if (d?.note && !input.value) input.value = d.note;
        input.focus();
      }
    });
    const sendNote = (id: number) => {
      const input = root.querySelector<HTMLInputElement>(`[data-keep="dl-note-${id}"]`);
      if (!input) return;
      const note = input.value.trim();
      this.act(
        () => api.nights.react(slot, id, { note: note || null }),
        () => {
          this.noting = null;
          this.clearKept(`dl-note-${id}`);
        },
      );
    };
    this.on('[data-note-save]', (el) => sendNote(Number(el.dataset.noteSave)));
    root.querySelectorAll<HTMLInputElement>('[data-keep^="dl-note-"]').forEach((input) =>
      input.addEventListener('keydown', (e) => e.key === 'Enter' && sendNote(Number(input.dataset.keep!.slice(8)))),
    );
    this.on('[data-light]', async (el) => {
      el.setAttribute('disabled', '');
      try {
        await api.lights.send(slot);
        el.textContent = '💛 Light sent';
      } catch {
        el.removeAttribute('disabled');
        this.flash("Couldn't send the light. Try again?");
      }
    });
  }
}
