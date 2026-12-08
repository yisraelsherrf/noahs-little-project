import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/600.css';
import '@fontsource/pixelify-sans/700.css';
import './ui/styles.css';
import { Town } from './scene/town';
import { View } from './scene/view';
import { UI } from './ui/ui';

const root = document.getElementById('app')!;
const town = new Town();
town.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const view = new View(town, root);
const ui = new UI(root, town, view);

// optional ?time=night etc. for previews and testing
const q = new URLSearchParams(location.search).get('time');
if (q === 'dawn' || q === 'day' || q === 'dusk' || q === 'night') town.lighting.setting = q;

let last = performance.now();
function loop(now: number) {
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
  last = now;
  town.update(dt);
  view.frame(dt);
  ui.positionBubble();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
