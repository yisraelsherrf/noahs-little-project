// The lighthouse beam sweeping across the whole screen: what you see when the
// other one has sent you a light. A soft golden cone swings over everything,
// twice, and fades.

import { calm } from './motion';

export function beamSweep(from: { x: number; y: number }, times = 2) {
  if (calm()) return;
  const el = document.createElement('div');
  el.className = 'beam-sweep';
  el.style.setProperty('--bx', `${from.x}px`);
  el.style.setProperty('--by', `${from.y}px`);
  el.innerHTML = '<i></i><b></b>';
  document.body.appendChild(el);
  const cone = el.querySelector('i')!;
  const ms = 1500;
  const swing = cone.animate(
    [
      { transform: 'rotate(100deg)', opacity: 0 },
      { transform: 'rotate(125deg)', opacity: 1, offset: 0.15 },
      { transform: 'rotate(235deg)', opacity: 1, offset: 0.85 },
      { transform: 'rotate(260deg)', opacity: 0 },
    ],
    { duration: ms, iterations: times, direction: 'alternate', easing: 'ease-in-out' },
  );
  el.querySelector('b')!.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: ms * times, easing: 'ease-out' });
  swing.finished.then(() => el.remove(), () => el.remove());
}
