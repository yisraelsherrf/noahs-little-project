// The two of you, drawn from little parts you each pick: skin, hair, clothes,
// shoes and one extra. Each character is drawn standing on the left half of
// a 344 by 512 picture, holding a hand out to the middle; the one on the right
// is the same drawing turned around, so your hands meet.

export interface Look {
  skin: number;
  hair: number;
  hairC: number;
  top: number;
  topC: number;
  bottom: number;
  bottomC: number;
  shoes: number;
  shoesC: number;
  extra: number;
}

export const SKINS = ['#fde3cf', '#f6cba8', '#e8b48c', '#cf9366', '#a8693f', '#7a4a2b'];
export const HAIR_COLOURS = ['#3a261b', '#6e4027', '#a8522a', '#d9a55a', '#efd79a', '#1c1a1d', '#bdb7b2', '#e7749c', '#6d8de0'];
export const CLOTHES = ['#e8a93a', '#f3ead8', '#7da36b', '#4a6fa5', '#2f3b55', '#d85a5a', '#f2a7b8', '#9b7cc9', '#5bb5a8', '#8a5a3c', '#3a3350', '#ffffff'];
export const HAIRS = ['Messy', 'Neat', 'Long waves', 'Bob', 'Ponytail', 'Bun', 'Curls', 'Buzz'];
export const TOPS = ['Sweater', 'T-shirt', 'Hoodie', 'Cardigan', 'Shirt', 'Dress'];
export const BOTTOMS = ['Jeans', 'Shorts', 'Skirt', 'Long skirt'];
export const SHOES = ['Sneakers', 'Boots'];
export const EXTRAS = ['Nothing', 'Glasses', 'Sunglasses', 'Beanie', 'Bow', 'Scarf'];

/** how many choices each part has, for checking a look that comes from somewhere else */
export const RANGES: Record<keyof Look, number> = {
  skin: SKINS.length, hair: HAIRS.length, hairC: HAIR_COLOURS.length, top: TOPS.length, topC: CLOTHES.length,
  bottom: BOTTOMS.length, bottomC: CLOTHES.length, shoes: SHOES.length, shoesC: CLOTHES.length, extra: EXTRAS.length,
};

/** someone who hasn't picked yet */
export const DEFAULT_LOOK: Look = { skin: 1, hair: 0, hairC: 1, top: 0, topC: 0, bottom: 0, bottomC: 3, shoes: 0, shoesC: 11, extra: 0 };

export function cleanLook(v: unknown): Look | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const out = {} as Look;
  for (const k of Object.keys(RANGES) as (keyof Look)[]) {
    const n = Number(o[k]);
    if (!Number.isInteger(n) || n < 0 || n >= RANGES[k]) return null;
    out[k] = n;
  }
  return out;
}

const LINE = 'stroke="#3d2a2e" stroke-opacity="0.35" stroke-width="2.2" stroke-linejoin="round"';

/** a colour a little darker, for shading and folds */
function shade(hex: string, by = 0.18) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.round(v * (1 - by)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('')}`;
}

function hairBack(style: number, c: string) {
  switch (style) {
    case 2: // long waves, down past the shoulders
      return `<path d="M30 102 Q22 38 86 32 Q150 38 142 102 Q152 150 146 196 Q156 226 138 248 Q124 262 114 242 L60 242 Q48 262 34 248 Q16 226 26 196 Q20 150 30 102 Z" fill="${c}" ${LINE}/>`;
    case 3: // bob
      return `<path d="M28 104 Q24 36 86 32 Q148 36 144 104 L146 156 Q128 168 114 150 L58 150 Q44 168 26 156 Z" fill="${c}" ${LINE}/>`;
    case 4: // ponytail, swinging out behind
      return `<path d="M124 52 Q172 56 166 132 Q162 182 146 196 Q150 150 140 120 Q134 92 118 76 Z" fill="${c}" ${LINE}/><circle cx="128" cy="62" r="9" fill="#e85f6a"/>`;
    case 5: // bun on top
      return `<circle cx="86" cy="30" r="24" fill="${c}" ${LINE}/>`;
    case 6: // a cloud of curls
      return [[44, 64], [62, 40], [86, 32], [110, 40], [128, 64], [138, 92], [34, 92], [140, 120], [32, 120]]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" fill="${c}" ${LINE}/>`)
        .join('');
  }
  return '';
}

function hairFront(style: number, c: string) {
  const dark = shade(c, 0.22);
  switch (style) {
    case 0: // messy: a tousled mop with a few tufts
      return `<path d="M36 104 Q26 44 80 34 Q96 22 108 34 Q146 40 138 104 Q132 76 116 70 Q110 84 96 74 Q84 88 70 72 Q52 80 46 106 Z" fill="${c}" ${LINE}/>
        <path d="M62 38 Q66 22 80 26 M100 30 Q112 18 120 30" stroke="${c}" stroke-width="9" stroke-linecap="round" fill="none"/>
        <path d="M74 50 Q84 60 96 52 M108 54 Q118 62 124 76" stroke="${dark}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    case 1: // neat, parted at the side
    case 4:
    case 5:
      return `<path d="M36 104 Q32 40 86 36 Q142 40 136 104 Q134 70 106 60 Q74 78 42 100 Z" fill="${c}" ${LINE}/>
        <path d="M106 60 Q96 48 84 44" stroke="${dark}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    case 2: // long waves: a soft fringe and locks down both cheeks
      return `<path d="M34 112 Q32 42 86 38 Q140 42 138 112 Q130 70 100 62 Q74 70 50 108 Q44 140 40 168 Q30 140 34 112 Z" fill="${c}" ${LINE}/>
        <path d="M132 96 Q144 136 132 176 Q126 140 124 110 Z" fill="${c}" ${LINE}/>`;
    case 3: // bob: straight bangs
      return `<path d="M36 104 Q36 40 86 38 Q136 40 136 104 Q134 84 128 78 Q108 84 86 82 Q62 84 44 78 Q38 86 36 104 Z" fill="${c}" ${LINE}/>`;
    case 6: // curls: a few over the forehead
      return [[56, 64], [76, 56], [98, 56], [118, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${c}" ${LINE}/>`).join('');
    case 7: // buzz: very short, close to the head
      return `<path d="M38 98 Q36 40 86 38 Q136 40 134 98 Q122 62 86 60 Q50 62 38 98 Z" fill="${c}" opacity="0.9"/>`;
  }
  return '';
}

function extraHtml(extra: number, l: Look) {
  const top = CLOTHES[l.topC];
  switch (extra) {
    case 1:
      return `<g fill="rgba(255,255,255,0.25)" stroke="#3a3350" stroke-width="3"><circle cx="68" cy="104" r="13"/><circle cx="104" cy="104" r="13"/></g><path d="M81 103 Q86 99 91 103" stroke="#3a3350" stroke-width="3" fill="none"/>`;
    case 2:
      return `<g fill="#2a2433" stroke="#2a2433" stroke-width="2"><rect x="53" y="94" width="30" height="20" rx="8"/><rect x="89" y="94" width="30" height="20" rx="8"/></g><path d="M83 102 L89 102" stroke="#2a2433" stroke-width="3"/><path d="M58 99 L66 99" stroke="#fff" stroke-opacity="0.5" stroke-width="3" stroke-linecap="round"/>`;
    case 3: {
      const b = top === '#ffffff' || top === '#f3ead8' ? '#d85a5a' : top;
      return `<path d="M32 84 Q32 22 86 20 Q140 22 140 84 Z" fill="${b}" ${LINE}/><rect x="30" y="74" width="112" height="16" rx="8" fill="${shade(b)}" ${LINE}/><circle cx="86" cy="18" r="11" fill="${shade(b, -0.3)}" ${LINE}/>`;
    }
    case 4:
      return `<g fill="#e85f6a" ${LINE}><path d="M118 46 L100 34 L102 60 Z"/><path d="M118 46 L136 34 L134 60 Z"/></g><circle cx="118" cy="47" r="5" fill="#c84552"/>`;
    case 5:
      return `<path d="M58 152 Q86 166 114 152 L116 174 Q86 188 56 174 Z" fill="#e85f6a" ${LINE}/><path d="M64 172 L60 226 L76 226 L78 176 Z" fill="#d84d5a" ${LINE}/>`;
  }
  return '';
}

/** one of you, on the left half of the picture, reaching to the right */
function figure(l: Look) {
  const skin = SKINS[l.skin], skinD = shade(skin, 0.12);
  const hair = HAIR_COLOURS[l.hairC];
  const top = CLOTHES[l.topC], topD = shade(top);
  const bot = CLOTHES[l.bottomC], botD = shade(bot);
  const shoe = CLOTHES[l.shoesC], shoeD = shade(shoe, 0.25);
  const dress = l.top === 5;
  const short = l.top === 1 || dress;
  const out: string[] = [];

  out.push(hairBack(l.hair, hair));
  // neck
  out.push(`<rect x="76" y="138" width="20" height="30" rx="6" fill="${skinD}"/>`);

  // legs: bare where nothing covers them
  const bare = dress || l.bottom !== 0;
  if (bare) out.push(`<g fill="${skin}" ${LINE}><rect x="62" y="290" width="22" height="176" rx="10"/><rect x="90" y="290" width="22" height="176" rx="10"/></g>`);
  if (!dress && l.bottom === 0)
    out.push(`<g fill="${bot}" ${LINE}><path d="M56 284 L118 284 L116 458 L92 458 L88 330 L84 458 L60 458 Z"/></g>
      <g fill="${botD}"><rect x="58" y="446" width="27" height="12" rx="3"/><rect x="90" y="446" width="27" height="12" rx="3"/></g>
      <path d="M87 296 L87 330" stroke="${botD}" stroke-width="2"/>`);

  // shoes: sneakers or boots
  if (l.shoes === 1)
    out.push(`<g fill="${shoe}" ${LINE}><path d="M60 404 L84 404 L84 476 Q88 496 70 496 L50 496 Q44 482 60 474 Z"/><path d="M90 404 L114 404 L114 474 Q126 482 120 496 L96 496 Q86 496 90 476 Z"/></g>
      <g fill="${shoeD}"><rect x="58" y="404" width="28" height="9" rx="3"/><rect x="88" y="404" width="28" height="9" rx="3"/><rect x="46" y="490" width="40" height="7" rx="3"/><rect x="88" y="490" width="36" height="7" rx="3"/></g>`);
  else
    out.push(`<g fill="${shoe}" ${LINE}><path d="M58 458 L86 458 L86 486 Q86 496 76 496 L48 496 Q40 494 42 484 Q46 470 58 466 Z"/><path d="M90 458 L116 458 L118 466 Q130 470 132 484 Q134 494 126 496 L98 496 Q90 496 90 486 Z"/></g>
      <g fill="#fff" opacity="0.9"><rect x="42" y="488" width="44" height="8" rx="4"/><rect x="90" y="488" width="44" height="8" rx="4"/></g>
      <path d="M62 470 L76 466 M98 466 L112 470" stroke="${shoeD}" stroke-width="2.5" stroke-linecap="round"/>`);

  // skirts and shorts
  if (!dress) {
    if (l.bottom === 1) out.push(`<path d="M56 284 L118 284 L122 350 L90 350 L87 318 L84 350 L52 350 Z" fill="${bot}" ${LINE}/>`);
    if (l.bottom === 2) out.push(`<path d="M56 280 L118 280 L138 376 Q86 392 36 376 Z" fill="${bot}" ${LINE}/><path d="M72 292 L64 378 M102 292 L110 378" stroke="${botD}" stroke-width="2"/>`);
    if (l.bottom === 3) out.push(`<path d="M56 280 L118 280 L140 440 Q86 456 34 440 Z" fill="${bot}" ${LINE}/><path d="M72 292 L60 444 M102 292 L114 444 M87 292 L87 450" stroke="${botD}" stroke-width="2"/>`);
  }

  // the top half
  if (dress) {
    out.push(`<path d="M50 178 Q86 160 122 178 L118 270 L144 392 Q86 412 28 392 L54 270 Z" fill="${top}" ${LINE}/>`);
    out.push(
      [[60, 320], [88, 300], [112, 336], [74, 362], [104, 376], [52, 380], [124, 384], [90, 340], [70, 220], [100, 240], [84, 196]]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#fff" opacity="0.75"/>`)
        .join(''),
    );
    out.push(`<path d="M54 270 Q86 282 118 270" stroke="${topD}" stroke-width="5" fill="none"/>`);
  } else {
    out.push(`<path d="M48 178 Q86 158 124 178 L120 296 Q86 304 52 296 Z" fill="${top}" ${LINE}/>`);
    if (l.top === 0)
      out.push(`<path d="M52 284 Q86 294 120 284" stroke="${topD}" stroke-width="10" fill="none"/>
        <path d="M74 192 Q70 236 74 280 M98 192 Q102 236 98 280" stroke="${topD}" stroke-width="3" fill="none" stroke-dasharray="7 5"/>
        <path d="M68 168 Q86 178 104 168" stroke="${topD}" stroke-width="6" fill="none" stroke-linecap="round"/>`);
    if (l.top === 2)
      out.push(`<path d="M60 168 Q86 196 112 168 Q118 182 110 190 Q86 210 62 190 Q54 182 60 168 Z" fill="${topD}"/>
        <path d="M80 196 L78 226 M92 196 L94 226" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M66 246 L106 246 L110 280 L62 280 Z" fill="${topD}" opacity="0.7"/>`);
    if (l.top === 3)
      out.push(`<path d="M74 172 L98 172 L96 298 L76 298 Z" fill="#fbf6ec"/>
        <path d="M74 172 L76 298 M98 172 L96 298" stroke="${topD}" stroke-width="3"/>
        <g fill="${topD}"><circle cx="70" cy="214" r="3.5"/><circle cx="70" cy="244" r="3.5"/><circle cx="70" cy="274" r="3.5"/></g>
        <rect x="100" y="250" width="16" height="16" rx="3" fill="none" stroke="${topD}" stroke-width="2.5"/>`);
    if (l.top === 4)
      out.push(`<path d="M70 166 L86 186 L102 166 L106 180 L86 194 L66 180 Z" fill="#fff" ${LINE}/>
        <path d="M86 194 L86 296" stroke="${topD}" stroke-width="2"/>
        <g fill="${topD}"><circle cx="90" cy="214" r="2.6"/><circle cx="90" cy="238" r="2.6"/><circle cx="90" cy="262" r="2.6"/></g>`);
  }

  // arms: the outer one hangs down, the inner one reaches across to hold hands
  const sleeve = short ? 42 : 112;
  const arm = (d: string) =>
    `<path d="${d}" stroke="#3d2a2e" stroke-opacity="0.35" stroke-width="25" fill="none" stroke-linecap="round"/>
     <path d="${d}" stroke="${skin}" stroke-width="21" fill="none" stroke-linecap="round"/>
     <path d="${d}" stroke="${top}" stroke-width="22" fill="none" stroke-linecap="round" pathLength="112" stroke-dasharray="${sleeve} 200"/>`;
  out.push(arm('M52 188 Q36 238 42 290'));
  out.push(arm('M120 188 Q140 236 164 282'));
  if (!short) out.push(`<path d="M37 278 L49 280 M157 268 L168 276" stroke="${topD}" stroke-width="6" stroke-linecap="round"/>`);
  out.push(`<circle cx="42" cy="296" r="11" fill="${skin}" ${LINE}/><circle cx="166" cy="286" r="11" fill="${skin}" ${LINE}/>`);

  // the head
  out.push(`<g fill="${skin}" ${LINE}><circle cx="38" cy="106" r="11"/><circle cx="134" cy="106" r="11"/><ellipse cx="86" cy="98" rx="48" ry="52"/></g>`);
  out.push(`<ellipse cx="62" cy="124" rx="9" ry="5" fill="#ff8f8f" opacity="0.45"/><ellipse cx="110" cy="124" rx="9" ry="5" fill="#ff8f8f" opacity="0.45"/>`);
  out.push(`<g fill="#2d2236"><ellipse cx="68" cy="106" rx="6.5" ry="8.5"/><ellipse cx="104" cy="106" rx="6.5" ry="8.5"/></g>
    <g fill="#fff"><circle cx="70.5" cy="102.5" r="2.4"/><circle cx="106.5" cy="102.5" r="2.4"/></g>
    <path d="M60 90 Q68 85 76 89 M96 89 Q104 85 112 90" stroke="${shade(hair, 0.15)}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M84 116 Q86 119 89 116" stroke="${shade(skin, 0.3)}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M76 126 Q86 136 96 126" stroke="#9a3f45" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  out.push(hairFront(l.hair, hair));
  out.push(extraHtml(l.extra, l));
  return out.join('');
}

/** the two of you, hand in hand */
export function coupleSvg(left: Look, right: Look) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 344 512"><g>${figure(left)}</g><g transform="translate(344 0) scale(-1 1)">${figure(right)}</g></svg>`;
}

/** one of you on your own, for the dressing-up screen */
export function soloSvg(l: Look) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 0 172 512" role="img" aria-label="Your character">${figure(l)}</svg>`;
}

/** just the face, for a little round picture */
export function faceSvg(l: Look) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="16 14 140 140">${figure(l)}</svg>`;
}

export const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
