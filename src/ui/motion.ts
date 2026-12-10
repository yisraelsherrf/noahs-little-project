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

/** slide an element in from an offset (in px) to where its stylesheet puts it */
export function springIn(el: HTMLElement, from: { x?: number; y?: number; scale?: number }, then?: () => void) {
  if (calm()) return then?.();
  const t = `translate3d(${from.x ?? 0}px, ${from.y ?? 0}px, 0) scale(${from.scale ?? 1})`;
  // hold it at the start right away: the spring begins a frame later, and it mustn't flash in place first
  el.style.transition = 'none';
  el.style.transform = t;
  animate(el, { transform: [t, 'translate3d(0px, 0px, 0) scale(1)'] }, SPRING).then(() => {
    el.style.transition = '';
    el.style.transform = '';
    then?.();
  });
}

/** slide an element out to an offset; it stays there until its stylesheet takes over */
export function springOut(el: HTMLElement, to: { x?: number; y?: number; scale?: number }, then?: () => void) {
  if (calm()) return then?.();
  const t = `translate3d(${to.x ?? 0}px, ${to.y ?? 0}px, 0) scale(${to.scale ?? 1})`;
  const start = 'translate3d(0px, 0px, 0) scale(1)';
  // keep it where it was until the spring takes over, so it doesn't vanish for a frame first
  el.style.transition = 'none';
  el.style.transform = start;
  animate(el, { transform: [start, t] }, AWAY).then(() => {
    el.style.transition = '';
    el.style.transform = '';
    then?.();
  });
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
