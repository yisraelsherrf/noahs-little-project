// Everything drawn on top of the 3D view: the place name, the big action
// button, floating place labels, little toasts, the fade between places,
// the loading screen and the first-time hint.

import * as THREE from 'three';

export class Hud {
  readonly root: HTMLDivElement;
  private place: HTMLDivElement;
  private action: HTMLButtonElement;
  private toastEl: HTMLDivElement;
  private fadeEl: HTMLDivElement;
  private hint: HTMLDivElement;
  private loading: HTMLDivElement;
  private labelLayer: HTMLDivElement;
  private labels: Array<{ el: HTMLDivElement; pos: THREE.Vector3 }> = [];
  private toastTimer = 0;
  private actionKey = '';
  onAction: () => void = () => {};

  constructor(parent: HTMLElement) {
    this.root = div('hud');
    this.labelLayer = div('labels');
    this.place = div('place');
    this.action = document.createElement('button');
    this.action.className = 'action';
    this.action.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.action.addEventListener('click', (e) => {
      e.stopPropagation();
      this.onAction();
    });
    this.toastEl = div('toast');
    this.hint = div('hint');
    this.hint.innerHTML = '<b>Drag anywhere</b> to walk · <b>tap</b> a spot to go there';
    this.fadeEl = div('fade');
    this.loading = div('loading');
    this.loading.innerHTML = '<div class="loading-card"><div class="loading-title">Our Little World</div><div class="loading-dots"><i></i><i></i><i></i></div></div>';
    this.root.append(this.labelLayer, this.place, this.hint, this.action, this.toastEl, this.fadeEl, this.loading);
    parent.appendChild(this.root);
  }

  setPlace(title: string, icon: string) {
    this.place.innerHTML = `<span class="place-icon">${icon}</span><span>${title}</span>`;
  }

  /** Show the action button with this text, or hide it with null. */
  setAction(text: string | null) {
    const key = text ?? '';
    if (key === this.actionKey) return;
    this.actionKey = key;
    if (text) {
      this.action.textContent = text;
      this.action.classList.add('show');
    } else {
      this.action.classList.remove('show');
    }
  }

  toast(msg: string) {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('show'), 3200);
  }

  fade(on: boolean) {
    this.fadeEl.classList.toggle('on', on);
    return new Promise<void>((r) => setTimeout(r, 380));
  }

  showHint(show: boolean) {
    this.hint.classList.toggle('show', show);
  }

  ready() {
    this.loading.classList.add('done');
    setTimeout(() => this.loading.remove(), 900);
  }

  setLabels(list: Array<{ text: string; pos: THREE.Vector3 }>) {
    this.labelLayer.innerHTML = '';
    this.labels = list.map((l) => {
      const el = div('label');
      el.textContent = l.text;
      this.labelLayer.appendChild(el);
      return { el, pos: l.pos };
    });
  }

  private v = new THREE.Vector3();
  updateLabels(camera: THREE.Camera, player: THREE.Vector3) {
    for (const l of this.labels) {
      this.v.copy(l.pos).project(camera);
      const d = Math.hypot(l.pos.x - player.x, l.pos.z - player.z);
      const vis = this.v.z < 1 && Math.abs(this.v.x) < 1.2 && Math.abs(this.v.y) < 1.2;
      const o = vis ? THREE.MathUtils.clamp((20 - d) / 6, 0, 1) : 0;
      l.el.style.opacity = o.toFixed(2);
      if (o > 0) {
        const x = (this.v.x * 0.5 + 0.5) * innerWidth;
        const y = (-this.v.y * 0.5 + 0.5) * innerHeight;
        l.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      }
    }
  }
}

function div(cls: string) {
  const d = document.createElement('div');
  d.className = cls;
  return d;
}
