// Every emoji the app shows becomes a soft 3D one (Microsoft's Fluent Emoji),
// so the icons all match. It watches the page and swaps emoji in text as it
// appears; what you type stays as text in the box, and any emoji the app
// doesn't carry stays as the phone's own.

import { EMOJI_FILES } from '../shared/emoji-list';

/** one emoji: a pictograph with its joiners, variation marks, skin tones, or a flag */
const EMOJI = /(?:[\u{1F1E6}-\u{1F1FF}]{2}|[☀-➿⭐⭕⌚-⏿\u{1F000}-\u{1FAFF}]️?(?:‍[☀-➿\u{1F000}-\u{1FAFF}]️?)*)/gu;
const SKIP = 'script, style, textarea, input, select, [contenteditable], canvas, svg, .no-emo';

/** the file for an emoji, if we carry it */
function file(e: string): string | null {
  const cps = [...e].map((c) => c.codePointAt(0)!.toString(16));
  const full = cps.join('-');
  if (EMOJI_FILES.has(full)) return full;
  const bare = cps.filter((c) => c !== 'fe0f').join('-');
  if (EMOJI_FILES.has(bare)) return bare;
  if (EMOJI_FILES.has(`${bare}-fe0f`)) return `${bare}-fe0f`;
  return null;
}

function swapText(node: Text) {
  const text = node.data;
  EMOJI.lastIndex = 0;
  if (!EMOJI.test(text)) return;
  EMOJI.lastIndex = 0;
  const frag = document.createDocumentFragment();
  let at = 0;
  let changed = false;
  for (const m of text.matchAll(EMOJI)) {
    const f = file(m[0]);
    if (!f) continue;
    changed = true;
    if (m.index! > at) frag.append(text.slice(at, m.index));
    const img = document.createElement('img');
    img.className = 'emo';
    img.src = `/art/emoji/${f}.webp`;
    img.alt = m[0];
    img.draggable = false;
    img.decoding = 'async';
    frag.append(img);
    at = m.index! + m[0].length;
  }
  if (!changed) return;
  if (at < text.length) frag.append(text.slice(at));
  node.replaceWith(frag);
}

/** swap the emoji in everything under this element */
export function emojify(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) {
    const parent = (root as Text).parentElement;
    if (parent && !parent.closest(SKIP)) swapText(root as Text);
    return;
  }
  if (!(root instanceof Element) || root.closest(SKIP)) return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => ((n as Text).parentElement?.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const texts: Text[] = [];
  while (walk.nextNode()) texts.push(walk.currentNode as Text);
  texts.forEach(swapText);
}

/** keep swapping as the page changes */
export function watchEmoji() {
  const pending = new Set<Node>();
  let queued = false;
  const flush = () => {
    queued = false;
    for (const n of pending) if (n.isConnected) emojify(n);
    pending.clear();
  };
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'characterData') pending.add(m.target);
      else m.addedNodes.forEach((n) => pending.add(n));
    }
    if (!queued) {
      queued = true;
      queueMicrotask(flush);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  emojify(document.body);
}
