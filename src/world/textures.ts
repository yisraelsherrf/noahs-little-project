// Small textures painted in code (so nothing needs downloading): a soft
// speckle for grass and sand, cobblestones for the streets, and wood planks.

import * as THREE from 'three';
import { rng } from '../core/noise';

function canvas(size: number) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return { c, g: c.getContext('2d')! };
}

function finish(c: HTMLCanvasElement, repeat = 1) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.repeat.set(repeat, repeat);
  return t;
}

/** Light speckle, multiplied over the ground's colour so grass isn't flat. */
export function speckleTexture() {
  const { c, g } = canvas(256);
  g.fillStyle = '#f2f2f2';
  g.fillRect(0, 0, 256, 256);
  const r = rng(3);
  for (let i = 0; i < 2600; i++) {
    const x = r() * 256, y = r() * 256;
    const v = 200 + Math.floor(r() * 55);
    g.fillStyle = `rgb(${v},${v},${v})`;
    // little blade-ish strokes
    g.fillRect(x, y, 1 + r() * 1.5, 2 + r() * 3);
  }
  for (let i = 0; i < 500; i++) {
    const x = r() * 256, y = r() * 256;
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.fillRect(x, y, 1, 2);
  }
  return finish(c);
}

/** Rounded cobblestones in warm greys and creams. */
export function cobbleTexture() {
  const S = 512;
  const { c, g } = canvas(S);
  g.fillStyle = '#b9ab95';
  g.fillRect(0, 0, S, S);
  const r = rng(11);
  const rows = 8;
  const h = S / rows;
  for (let row = 0; row < rows; row++) {
    let x = row % 2 ? -h * 0.5 : 0;
    while (x < S) {
      const w = h * (0.8 + r() * 0.6);
      const tone = 214 + Math.floor(r() * 30);
      const warm = Math.floor(r() * 10);
      const draw = (ox: number) => {
        const rx = x + ox + 3, ry = row * h + 3, rw = w - 6, rh = h - 6;
        const grad = g.createLinearGradient(0, ry, 0, ry + rh);
        grad.addColorStop(0, `rgb(${tone + 8},${tone + 4 - warm},${tone - 8 - warm})`);
        grad.addColorStop(1, `rgb(${tone - 22},${tone - 26 - warm},${tone - 36 - warm})`);
        g.fillStyle = grad;
        g.beginPath();
        g.roundRect(rx, ry, rw, rh, 12);
        g.fill();
      };
      draw(0);
      if (x + w > S) draw(-S);
      if (x < 0) draw(S);
      x += w;
    }
  }
  return finish(c);
}

/** Wood planks running along x. */
export function plankTexture(base = [196, 150, 104]) {
  const S = 256;
  const { c, g } = canvas(S);
  const r = rng(19);
  const rows = 6;
  const h = S / rows;
  for (let i = 0; i < rows; i++) {
    const k = 0.9 + r() * 0.18;
    g.fillStyle = `rgb(${base[0] * k},${base[1] * k},${base[2] * k})`;
    g.fillRect(0, i * h, S, h);
    for (let j = 0; j < 14; j++) {
      g.fillStyle = `rgba(90,55,30,${0.05 + r() * 0.07})`;
      g.fillRect(r() * S, i * h + r() * h, 20 + r() * 80, 1.5);
    }
    g.fillStyle = 'rgba(70,40,20,0.55)';
    g.fillRect(0, i * h, S, 2.5);
    g.fillRect(((i * 97) % 5) * 51, i * h, 2.5, h);
  }
  return finish(c);
}
