// Gentle synthesized surf. Nothing loads from the network: it is filtered
// noise whose volume rises and falls like waves. Off until the user turns it on.

export class Ambience {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  on = false;

  private start() {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      // brown noise: soft and low
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = last * 3.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 700;
    const swell = ctx.createGain();
    swell.gain.value = 0.5;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.11;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.35;
    lfo.connect(lfoGain).connect(swell.gain);
    const master = ctx.createGain();
    master.gain.value = 0;
    src.connect(lp).connect(swell).connect(master).connect(ctx.destination);
    src.start();
    lfo.start();
    this.ctx = ctx;
    this.master = master;
  }

  toggle(): boolean {
    if (!this.ctx) this.start();
    this.on = !this.on;
    const now = this.ctx!.currentTime;
    this.master!.gain.cancelScheduledValues(now);
    this.master!.gain.setTargetAtTime(this.on ? 0.35 : 0, now, 0.6);
    if (this.on) this.ctx!.resume();
    return this.on;
  }
}
