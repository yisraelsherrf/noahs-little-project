// The cozy pop-up card that every place and game opens in.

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
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
