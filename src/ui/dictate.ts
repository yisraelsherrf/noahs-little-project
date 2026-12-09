// A "say it" button: listens to you, has it written down, and adds the words
// to a text box. The sound is turned into a small WAV on the phone first, so
// it reads the same whichever phone recorded it.

import { api, ApiError } from '../net/api';

const MAX_SECS = 120;
const RATE = 16000;

type Phase = 'idle' | 'rec' | 'busy';
let phase: Phase = 'idle';
let started = 0;
let rec: MediaRecorder | null = null;
let stream: MediaStream | null = null;
let chunks: Blob[] = [];
let ticker: number | null = null;
let btn: HTMLButtonElement | null = null;
let target: (() => HTMLTextAreaElement | null) | null = null;
let onFail: ((msg: string) => void) | null = null;
let onText: (() => void) | null = null;

export const canDictate = () => typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

function paint() {
  if (!btn?.isConnected) return;
  btn.dataset.phase = phase;
  btn.disabled = phase === 'busy';
  const secs = Math.floor((Date.now() - started) / 1000);
  btn.innerHTML =
    phase === 'rec'
      ? `<i class="dic-dot"></i><span>Listening… ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</span><b>Done</b>`
      : phase === 'busy'
        ? '<span>Writing it down…</span>'
        : '<span>🎙️ Say it instead</span>';
  btn.setAttribute('aria-label', phase === 'rec' ? 'Stop listening' : 'Dictate');
}

/** squeeze whatever the phone recorded into mono 16 kHz WAV */
async function toWav(blob: Blob): Promise<Blob> {
  const Ctx: typeof AudioContext = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  let audio: AudioBuffer;
  try {
    const raw = await blob.arrayBuffer();
    audio = await new Promise<AudioBuffer>((ok, no) => void ctx.decodeAudioData(raw, ok, no)?.catch?.(no));
  } finally {
    void ctx.close();
  }
  const n = Math.min(Math.floor(audio.duration * RATE), MAX_SECS * RATE);
  const step = audio.sampleRate / RATE;
  const chans = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i));
  const out = new DataView(new ArrayBuffer(44 + n * 2));
  const text = (at: number, s: string) => [...s].forEach((ch, i) => out.setUint8(at + i, ch.charCodeAt(0)));
  text(0, 'RIFF'); out.setUint32(4, 36 + n * 2, true); text(8, 'WAVEfmt ');
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
  out.setUint32(24, RATE, true); out.setUint32(28, RATE * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true);
  text(36, 'data'); out.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    // average the samples this one stands for, across the channels
    const a = Math.floor(i * step), b = Math.max(a + 1, Math.min(audio.length, Math.floor((i + 1) * step)));
    let sum = 0;
    for (const ch of chans) for (let j = a; j < b; j++) sum += ch[j] ?? 0;
    const v = Math.max(-1, Math.min(1, sum / ((b - a) * chans.length)));
    out.setInt16(44 + i * 2, v * 0x7fff, true);
  }
  return new Blob([out], { type: 'audio/wav' });
}

function hush() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  rec = null;
  if (ticker != null) window.clearInterval(ticker);
  ticker = null;
}

async function finish() {
  const blob = new Blob(chunks, { type: chunks[0]?.type || 'audio/mp4' });
  chunks = [];
  hush();
  phase = 'busy';
  paint();
  try {
    if (blob.size < 800) throw new ApiError("Didn't catch anything. Try again?");
    const words = await api.dictate(await toWav(blob));
    if (!words) throw new ApiError("Didn't catch any words. Try a little closer to the phone?");
    const box = target?.();
    if (box) {
      const had = box.value.trimEnd();
      box.value = (had ? `${had} ${words}` : words).slice(0, box.maxLength > 0 ? box.maxLength : undefined);
      box.dispatchEvent(new Event('input', { bubbles: true }));
      box.scrollTop = box.scrollHeight;
      onText?.();
    }
  } catch (e) {
    onFail?.(e instanceof ApiError ? e.message : "Couldn't make that out. Try again?");
  }
  phase = 'idle';
  paint();
}

async function start() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch {
    onFail?.('The microphone is off for this app. You can allow it in Settings.');
    return;
  }
  chunks = [];
  rec = new MediaRecorder(stream);
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  rec.onstop = () => void finish();
  rec.start();
  started = Date.now();
  phase = 'rec';
  paint();
  ticker = window.setInterval(() => {
    // the button left the page (the card closed): stop listening and let it go
    if (!btn?.isConnected) {
      if (rec) rec.onstop = null;
      rec?.stop();
      hush();
      phase = 'idle';
      return;
    }
    if (Date.now() - started >= MAX_SECS * 1000) rec?.stop();
    else paint();
  }, 500);
}

/** make a button the "say it" button for a text box; safe to call again after every redraw */
export function wireDictate(button: HTMLButtonElement, box: () => HTMLTextAreaElement | null, fail: (msg: string) => void, done?: () => void) {
  btn = button;
  target = box;
  onFail = fail;
  onText = done ?? null;
  paint();
  button.addEventListener('click', () => {
    if (phase === 'idle') void start();
    else if (phase === 'rec') rec?.stop();
  });
}
