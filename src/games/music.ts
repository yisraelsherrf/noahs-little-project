// Soft café music, made right here in the browser (no music files, nothing
// to license): mellow electric piano chords, a round bass, brushed drums,
// a few dreamy notes on top, and a little record crackle.

import { audioMode } from '../ui/sound';

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

/** bass note and chord notes for each bar */
type Chord = { bass: number; notes: number[] };
const FMAJ7: Chord = { bass: 41, notes: [57, 60, 64, 67] };
const EM7: Chord = { bass: 40, notes: [55, 59, 62, 64] };
const DM9: Chord = { bass: 38, notes: [53, 57, 60, 64] };
const CMAJ9: Chord = { bass: 36, notes: [52, 55, 59, 62] };
const AM9: Chord = { bass: 45, notes: [55, 60, 64, 71] };
const G13: Chord = { bass: 43, notes: [53, 57, 59, 64] };
const SONG: Chord[] = [
  FMAJ7, EM7, DM9, CMAJ9,
  FMAJ7, EM7, DM9, CMAJ9,
  AM9, DM9, G13, CMAJ9,
  FMAJ7, EM7, DM9, G13,
];
const PENTA = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81];

const BPM = 72;
const BEAT = 60 / BPM;
const STEP = BEAT / 2; // eighth notes
const SWING = BEAT * 0.14;

export class CafeMusic {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private bus!: GainNode;
  private drums!: GainNode;
  private delay!: GainNode;
  private verb!: GainNode;
  private noise!: AudioBuffer;
  private crackle: AudioBufferSourceNode | null = null;
  private timer = 0;
  private nextTime = 0;
  private step = 0;
  private melody = 4;
  private wanted = false;
  private listeners = new Set<() => void>();

  constructor() {
    document.addEventListener('visibilitychange', () => {
      // browsers slow timers down in the background, so rest while hidden
      if (!this.wanted || !this.ctx) return;
      if (document.hidden) this.fade(false);
      else this.fade(true);
    });
  }

  get playing() {
    return this.wanted;
  }

  onChange(fn: () => void) {
    this.listeners.add(fn);
  }

  toggle() {
    if (this.wanted) this.stop();
    else this.play();
  }

  play() {
    if (this.wanted) return;
    this.wanted = true;
    if (!this.ctx) this.build();
    this.fade(true);
    this.listeners.forEach((f) => f());
  }

  stop() {
    if (!this.wanted) return;
    this.wanted = false;
    this.fade(false);
    this.listeners.forEach((f) => f());
  }

  private fade(on: boolean) {
    const ctx = this.ctx!;
    const g = this.master.gain;
    const now = ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    if (on) {
      audioMode('playback');
      ctx.resume();
      g.linearRampToValueAtTime(0.75, now + 1.8);
      if (!this.timer) {
        this.nextTime = ctx.currentTime + 0.1;
        this.timer = window.setInterval(() => this.schedule(), 25);
      }
      if (!this.crackle) this.startCrackle();
    } else {
      g.linearRampToValueAtTime(0, now + 0.9);
      // once it has faded out, rest (unless it was switched back on meanwhile)
      setTimeout(() => {
        if (this.wanted && !document.hidden) return;
        clearInterval(this.timer);
        this.timer = 0;
        this.crackle?.stop();
        this.crackle = null;
        ctx.suspend();
        audioMode('ambient');
      }, 1000);
    }
  }

  // ---------- the sound setup ----------

  private build() {
    const ctx = new AudioContext();
    this.ctx = ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    comp.connect(ctx.destination);
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    // warm and a little muffled, like an old record
    const warm = ctx.createBiquadFilter();
    warm.type = 'lowpass';
    warm.frequency.value = 3200;
    warm.connect(this.master);
    this.master.connect(comp);

    this.bus = ctx.createGain();
    this.bus.connect(warm);
    this.drums = ctx.createGain();
    this.drums.gain.value = 0.55;
    this.drums.connect(warm);

    // an echo for the dreamy notes
    this.delay = ctx.createGain();
    const d = ctx.createDelay(1);
    d.delayTime.value = BEAT * 0.75;
    const fb = ctx.createGain();
    fb.gain.value = 0.35;
    const dark = ctx.createBiquadFilter();
    dark.type = 'lowpass';
    dark.frequency.value = 1800;
    this.delay.connect(d);
    d.connect(dark);
    dark.connect(fb);
    fb.connect(d);
    dark.connect(warm);

    // a soft room around everything
    this.verb = ctx.createGain();
    this.verb.gain.value = 0.3;
    const conv = ctx.createConvolver();
    conv.buffer = this.roomImpulse(2.4);
    this.verb.connect(conv);
    conv.connect(warm);
    this.bus.connect(this.verb);

    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  private roomImpulse(seconds: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const ch = buf.getChannelData(c);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return buf;
  }

  private startCrackle() {
    const ctx = this.ctx!;
    const len = ctx.sampleRate * 5;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * 0.012;
      if (Math.random() < 0.0004) ch[i] = (Math.random() * 2 - 1) * (0.25 + Math.random() * 0.5);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2500;
    bp.Q.value = 0.6;
    const g = ctx.createGain();
    g.gain.value = 0.22;
    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start();
    this.crackle = src;
  }

  // ---------- playing along ----------

  private schedule() {
    const ctx = this.ctx!;
    while (this.nextTime < ctx.currentTime + 0.15) {
      this.playStep(this.step, this.nextTime + (this.step % 2 ? SWING : 0));
      this.step++;
      this.nextTime += STEP;
    }
  }

  private playStep(step: number, t: number) {
    const inBar = step % 8;
    const chord = SONG[Math.floor(step / 8) % SONG.length];
    const r = Math.random;
    // chords: on the one, and sometimes a soft push before beat three
    if (inBar === 0) this.chord(chord, t, 0.9, BEAT * 3.6);
    if (inBar === 3 && r() < 0.45) this.chord(chord, t, 0.45, BEAT * 1.2);
    // bass
    if (inBar === 0) this.bass(chord.bass, t, BEAT * 1.6, 0.9);
    if (inBar === 4 && r() < 0.8) this.bass(chord.bass + (r() < 0.5 ? 7 : 12), t, BEAT * 1.2, 0.6);
    if (inBar === 7 && r() < 0.3) this.bass(chord.bass + 5, t, BEAT * 0.5, 0.45);
    // drums
    if (inBar === 0 || inBar === 4 || (inBar === 5 && r() < 0.35)) this.kick(t);
    if (inBar === 2 || inBar === 6) this.snare(t);
    this.hat(t, inBar % 2 ? 0.55 : 0.85);
    // a few dreamy notes on top
    if (r() < (inBar % 2 ? 0.08 : 0.16)) {
      this.melody = Math.max(0, Math.min(PENTA.length - 1, this.melody + Math.round((r() - 0.5) * 4)));
      this.lead(PENTA[this.melody] + 12, t);
    }
  }

  /** an electric piano note: a soft sine, gently "bent" by a second one for that bell-like Rhodes sound */
  private keys(note: number, t: number, vel: number, dur: number) {
    const ctx = this.ctx!;
    const f = midi(note);
    const car = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const amp = ctx.createGain();
    car.frequency.value = f;
    mod.frequency.value = f;
    modGain.gain.setValueAtTime(f * 1.4 * vel, t);
    modGain.gain.exponentialRampToValueAtTime(f * 0.15, t + 0.8);
    mod.connect(modGain);
    modGain.connect(car.frequency);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(0.07 * vel, t + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.025 * vel, t + 0.9);
    amp.gain.setValueAtTime(0.025 * vel, t + dur);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.6);
    car.connect(amp);
    amp.connect(this.bus);
    car.start(t);
    mod.start(t);
    car.stop(t + dur + 0.7);
    mod.stop(t + dur + 0.7);
  }

  private chord(c: Chord, t: number, vel: number, dur: number) {
    // strummed a tiny bit, never exactly the same
    c.notes.forEach((n, i) => this.keys(n, t + i * 0.018 + Math.random() * 0.01, vel * (0.75 + Math.random() * 0.25), dur));
  }

  private bass(note: number, t: number, dur: number, vel: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = midi(note);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.32 * vel, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.12 * vel, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.15);
    o.connect(lp);
    lp.connect(g);
    g.connect(this.bus);
    o.start(t);
    o.stop(t + dur + 0.2);
  }

  private lead(note: number, t: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = midi(note);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.045, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    o.connect(g);
    g.connect(this.bus);
    g.connect(this.delay);
    o.start(t);
    o.stop(t + 1.5);
  }

  private kick(t: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.75, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    o.connect(g);
    g.connect(this.drums);
    o.start(t);
    o.stop(t + 0.45);
  }

  private hit(t: number, type: BiquadFilterType, freq: number, vol: number, len: number, q = 0.7) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f);
    f.connect(g);
    g.connect(this.drums);
    src.start(t, Math.random() * 0.5);
    src.stop(t + len + 0.05);
  }

  private snare(t: number) {
    this.hit(t, 'bandpass', 1900, 0.32, 0.22, 0.6);
  }

  private hat(t: number, vel: number) {
    this.hit(t, 'highpass', 7500, 0.09 * vel, 0.05);
  }
}

/** one record player for the whole app, so the music keeps going as you walk around */
export const music = new CafeMusic();
