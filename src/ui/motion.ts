// How things move: real spring physics (the Motion library) for cards, the
// chat, banners and button presses, and a little tap you can feel (ios-haptics)
// on the main buttons. Everything stays put for anyone who asks their phone
// for less motion.

import { animate, stagger } from 'motion';
import { hapticTrigger } from 'ios-haptics';

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** springs that feel like iPhone: quick, soft, barely any bounce */
export const SPRING = { type: 'spring', bounce: 0.14, duration: 0.5 } as const;
const SNAPPY = { type: 'spring', bounce: 0.35, duration: 0.35 } as const;
const AWAY = { type: 'spring', bounce: 0, duration: 0.32 } as const;

/** the spring running on each element, so a newer one can take over cleanly */
const running = new WeakMap<HTMLElement, { stop(): void }>();

/**
 * Run one spring on an element's transform. The element's own CSS transition is
 * switched off for the whole run and only switched back on a frame after the
 * end: otherwise Safari (iPhone) replays the slide a second time as a CSS
 * transition from the starting spot, which looks like the card popping up twice.
 */
function spring(el: HTMLElement, from: string, to: string, opts: typeof SPRING | typeof AWAY, then?: () => void) {
  running.get(el)?.stop();
  // hold it at the start right away: the spring begins a frame later, and it mustn't flash in place first
  el.style.transition = 'none';
  el.style.transform = from;
  const a = animate(el, { transform: [from, to] }, opts);
  let live = true;
  running.set(el, { stop: () => ((live = false), a.stop()) });
  a.then(() => {
    if (!live) return;
    running.delete(el);
    // hand back to the stylesheet (which already puts it where the spring ended) with no transition running
    el.style.transform = '';
    void el.offsetHeight;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (running.has(el)) return;
        el.style.transition = '';
      }),
    );
    then?.();
  });
}

const tf = (o: { x?: number; y?: number; scale?: number }) => `translate3d(${o.x ?? 0}px, ${o.y ?? 0}px, 0) scale(${o.scale ?? 1})`;
const REST = 'translate3d(0px, 0px, 0) scale(1)';

/** slide an element in from an offset (in px) to where its stylesheet puts it */
export function springIn(el: HTMLElement, from: { x?: number; y?: number; scale?: number }, then?: () => void) {
  if (calm()) return then?.();
  spring(el, tf(from), REST, SPRING, then);
}

/** slide an element out to an offset; it stays there until its stylesheet takes over */
export function springOut(el: HTMLElement, to: { x?: number; y?: number; scale?: number }, then?: () => void) {
  if (calm()) return then?.();
  spring(el, REST, tf(to), AWAY, then);
}

/** keep an element out of sight (off by this offset) until springIn brings it up */
export function holdOff(el: HTMLElement, at: { x?: number; y?: number }) {
  running.get(el)?.stop();
  running.delete(el);
  el.style.transition = 'none';
  el.style.transform = tf(at);
}

/** the tags on a picture pop up one after another */
export function popTags(root: ParentNode = document) {
  if (calm()) return;
  const icons = [...root.querySelectorAll<HTMLElement>('.spot .spot-icon')];
  if (!icons.length) return;
  animate(icons, { scale: [0.3, 1], opacity: [0, 1] }, { ...SNAPPY, delay: stagger(0.045, { startDelay: 0.15 }) });
}

// ---------- pressing things ----------

/** what squishes a little when pressed (things that move about for other reasons are left alone) */
const PRESSABLE = '.btn, .round-btn, .ch-tab, .ch-send, .g-again, .g-pill, .pl-tile, .pl-chip, .ds-row, .av-style, .av-dot, .av-step button, .du-opt, .ch-quick button, .ch-b-quick button, .room-tabs button, .sheet-close';
/** what you can feel tapping (on iPhones that allow it) */
const FEEL = '.btn.primary, .ch-send, .ch-tab, .g-again, .arcade-dock, .ch-b-quick button, .av-style, .pl-tile, .round-btn.menu';

function wirePress() {
  let held: HTMLElement | null = null;
  const up = () => {
    if (!held) return;
    const el = held;
    held = null;
    animate(el, { scale: 1 }, SNAPPY).then(() => (el.style.transform = ''));
  };
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (calm()) return;
      const el = (e.target as HTMLElement).closest<HTMLElement>(PRESSABLE);
      if (!el || (el as HTMLButtonElement).disabled) return;
      held = el;
      animate(el, { scale: 0.94 }, { duration: 0.12 });
    },
    { passive: true, capture: true },
  );
  document.addEventListener('pointerup', up, { passive: true, capture: true });
  document.addEventListener('pointercancel', up, { passive: true, capture: true });
}

/** give the main buttons a tap you can feel, as they appear */
function wireFeel() {
  const add = (root: ParentNode) => root.querySelectorAll<HTMLElement>(FEEL).forEach((el) => hapticTrigger(el));
  new MutationObserver((list) => {
    for (const m of list)
      m.addedNodes.forEach((n) => {
        if (!(n instanceof HTMLElement)) return;
        if (n.matches(FEEL)) hapticTrigger(n);
        add(n);
      });
  }).observe(document.body, { childList: true, subtree: true });
  add(document);
}

export function wireMotion() {
  wirePress();
  wireFeel();
}
