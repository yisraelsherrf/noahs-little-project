import '@fontsource/fredoka/400.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import './ui/styles.css';
import './story/story.css';
import { StoryApp } from './story/app';
import { standalone } from './net/push';
// the glass look goes last, so it sets the style for everything that floats over the pictures
import './ui/glass.css';
import { watchEmoji } from './ui/emoji';
import { wireMotion } from './ui/motion';

// On the iPhone Home Screen the page can come up one status bar short of the
// screen, leaving an empty strip at the bottom. Stretch it to the whole screen.
function fillScreen() {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!ios || !standalone()) return;
  const portrait = innerHeight >= innerWidth;
  const full = portrait ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
  const short = full - innerHeight;
  // only the status bar's worth (or so) is missing: anything else is the keyboard or a split screen
  const fix = short > 4 && short < 80;
  document.documentElement.style.setProperty('--app-h', fix ? `${full}px` : '');
}
fillScreen();
addEventListener('resize', fillScreen);
addEventListener('orientationchange', () => setTimeout(fillScreen, 300));

// After an update goes live, a page that was already open can ask for a piece of
// the old version that's gone. Load the new version (once) instead of breaking.
addEventListener('vite:preloadError', (e) => {
  if (sessionStorage.getItem('olw.reloaded')) return;
  e.preventDefault();
  sessionStorage.setItem('olw.reloaded', '1');
  location.reload();
});
setTimeout(() => sessionStorage.removeItem('olw.reloaded'), 15_000);

// every emoji becomes a matching 3D one
watchEmoji();
// springy presses, and a tap you can feel on the main buttons
wireMotion();

const app = document.getElementById('app')!;
const story = new StoryApp(app);
// handy for automated checks while developing; not included in the real build
if (import.meta.env.DEV) (window as unknown as { story: StoryApp }).story = story;
story.start().catch((err) => {
  console.error(err);
  app.insertAdjacentHTML('beforeend', '<div class="fatal">Something went wrong loading the town. Try refreshing.</div>');
});
