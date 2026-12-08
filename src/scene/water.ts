// Animated sea. Redrawn a few times per second (pixel-art water reads best at a
// low frame rate).
//
// Two layers work together:
//  - a small repeating "open sea" tile with drifting ripples and sparkles,
//    used everywhere, including beyond the edges of the island's world;
//  - a coastal layer over it with the lighter shallows, dithered depth bands
//    and foam that laps against the shore. Deep pixels are left transparent
//    so the open sea shows through without a seam.

import { C, hexToRgb, hash2, makeCanvas } from '../art/core';
import { MARGIN, EW, EH, type Terrain } from './terrain';

type RGB = [number, number, number];

const TW = 64;
const TH = 40;
const DEEP_FROM = 34;

export class Water {
  canvas: HTMLCanvasElement;
  private g: CanvasRenderingContext2D;
  private img: ImageData;
  private base: Uint8ClampedArray;
  private cells: Int32Array;
  private dist: Uint8Array;
  private tile: HTMLCanvasElement;
  private tg: CanvasRenderingContext2D;
  private timg: ImageData;
  pattern: CanvasPattern | null = null;
  private foam = hexToRgb(C.foam);
  private light = hexToRgb(C.seaLight);
  private shallow = hexToRgb(C.seaShallow);
  private mid = hexToRgb(C.seaMid);
  private sea = hexToRgb(C.sea);
  private deep = hexToRgb(C.seaDeep);

  constructor(t: Terrain) {
    [this.canvas, this.g] = makeCanvas(EW, EH);
    this.img = this.g.createImageData(EW, EH);
    [this.tile, this.tg] = makeCanvas(TW, TH);
    this.timg = this.tg.createImageData(TW, TH);
    this.dist = t.waterDist;
    const cells: number[] = [];
    for (let i = 0; i < EW * EH; i++) if (!t.solid[i] && this.dist[i] < DEEP_FROM) cells.push(i);
    this.cells = Int32Array.from(cells);
    this.base = new Uint8ClampedArray(EW * EH * 4);
    for (const i of this.cells) {
      const x = i % EW, y = (i / EW) | 0;
      const c = this.depthColor(this.dist[i], x, y);
      if (!c) continue;
      this.base[i * 4] = c[0];
      this.base[i * 4 + 1] = c[1];
      this.base[i * 4 + 2] = c[2];
      this.base[i * 4 + 3] = 255;
    }
  }

  private depthColor(d: number, x: number, y: number): RGB | null {
    const dither = (x + y) % 2 === 0;
    if (d <= 4) return this.light;
    if (d <= 5) return dither ? this.light : this.shallow;
    if (d <= 11) return this.shallow;
    if (d <= 12) return dither ? this.shallow : this.mid;
    if (d <= 21) return this.mid;
    if (d <= 22) return dither ? this.mid : this.sea;
    if (d <= 32) return this.sea;
    if (d <= 33) return dither ? this.sea : null; // let the open sea show through
    return null;
  }

  private ripple(x: number, y: number, t: number) {
    // periodic in the tile so the open sea repeats seamlessly
    const phase = (x / TW) * Math.PI * 2 * 3 + t * 0.9 + Math.sin((y / TH) * Math.PI * 2) * 3;
    return Math.sin(phase) > 0.94;
  }

  private updateTile(t: number) {
    const d = this.timg.data;
    const tick = Math.floor(t * 3);
    for (let y = 0; y < TH; y++)
      for (let x = 0; x < TW; x++) {
        let c = this.deep;
        if (((y % 5) + 5) % 5 === 0 && this.ripple(x, y, t)) c = this.sea;
        if (hash2(x, y, tick) < 0.0016) c = this.foam;
        const i = (y * TW + x) * 4;
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      }
    this.tg.putImageData(this.timg, 0, 0);
    this.pattern = this.g.createPattern(this.tile, 'repeat');
  }

  update(t: number) {
    this.updateTile(t);
    const out = this.img.data;
    out.set(this.base);
    const tick = Math.floor(t * 3);
    const slow = Math.floor(t * 1.4);
    for (let k = 0; k < this.cells.length; k++) {
      const i = this.cells[k];
      if (out[i * 4 + 3] === 0) continue;
      // world coordinates, so ripples line up with the open-sea tile
      const x = (i % EW) - MARGIN, y = ((i / EW) | 0) - MARGIN;
      const d = this.dist[i];
      let c: RGB | null = null;
      const wave = Math.sin(t * 1.8 + x * 0.35 + y * 0.22);
      if (d <= 1) c = hash2(x, y, slow) > 0.15 ? this.foam : this.light;
      else if (d === 2 && wave > 0.15) c = this.foam;
      else if (d === 3 && wave > 0.75) c = this.foam;
      else if (d > 6) {
        if (((y % 5) + 5) % 5 === 0 && this.ripple(x, y, t)) c = d > 20 ? this.mid : this.light;
        if (hash2(x, y, tick) < 0.0016) c = this.foam;
      }
      if (c) {
        out[i * 4] = c[0];
        out[i * 4 + 1] = c[1];
        out[i * 4 + 2] = c[2];
      }
    }
    this.g.putImageData(this.img, 0, 0);
  }
}
