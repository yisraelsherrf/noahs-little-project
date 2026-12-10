// The games where one of you makes something and the other answers it:
// two truths and a lie, extreme close-up, finish my drawing, doodle
// telephone, and a story written one sentence at a time.

import { STORY_OPENERS, WORDS } from '../../shared/decks';
import { esc } from '../base';
import { shrink } from '../home';
import { type Ctx, drawingSvg, type Game, padHtml, photo, wirePad } from './core';

const wait = (c: Ctx, what: string) => `<div class="du-wait"><span>⏳</span><b>Over to ${c.their}</b><small>${what} They'll get a nudge.</small></div>`;
const again = (label = 'Play again →') => `<button class="btn primary" data-next>${label}</button>`;
const setter = (c: Ctx) => c.g.first === c.me;
const val = (c: Ctx, key: string) => c.root.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[data-keep="${key}"]`)!;

const truths: Game = {
  kind: 'truths', name: 'Two truths and a lie', icon: '🤥', blurb: 'Can they spot the fib?', cat: 'quick',
  html(c) {
    const g = c.g;
    if (!g.s) {
      if (!setter(c)) return wait(c, `${c.their} is writing two truths and a lie.`);
      const lie = c.ui.lie ?? -1;
      return `
        <p class="muted">Write two true things and one lie about yourself. Then tap which one is the lie.</p>
        ${[0, 1, 2].map((i) => `<div class="tl-row"><input data-keep="t${i}" maxlength="140" placeholder="${['Something about you…', 'Another thing…', 'And one more…'][i]}" />
          <button class="tl-lie ${lie === i ? 'on' : ''}" data-lie="${i}" aria-label="This one is the lie">${lie === i ? '🤥' : '○'}</button></div>`).join('')}
        <p class="tiny muted">${lie < 0 ? 'Tap a circle to mark the lie.' : 'Lie marked 🤥'}</p>
        <button class="btn primary" data-set>Send them over</button>`;
    }
    const cards = (g.s as string[])
      .map((s, i) => {
        const cls = g.pick == null ? '' : i === g.lie ? 'lie' : 'truth';
        const tag = g.pick == null ? '' : i === g.lie ? '<em>the lie 🤥</em>' : '<em>true ✓</em>';
        return g.pick == null && !setter(c)
          ? `<button class="tl-card" data-guess="${i}">${esc(s)}</button>`
          : `<div class="tl-card ${cls} ${g.pick === i ? 'picked' : ''}">${esc(s)}${tag}${g.pick === i ? `<small>${setter(c) ? `${c.their} picked this` : 'your pick'}</small>` : ''}</div>`;
      })
      .join('');
    const right = g.pick === g.lie;
    return `
      <p class="muted">${g.pick != null ? '' : setter(c) ? `Sent! Will ${c.their} spot the lie?` : `${c.their} says… which one is the lie?`}</p>
      <div class="tl-cards">${cards}</div>
      ${g.pick != null ? `<p class="du-verdict">${setter(c) ? (right ? `${c.their} caught you! 🕵️` : `You fooled ${c.their}! 😏`) : right ? 'You spotted it! 🕵️' : 'Fooled! 😏'}</p>${again('Swap roles →')}` : setter(c) ? wait(c, '') : ''}`;
  },
  wire(c) {
    c.on('[data-lie]', (el) => {
      c.ui.lie = Number(el.dataset.lie);
      c.redraw();
    });
    c.on('[data-set]', () => {
      const s = [0, 1, 2].map((i) => val(c, `t${i}`));
      const empty = s.find((i) => !i.value.trim());
      if (empty) return empty.focus();
      if (c.ui.lie == null) return c.flash('Tap a circle to mark which one is the lie');
      c.send('set', { s: s.map((i) => i.value), lie: c.ui.lie });
    });
    c.on('[data-guess]', (el) => c.send('guess', { pick: Number(el.dataset.guess) }));
    c.on('[data-next]', () => c.next());
  },
};

/** a square close-up cut out of a photo, around the point you tapped */
async function cropAround(img: HTMLImageElement, fx: number, fy: number) {
  const side = Math.min(img.naturalWidth, img.naturalHeight) * 0.16;
  const x = Math.max(0, Math.min(img.naturalWidth - side, fx * img.naturalWidth - side / 2));
  const y = Math.max(0, Math.min(img.naturalHeight - side, fy * img.naturalHeight - side / 2));
  const cv = document.createElement('canvas');
  cv.width = cv.height = 520;
  cv.getContext('2d')!.drawImage(img, x, y, side, side, 0, 0, 520, 520);
  return new Promise<Blob>((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('no picture'))), 'image/jpeg', 0.85));
}

const closeup: Game = {
  kind: 'closeup', name: 'Extreme close-up', icon: '🔍', blurb: 'What on earth is that?', cat: 'create',
  html(c) {
    const g = c.g;
    if (!g.close) {
      if (!setter(c)) return wait(c, `${c.their} is taking a mystery photo.`);
      if (c.ui.busy) return '<p class="muted">Getting it ready…</p>';
      if (!c.ui.full)
        return `<p class="muted">Take a photo of something. Then you'll zoom in so close it's hard to tell what it is.</p>
          <label class="btn primary du-file">📷 Take a photo<input type="file" accept="image/*" capture="environment" data-shot hidden /></label>
          <label class="g-link du-file">or pick one from your photos<input type="file" accept="image/*" data-shot hidden /></label>`;
      return `
        <p class="muted">${c.ui.close ? 'This is what they will see:' : 'Tap the part to zoom in on.'}</p>
        ${c.ui.close ? `<img class="snap cu-close" src="${c.ui.closeUrl}" alt="The close-up" />` : `<img class="snap cu-pick" data-zoom src="${c.ui.fullUrl}" alt="Your photo" />`}
        ${c.ui.close ? `<div class="row"><input data-keep="what" maxlength="60" placeholder="What is it? (the answer)" /></div>
          <button class="btn primary" data-set>Send the close-up</button><button class="g-link" data-rezoom>zoom somewhere else</button>` : ''}`;
    }
    if (g.guess == null) {
      if (setter(c)) return `${photo(g.close, 'The close-up')}${wait(c, 'What will they guess?')}`;
      return `<p class="muted">${c.their} zoomed in on something. What is it?</p>${photo(g.close, 'A mystery close-up')}
        <div class="row"><input data-keep="guess" maxlength="60" placeholder="It's a…" /><button class="btn primary" data-guess>Guess</button></div>`;
    }
    const verdict = g.ok == null ? '' : `<p class="du-verdict">${g.ok ? (setter(c) ? `${c.their} got it! 🎉` : 'You got it! 🎉') : setter(c) ? 'Not this time 😄' : 'So close… not quite 😄'}</p>`;
    return `
      <div class="cu-pair">${photo(g.close, 'The close-up')}${photo(g.full, 'The whole photo')}</div>
      <p class="du-quote">${setter(c) ? `${c.their} guessed` : 'You guessed'}: <b>${esc(g.guess)}</b><br>It was: <b>${esc(g.answer)}</b></p>
      ${verdict}
      ${g.ok == null ? (setter(c) ? '<div class="du-opts two"><button class="du-opt" data-ok="1">✓ Got it</button><button class="du-opt" data-ok="0">✗ Not quite</button></div>' : `<p class="muted tiny">${c.their} will say if that counts…</p>`) : again('Swap roles →')}`;
  },
  wire(c) {
    c.root.querySelectorAll<HTMLInputElement>('[data-shot]').forEach((input) =>
      input.addEventListener('change', async () => {
        const f = input.files?.[0];
        if (!f) return;
        c.ui.busy = true;
        c.redraw();
        try {
          c.ui.full = await shrink(f, 1000, 420_000);
          c.ui.fullUrl = URL.createObjectURL(c.ui.full);
        } catch {
          c.flash("That picture couldn't be read. Try another?");
        }
        c.ui.busy = false;
        c.redraw();
      }),
    );
    c.on('[data-zoom]', async (el, e) => {
      const img = el as HTMLImageElement;
      const r = img.getBoundingClientRect();
      const m = e as MouseEvent;
      c.ui.close = await cropAround(img, (m.clientX - r.left) / r.width, (m.clientY - r.top) / r.height);
      c.ui.closeUrl = URL.createObjectURL(c.ui.close);
      c.redraw();
    });
    c.on('[data-rezoom]', () => {
      c.ui.close = null;
      c.redraw();
    });
    c.on('[data-set]', async () => {
      const what = val(c, 'what');
      if (!what.value.trim()) return what.focus();
      const answer = what.value;
      c.ui.busy = true;
      c.redraw();
      try {
        const [close, full] = await Promise.all([c.snap(c.ui.close), c.snap(c.ui.full)]);
        c.ui.busy = false;
        c.send('set', { close, full, answer });
      } catch (e) {
        c.ui.busy = false;
        c.redraw();
        c.flash(e instanceof Error ? e.message : 'Something went wrong');
      }
    });
    c.on('[data-guess]', () => (val(c, 'guess').value.trim() ? c.send('guess', { text: val(c, 'guess').value }) : val(c, 'guess').focus()));
    c.on('[data-ok]', (el) => c.send('judge', { ok: el.dataset.ok === '1' }));
    c.on('[data-next]', () => c.next());
  },
};

const finish: Game = {
  kind: 'finish', name: 'Finish my drawing', icon: '🖍️', blurb: 'Start a squiggle. They finish it.', cat: 'create',
  html(c) {
    const g = c.g;
    if (!g.start) {
      if (!setter(c)) return wait(c, `${c.their} is starting a drawing for you to finish.`);
      return `<p class="muted">Draw just the start: a squiggle, a shape, half a something. ${c.their} turns it into a picture.</p>${padHtml(c.ui)}<button class="btn primary" data-set>Hand it over</button>`;
    }
    if (!g.end) {
      if (setter(c)) return `${drawingSvg(g.start)}${wait(c, 'What will it become?')}`;
      return `<p class="muted">${c.their} started this. Finish it, and give it a title!</p>${padHtml(c.ui)}
        <div class="row"><input data-keep="title" maxlength="60" placeholder="It's called…" /></div><button class="btn primary" data-finish>Ta-da!</button>`;
    }
    return `<div class="fin-pair"><figure>${drawingSvg(g.start)}<figcaption>The start</figcaption></figure><figure>${drawingSvg(g.end, g.start)}<figcaption>The finish</figcaption></figure></div>
      <p class="du-verdict">“${esc(g.title)}”</p>${again('Swap roles →')}`;
  },
  wire(c) {
    wirePad(c, c.g.start && !c.g.end ? c.g.start : null);
    c.on('[data-set]', () => (c.ui.strokes.length ? c.send('set', { drawing: c.ui.strokes }) : c.flash('Draw a little something first!')));
    c.on('[data-finish]', () => {
      if (!c.ui.strokes.length) return c.flash('Add to the drawing first!');
      if (!val(c, 'title').value.trim()) return val(c, 'title').focus();
      c.send('finish', { drawing: c.ui.strokes, title: val(c, 'title').value });
    });
    c.on('[data-next]', () => c.next());
  },
};

const pict: Game = {
  kind: 'pict', name: 'Doodle telephone', icon: '☎️', blurb: 'Draw the word. They guess it.', cat: 'create',
  html(c) {
    const g = c.g;
    if (!g.drawing) {
      if (!setter(c)) return wait(c, `${c.their} is drawing something for you to guess.`);
      return `<div class="du-card live has-again"><small>Draw this (no letters!)</small><b>${esc(WORDS[g.p])}</b><button class="g-again" data-skip aria-label="Another word" title="Another word">🔄</button></div>
        ${padHtml(c.ui)}<button class="btn primary" data-set>Send my drawing</button>`;
    }
    if (g.guess == null) {
      if (setter(c)) return `${drawingSvg(g.drawing)}${wait(c, 'Can they tell what it is?')}`;
      return `<p class="muted">${c.their} drew this. What is it?</p>${drawingSvg(g.drawing)}
        <div class="row"><input data-keep="guess" maxlength="40" autocapitalize="off" placeholder="It's a…" /><button class="btn primary" data-guess>Guess</button></div>`;
    }
    return `${drawingSvg(g.drawing)}
      <p class="du-quote">${setter(c) ? `${c.their} guessed` : 'You guessed'}: <b>${esc(g.guess)}</b><br>It was: <b>${esc(WORDS[g.p])}</b></p>
      ${g.ok == null ? (setter(c) ? '<div class="du-opts two"><button class="du-opt" data-ok="1">✓ Close enough</button><button class="du-opt" data-ok="0">✗ Not quite</button></div>' : `<p class="muted tiny">Not the exact word… ${c.their} will say if it counts.</p>`) : `<p class="du-verdict">${g.ok ? 'Got it! 🎉' : 'Not this time 😄'}</p>${again('Swap roles →')}`}`;
  },
  wire(c) {
    wirePad(c);
    c.on('[data-set]', () => (c.ui.strokes.length ? c.send('set', { drawing: c.ui.strokes }) : c.flash('Draw something first!')));
    c.on('[data-skip]', () => c.send('skip'));
    c.on('[data-guess]', () => (val(c, 'guess').value.trim() ? c.send('guess', { text: val(c, 'guess').value }) : val(c, 'guess').focus()));
    c.on('[data-ok]', (el) => c.send('judge', { ok: el.dataset.ok === '1' }));
    c.on('[data-next]', () => c.next());
  },
};

const story: Game = {
  kind: 'story', name: 'One sentence at a time', icon: '📖', blurb: 'You only see the line before yours.', cat: 'create',
  html(c) {
    const g = c.g;
    const whole = (opener: number, lines: { by: string; text: string }[]) =>
      `<div class="st-page"><p><i>${esc(STORY_OPENERS[opener])}</i></p>${lines.map((l) => `<p class="${l.by === c.me ? 'mine' : ''}">${esc(l.text)}</p>`).join('')}</div>`;
    const past = (g.past as { p: number; lines: { by: string; text: string }[] }[])
      .map((r, i) => `<details class="g-past" data-id="st${i}"><summary>${esc(STORY_OPENERS[r.p].slice(0, 34))}…</summary>${whole(r.p, r.lines)}</details>`)
      .join('');
    if (g.over) return `<p class="muted">The end! Here is the whole story:</p>${whole(g.p, g.lines)}${again('Start a new story →')}${past}`;
    const last = g.lines[0];
    const mine = g.turn === c.me;
    return `
      <div class="st-dots">${Array.from({ length: g.total }, (_, i) => `<i class="${i < g.count ? 'on' : ''}"></i>`).join('')}</div>
      <div class="st-page ${!last && mine ? 'has-again' : ''}">${!last && mine ? '<button class="g-again" data-skip aria-label="Different opening line" title="Different opening line">🔄</button>' : ''}${last ? `<p class="st-fold">… ${g.count - 1 > 0 ? `${g.count - 1} ${g.count - 1 === 1 ? 'sentence' : 'sentences'} folded away …` : ''}</p><p>${esc(last.text)}</p>` : `<p><i>${esc(STORY_OPENERS[g.p])}</i></p>`}</div>
      ${mine ? `<div class="row"><textarea data-keep="line" rows="2" maxlength="220" placeholder="And then…"></textarea></div><button class="btn primary" data-line>Add my sentence</button>` : wait(c, 'They are writing the next sentence.')}
      <p class="tiny muted">Sentence ${Math.min(g.count + 1, g.total)} of ${g.total}. The whole story shows at the end.</p>${past}`;
  },
  wire(c) {
    c.on('[data-line]', () => (val(c, 'line').value.trim() ? c.send('line', { text: val(c, 'line').value }) : val(c, 'line').focus()));
    c.on('[data-skip]', () => c.send('skip'));
    c.on('[data-next]', () => c.next());
  },
};

export const RELAY_GAMES: Game[] = [truths, closeup, finish, pict, story];
