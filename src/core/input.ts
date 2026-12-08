// Touch, mouse and keyboard input.
//
// - Drag anywhere: a floating thumb joystick appears where you touched and
//   steers your character.
// - Quick tap: handed to the game (walk there, or use the thing you tapped).
// - Two fingers: pinch to zoom the camera.
// - Keyboard (desktop): WASD or arrow keys.

export class Input {
  /** steering from -1..1 in screen space (x right, y down) */
  stick = { x: 0, y: 0 };
  onTap: (x: number, y: number) => void = () => {};
  onZoom: (factor: number) => void = () => {};
  onFirstMove: () => void = () => {};

  private keys = new Set<string>();
  private pointers = new Map<number, { x: number; y: number }>();
  private stickId: number | null = null;
  private origin = { x: 0, y: 0 };
  private downAt = 0;
  private moved = false;
  private pinchDist = 0;
  private base: HTMLDivElement;
  private knob: HTMLDivElement;
  private touchStick = { x: 0, y: 0 };
  private reported = false;

  constructor(private el: HTMLElement, overlay: HTMLElement) {
    this.base = document.createElement('div');
    this.base.className = 'stick';
    this.knob = document.createElement('div');
    this.knob.className = 'stick-knob';
    this.base.appendChild(this.knob);
    overlay.appendChild(this.base);

    el.addEventListener('pointerdown', (e) => this.down(e));
    el.addEventListener('pointermove', (e) => this.move(e));
    el.addEventListener('pointerup', (e) => this.up(e));
    el.addEventListener('pointercancel', (e) => this.up(e, true));
    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.onZoom(Math.exp(e.deltaY * 0.0015));
    }, { passive: false });
    addEventListener('keydown', (e) => {
      this.keys.add(e.key.toLowerCase());
      this.first();
    });
    addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    addEventListener('blur', () => this.keys.clear());
  }

  private first() {
    if (!this.reported) {
      this.reported = true;
      this.onFirstMove();
    }
  }

  private down(e: PointerEvent) {
    this.el.setPointerCapture(e.pointerId);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 2) {
      // second finger: switch to pinch, drop the joystick
      this.releaseStick();
      const [a, b] = [...this.pointers.values()];
      this.pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      return;
    }
    if (this.pointers.size === 1) {
      this.stickId = e.pointerId;
      this.origin = { x: e.clientX, y: e.clientY };
      this.downAt = performance.now();
      this.moved = false;
    }
  }

  private move(e: PointerEvent) {
    if (!this.pointers.has(e.pointerId)) return;
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (this.pinchDist > 0) this.onZoom(this.pinchDist / d);
      this.pinchDist = d;
      return;
    }
    if (e.pointerId !== this.stickId) return;
    const dx = e.clientX - this.origin.x, dy = e.clientY - this.origin.y;
    const dist = Math.hypot(dx, dy);
    if (!this.moved && dist > 10) {
      this.moved = true;
      this.base.style.left = `${this.origin.x}px`;
      this.base.style.top = `${this.origin.y}px`;
      this.base.classList.add('show');
      this.first();
    }
    if (this.moved) {
      const R = 56;
      const k = Math.min(1, dist / R);
      const nx = dist > 0 ? dx / dist : 0, ny = dist > 0 ? dy / dist : 0;
      this.touchStick = { x: nx * k, y: ny * k };
      this.knob.style.transform = `translate(${nx * k * R}px, ${ny * k * R}px)`;
    }
  }

  private up(e: PointerEvent, cancelled = false) {
    const wasStick = e.pointerId === this.stickId;
    this.pointers.delete(e.pointerId);
    if (this.pointers.size < 2) this.pinchDist = 0;
    if (!wasStick) return;
    if (!cancelled && !this.moved && performance.now() - this.downAt < 450) {
      this.onTap(e.clientX, e.clientY);
    }
    this.releaseStick();
  }

  private releaseStick() {
    this.stickId = null;
    this.moved = false;
    this.touchStick = { x: 0, y: 0 };
    this.base.classList.remove('show');
    this.knob.style.transform = '';
  }

  /** Combined steering for this frame (touch joystick or keyboard). */
  read(): { x: number; y: number } {
    let x = this.touchStick.x, y = this.touchStick.y;
    const k = this.keys;
    const kx = (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0);
    const ky = (k.has('s') || k.has('arrowdown') ? 1 : 0) - (k.has('w') || k.has('arrowup') ? 1 : 0);
    if (kx || ky) {
      const l = Math.hypot(kx, ky);
      x = kx / l;
      y = ky / l;
    }
    this.stick.x = x;
    this.stick.y = y;
    return this.stick;
  }

  get steering() {
    return Math.hypot(this.stick.x, this.stick.y) > 0.05;
  }
}
