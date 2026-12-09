// Soft little sounds for moving around: a tap, a door, a page turning, a
// music-box chime when something is waiting. Made on the fly, no sound files,
// and quiet enough to sit under whatever else is playing. One switch in the
// menu turns them all off.

type Name = 'tap' | 'open' | 'close' | 'door' | 'turn' | 'chime' | 'sparkle';

const KEY = 'olw.sound';
let ctx: AudioContext | null = null;
let out: GainNode | null = null;

/**
 * On iPhone: these little sounds mix with whatever music you have on (instead of
 * pausing it) and stay quiet when the phone is on silent. The café radio asks
 * for "playback" while it plays, like any music app.
 */
export function audioMode(type: 'ambient' | 'playback' | 'play-and-record') {
  const s = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (!s) return;
  try {
    s.type = type;
  } catch {
    /* not on this phone */
  }
}
audioMode('ambient');

/** what the phone's sound is set to right now, so the microphone can put it back */
export function currentAudioMode(): string | null {
  return (navigator as Navigator & { audioSession?: { type: string } }).audioSession?.type ?? null;
}

/** sound can only start from a tap on iPhone, so wake it on the first one */
function wake() {
  if (!sound.on) return;
  if (!ctx) {
    try {
      ctx = new AudioContext();
    } catch {
      return;
    }
    out = ctx.createGain();
    out.gain.value = 0.9;
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 5200;
    out.connect(soft).connect(ctx.destination);
  }
  // after a phone call or a trip to the Home Screen it can be "suspended" or "interrupted"
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
// iPhone only lets sound start when a finger lifts (or a click or key), so listen for all of them
for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'])
  addEventListener(ev, wake, { capture: true, passive: true });

/** one soft note: a sine (or triangle) that swells in quickly and fades out */
function note(freq: number, at: number, len: number, vol: number, type: OscillatorType = 'sine', bend = 1) {
  const o = ctx!.createOscillator();
  const g = ctx!.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (bend !== 1) o.frequency.exponentialRampToValueAtTime(freq * bend, at + len * 0.6);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g).connect(out!);
  o.start(at);
  o.stop(at + len + 0.02);
}

/** a breath of air, for turning around and pages sliding */
function whoosh(at: number, len: number, vol: number, from: number, to: number) {
  const c = ctx!;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const band = c.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 0.9;
  band.frequency.setValueAtTime(from, at);
  band.frequency.exponentialRampToValueAtTime(to, at + len);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + len * 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  src.connect(band).connect(g).connect(out!);
  src.start(at);
}

export const sound = {
  get on() {
    return localStorage.getItem(KEY) !== 'off';
  },
  set on(v: boolean) {
    localStorage.setItem(KEY, v ? 'on' : 'off');
    if (v) wake();
    else ctx?.suspend().catch(() => {});
  },
  play(name: Name) {
    if (!sound.on || !ctx || !out || ctx.state !== 'running') return;
    const t = ctx.currentTime + 0.01;
    switch (name) {
      case 'tap':
        note(740, t, 0.09, 0.05, 'sine', 0.7);
        break;
      case 'open':
        whoosh(t, 0.22, 0.018, 500, 1600);
        note(1046, t + 0.03, 0.32, 0.022, 'triangle');
        break;
      case 'close':
        whoosh(t, 0.18, 0.014, 1400, 500);
        break;
      case 'door':
        note(196, t, 0.16, 0.07, 'sine', 0.8);
        note(1318, t + 0.06, 0.5, 0.02, 'triangle');
        note(1760, t + 0.12, 0.45, 0.014, 'triangle');
        break;
      case 'turn':
        whoosh(t, 0.5, 0.028, 380, 1300);
        break;
      case 'chime':
        [1046, 1318, 1568].forEach((f, i) => note(f, t + i * 0.11, 0.7, 0.026, 'sine'));
        break;
      case 'sparkle':
        [1568, 1976, 2349, 2637].forEach((f, i) => note(f, t + i * 0.07, 0.5, 0.018, 'triangle'));
        break;
    }
  },
};
