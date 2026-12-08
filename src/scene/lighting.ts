// Time of day. Follows the device clock by default and can be overridden.
// Each phase is a colour multiplied over the scene plus a "glow" strength
// for windows, lamps and signs. Changes ease in over a couple of seconds.

export type Phase = 'dawn' | 'day' | 'dusk' | 'night';
export type PhaseSetting = 'auto' | Phase;

interface Look {
  r: number;
  g: number;
  b: number;
  a: number;
  glow: number;
}

const LOOKS: Record<Phase, Look> = {
  dawn: { r: 255, g: 196, b: 170, a: 0.34, glow: 0.35 },
  day: { r: 255, g: 255, b: 255, a: 0, glow: 0 },
  dusk: { r: 222, g: 132, b: 150, a: 0.5, glow: 0.75 },
  night: { r: 40, g: 54, b: 120, a: 0.74, glow: 1 },
};

export function phaseForClock(d = new Date()): Phase {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h >= 5.5 && h < 7.5) return 'dawn';
  if (h >= 7.5 && h < 17) return 'day';
  if (h >= 17 && h < 19.5) return 'dusk';
  return 'night';
}

export class Lighting {
  setting: PhaseSetting = 'auto';
  private cur: Look;

  constructor() {
    this.cur = { ...LOOKS[this.phase] };
  }

  get phase(): Phase {
    return this.setting === 'auto' ? phaseForClock() : this.setting;
  }

  get glow() {
    return this.cur.glow;
  }

  get isDark() {
    return this.cur.glow > 0.5;
  }

  update(dt: number) {
    const target = LOOKS[this.phase];
    const k = 1 - Math.exp(-dt * 1.6);
    const c = this.cur;
    // fade alpha toward 0 through day colour so transitions never flash grey
    c.r += (target.r - c.r) * k;
    c.g += (target.g - c.g) * k;
    c.b += (target.b - c.b) * k;
    c.a += (target.a - c.a) * k;
    c.glow += (target.glow - c.glow) * k;
  }

  /** Multiply the phase colour over everything drawn so far. */
  tint(g: CanvasRenderingContext2D, w: number, h: number) {
    const c = this.cur;
    if (c.a < 0.01) return;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = c.a;
    g.fillStyle = `rgb(${c.r | 0},${c.g | 0},${c.b | 0})`;
    g.fillRect(0, 0, w, h);
    g.restore();
  }
}
