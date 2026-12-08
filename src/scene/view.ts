// Full-screen canvas, crisp integer pixel scaling, drag-to-look-around with a
// little momentum, and taps that are handed to the UI.

import { Town, W, H } from './town';

export class View {
  readonly canvas: HTMLCanvasElement;
  private g: CanvasRenderingContext2D;
  private buf: HTMLCanvasElement;
  private bg: CanvasRenderingContext2D;
  scale = 4;
  private dpr = 1;
  camX = 0;
  camY = 0;
  private vx = 0;
  private vy = 0;
  private dragging = false;
  private moved = 0;
  private downAt = 0;
  private last = { x: 0, y: 0, t: 0 };
  private tween: { x: number; y: number; t: number; dur: number; fx: number; fy: number } | null = null;
  onTap: (wx: number, wy: number, sx: number, sy: number) => void = () => {};
  onMove: () => void = () => {};

  constructor(private town: Town, host: HTMLElement) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'world';
    this.canvas.setAttribute('aria-label', 'The town. Drag to look around, tap a building to visit it.');
    host.appendChild(this.canvas);
    this.g = this.canvas.getContext('2d')!;
    this.buf = document.createElement('canvas');
    this.bg = this.buf.getContext('2d')!;
    this.resize();
    // start looking at the heart of town
    this.camX = 140 - this.viewW / 2;
    this.camY = 300 - this.viewH / 2;
    this.clamp();
    addEventListener('resize', () => this.resize());
    this.bindInput();
  }

  get viewW() {
    return this.canvas.width / this.scale;
  }

  get viewH() {
    return this.canvas.height / this.scale;
  }

  resize() {
    this.dpr = Math.min(3, window.devicePixelRatio || 1);
    const cw = Math.round(innerWidth * this.dpr);
    const ch = Math.round(innerHeight * this.dpr);
    this.canvas.width = cw;
    this.canvas.height = ch;
    // Show roughly 230 art pixels across on a phone (cozy, close up) and up
    // to ~340 on a tablet, so the whole island fits. Whole-number scales only,
    // so every pixel stays perfectly crisp.
    const target = Math.min(340, Math.max(230, innerWidth * 0.6));
    let s = Math.max(2, Math.round(cw / target));
    // keep at least ~280 art pixels of height visible on wide, short screens
    s = Math.max(2, Math.min(s, Math.floor(ch / 280)));
    this.scale = s;
    this.buf.width = Math.ceil(cw / s) + 2;
    this.buf.height = Math.ceil(ch / s) + 2;
    this.clamp();
  }

  private clamp() {
    const vw = this.viewW, vh = this.viewH;
    this.camX = vw >= W ? (W - vw) / 2 : Math.min(Math.max(this.camX, 0), W - vw);
    this.camY = vh >= H ? (H - vh) / 2 : Math.min(Math.max(this.camY, 0), H - vh);
  }

  /** Smoothly move the camera so a world point sits at a given fraction of the screen. */
  focus(wx: number, wy: number, fx = 0.5, fy = 0.5, dur = 0.9) {
    this.tween = { x: wx, y: wy, t: 0, dur, fx: this.camX, fy: this.camY };
    const tx = wx - this.viewW * fx;
    const ty = wy - this.viewH * fy;
    this.tween.x = tx;
    this.tween.y = ty;
  }

  worldToScreen(wx: number, wy: number): [number, number] {
    return [((wx - this.camX) * this.scale) / this.dpr, ((wy - this.camY) * this.scale) / this.dpr];
  }

  private bindInput() {
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => {
      c.setPointerCapture(e.pointerId);
      this.dragging = true;
      this.moved = 0;
      this.downAt = performance.now();
      this.vx = this.vy = 0;
      this.tween = null;
      this.last = { x: e.clientX, y: e.clientY, t: performance.now() };
    });
    c.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const now = performance.now();
      const dx = e.clientX - this.last.x, dy = e.clientY - this.last.y;
      this.moved += Math.abs(dx) + Math.abs(dy);
      const k = this.dpr / this.scale;
      this.camX -= dx * k;
      this.camY -= dy * k;
      const dt = Math.max(1, now - this.last.t) / 1000;
      this.vx = (-dx * k) / dt;
      this.vy = (-dy * k) / dt;
      this.last = { x: e.clientX, y: e.clientY, t: now };
      this.clamp();
      if (this.moved > 6) this.onMove();
    });
    const up = (e: PointerEvent) => {
      if (!this.dragging) return;
      this.dragging = false;
      const quick = performance.now() - this.downAt < 400;
      if (this.moved < 8 && quick) {
        this.vx = this.vy = 0;
        const k = this.dpr / this.scale;
        const rect = c.getBoundingClientRect();
        const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
        this.onTap(this.camX + sx * k, this.camY + sy * k, sx, sy);
      } else if (performance.now() - this.last.t > 80) {
        this.vx = this.vy = 0;
      }
    };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', () => (this.dragging = false));
    // mouse wheel / trackpad scroll on desktop
    c.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.tween = null;
      this.camX += (e.deltaX * this.dpr) / this.scale;
      this.camY += (e.deltaY * this.dpr) / this.scale;
      this.clamp();
      this.onMove();
    }, { passive: false });
  }

  frame(dt: number) {
    if (this.tween) {
      const tw = this.tween;
      tw.t += dt;
      const k = Math.min(1, tw.t / tw.dur);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      this.camX = tw.fx + (tw.x - tw.fx) * e;
      this.camY = tw.fy + (tw.y - tw.fy) * e;
      this.clamp();
      if (k >= 1) this.tween = null;
    } else if (!this.dragging && (Math.abs(this.vx) > 1 || Math.abs(this.vy) > 1)) {
      this.camX += this.vx * dt;
      this.camY += this.vy * dt;
      const f = Math.exp(-dt * 5);
      this.vx *= f;
      this.vy *= f;
      this.clamp();
    }

    const fx = Math.floor(this.camX), fy = Math.floor(this.camY);
    this.town.render(this.bg, fx, fy, this.buf.width, this.buf.height);
    const s = this.scale;
    this.g.imageSmoothingEnabled = false;
    this.g.drawImage(this.buf, Math.round(-(this.camX - fx) * s), Math.round(-(this.camY - fy) * s), this.buf.width * s, this.buf.height * s);
  }
}
