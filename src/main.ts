import '@fontsource/fredoka/400.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import './ui/styles.css';
import './story/story.css';
import { StoryApp } from './story/app';
import { standalone } from './net/push';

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

const app = document.getElementById('app')!;
const story = new StoryApp(app);
// handy for automated checks while developing; not included in the real build
if (import.meta.env.DEV) (window as unknown as { story: StoryApp }).story = story;
story.start().catch((err) => {
  console.error(err);
  app.insertAdjacentHTML('beforeend', '<div class="fatal">Something went wrong loading the town. Try refreshing.</div>');
});
