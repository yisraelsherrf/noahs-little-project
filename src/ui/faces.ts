// Drawing the characters: DiceBear's open art styles turn a look (an art style
// and a choice for each part) into a picture, here on the phone. In town the two
// of you are a pair of round face pins, holding a little heart between you.

import { createAvatar } from '@dicebear/core';
import { adventurer, openPeeps, personas, toonHead } from '@dicebear/collection';
import { type Look, type Part, STYLE_BY_ID, STYLES, type StyleId } from '../shared/avatar';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const DRAW: Record<StyleId, any> = { toonHead, adventurer, openPeeps, personas };

/** what a part can be: its variants (plus 'none' when it can be left out), or its colours */
export function choices(style: StyleId, part: Part): string[] {
  const prop = DRAW[style].schema.properties[part.key];
  if (!prop) return [];
  if (part.kind === 'colour') return (prop.default as string[]) ?? [];
  const list = (prop.items?.enum as string[]) ?? [];
  return part.chance ? ['none', ...list] : list;
}

/** the look as DiceBear options */
function options(look: Look | null, seed: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const o: Record<string, any> = { seed, randomizeIds: true, backgroundColor: ['transparent'] };
  if (!look) return o;
  const style = STYLE_BY_ID.get(look.style)!;
  for (const p of style.parts) {
    const v = look.parts[p.key];
    if (v == null) continue;
    if (v === 'none' && p.chance) o[p.chance] = 0;
    else {
      o[p.key] = [v];
      if (p.chance) o[p.chance] = 100;
    }
  }
  return o;
}

/** someone who hasn't made their character yet */
const STARTER: Look = { style: 'toonHead', parts: {} };

/** a character's face, as a picture */
export function faceSvg(look: Look | null, seed: string) {
  const l = look ?? STARTER;
  return createAvatar(DRAW[l.style], options(l, seed)).toString();
}
export const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
export const faceUrl = (look: Look | null, seed: string) => svgUrl(faceSvg(look, seed));

/** a fresh look in a style: a random choice for every part */
export function randomLook(style: StyleId): Look {
  const parts: Record<string, string> = {};
  for (const p of STYLE_BY_ID.get(style)!.parts) {
    const c = choices(style, p).filter((v) => v !== 'none' || Math.random() < 0.6);
    if (c.length) parts[p.key] = c[Math.floor(Math.random() * c.length)];
  }
  return { style, parts };
}

/** a starting look in a style: the first choice for every part, leaving out the extras */
export function firstLook(style: StyleId): Look {
  const parts: Record<string, string> = {};
  for (const p of STYLE_BY_ID.get(style)!.parts) {
    const c = choices(style, p);
    // extras start off; hair always starts on
    parts[p.key] = p.chance && p.key !== 'hair' ? 'none' : c.find((v) => v !== 'none') ?? c[0];
  }
  return { style, parts };
}

/** one avatar placed inside a bigger picture */
function place(svg: string, x: number, y: number, size: number) {
  return svg.replace(/^<svg([^>]*)>/, (_, attrs: string) => `<svg${attrs.replace(/\s(width|height)="[^"]*"/g, '')} x="${x}" y="${y}" width="${size}" height="${size}">`);
}

/** the two of you in town: round face pins side by side, a little heart between */
export function pinsSvg(a: Look | null, b: Look | null) {
  const R = 78, CY = 352;
  const pin = (cx: number, look: Look | null, seed: string, id: string) => `
    <defs><clipPath id="${id}"><circle cx="${cx}" cy="${CY}" r="${R - 6}"/></clipPath></defs>
    <path d="M${cx} 506 L${cx - 26} ${CY + R - 10} A${R} ${R} 0 1 1 ${cx + 26} ${CY + R - 10} Z" fill="rgba(40,30,60,0.25)" transform="translate(0 7)"/>
    <path d="M${cx} 506 L${cx - 26} ${CY + R - 10} A${R} ${R} 0 1 1 ${cx + 26} ${CY + R - 10} Z" fill="#ffffff"/>
    <circle cx="${cx}" cy="${CY}" r="${R - 6}" fill="#fbefe3"/>
    <g clip-path="url(#${id})">${place(faceSvg(look, seed), cx - R + 4, CY - R + 8, (R - 4) * 2)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 344 512">
    ${pin(84, a, 'a', 'pa')}${pin(260, b, 'b', 'pb')}
    <path d="M172 296 C 162 284 146 288 146 302 C 146 316 162 325 172 334 C 182 325 198 316 198 302 C 198 288 182 284 172 296 Z" fill="#ef5f6c" stroke="#fff" stroke-width="5"/>
  </svg>`;
}

export const STYLE_LIST = STYLES;
