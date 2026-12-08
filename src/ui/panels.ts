// Cozy pop-up cards for the things in the house: the date jar and the love
// tray. Until the app has its own private cloud storage, what you add is
// kept on this device only (nothing personal is ever stored in the code).

const IDEAS = [
  'Cook a recipe neither of us has tried',
  'Sunset walk, phones in pockets',
  'Build a blanket fort and watch a movie',
  'Picnic somewhere new',
  'Breakfast for dinner',
  'Stargazing with hot chocolate',
  'Thrift store challenge: find each other a gift',
  'Bake something and decorate it badly',
  'Board game night with snacks',
  'Visit a museum or gallery',
  'Write each other a letter and swap',
  'Find the best ice cream in town',
  'Dance in the kitchen to our songs',
  'Take a day trip with no plan',
  'Plant something together',
  'Make homemade pizza',
];

type Store = { ideas: string[]; notes: Array<{ text: string; at: number }> };

function load(): Store {
  try {
    const s = JSON.parse(localStorage.getItem('olw.house') ?? '{}');
    return { ideas: Array.isArray(s.ideas) ? s.ideas : [], notes: Array.isArray(s.notes) ? s.notes : [] };
  } catch {
    return { ideas: [], notes: [] };
  }
}
function save(s: Store) {
  localStorage.setItem('olw.house', JSON.stringify(s));
}

export class Panels {
  private wrap: HTMLDivElement;
  private card: HTMLDivElement;
  onClose: () => void = () => {};

  constructor(parent: HTMLElement) {
    this.wrap = document.createElement('div');
    this.wrap.className = 'sheet-wrap';
    this.card = document.createElement('div');
    this.card.className = 'sheet';
    this.wrap.appendChild(this.card);
    parent.appendChild(this.wrap);
    this.wrap.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (e.target === this.wrap) this.close();
    });
  }

  /** the card element, for screens that update themselves while open */
  get el() {
    return this.card;
  }

  get isOpen() {
    return this.wrap.classList.contains('show');
  }

  /** Show a card with this content. */
  open(html: string) {
    this.card.innerHTML = `<button class="sheet-close" aria-label="Close">✕</button>${html}`;
    this.card.querySelector('.sheet-close')!.addEventListener('click', () => this.close());
    this.wrap.classList.add('show');
  }

  close() {
    this.wrap.classList.remove('show');
    this.onClose();
  }

  jar() {
    const s = load();
    this.open(`
      <div class="sheet-icon">🫙</div>
      <h2>The date jar</h2>
      <p class="muted">Give it a shake and pull out a slip.</p>
      <div class="slip" hidden></div>
      <button class="btn primary" data-pull>Pull a slip</button>
      <details class="add">
        <summary>Add our own idea</summary>
        <div class="row"><input maxlength="80" placeholder="Something we'd love to do…" /><button class="btn" data-add>Add</button></div>
        <p class="tiny muted">Saved on this device for now.</p>
      </details>
    `);
    const slip = this.card.querySelector<HTMLDivElement>('.slip')!;
    const pull = this.card.querySelector<HTMLButtonElement>('[data-pull]')!;
    let last = '';
    pull.addEventListener('click', () => {
      const all = [...IDEAS, ...load().ideas];
      let pick = all[Math.floor(Math.random() * all.length)];
      if (all.length > 1) while (pick === last) pick = all[Math.floor(Math.random() * all.length)];
      last = pick;
      slip.hidden = false;
      slip.classList.remove('pop');
      void slip.offsetWidth;
      slip.classList.add('pop');
      slip.textContent = pick;
      pull.textContent = 'Pull another';
    });
    const input = this.card.querySelector<HTMLInputElement>('input')!;
    this.card.querySelector('[data-add]')!.addEventListener('click', () => {
      const v = input.value.trim();
      if (!v) return;
      s.ideas.push(v);
      save(s);
      input.value = '';
      input.placeholder = 'Added to the jar ✓';
    });
  }

  tray() {
    const render = () => {
      const s = load();
      const list = s.notes
        .slice()
        .reverse()
        .map((n) => `<li><span>${escapeHtml(n.text)}</span><time>${new Date(n.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</time></li>`)
        .join('');
      this.open(`
        <div class="sheet-icon">💌</div>
        <h2>The love tray</h2>
        <p class="muted">Leave a little note on the tray for each other.</p>
        <div class="row"><textarea maxlength="240" rows="2" placeholder="Write a little note…"></textarea></div>
        <button class="btn primary" data-leave>Leave it on the tray</button>
        <ul class="notes">${list || '<li class="empty">The tray is empty. Be the first ♡</li>'}</ul>
        <p class="tiny muted">Notes stay on this device until the app gets its private cloud.</p>
      `);
      const ta = this.card.querySelector<HTMLTextAreaElement>('textarea')!;
      this.card.querySelector('[data-leave]')!.addEventListener('click', () => {
        const v = ta.value.trim();
        if (!v) return;
        const st = load();
        st.notes.push({ text: v, at: Date.now() });
        save(st);
        render();
      });
    };
    render();
  }
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
