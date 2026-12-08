import '@fontsource/fredoka/400.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import './ui/styles.css';
import { Game } from './game';

const app = document.getElementById('app')!;
const game = new Game(app);
// handy for automated checks while developing; not included in the real build
if (import.meta.env.DEV) (window as unknown as { game: Game }).game = game;
game.start().catch((err) => {
  console.error(err);
  app.insertAdjacentHTML('beforeend', '<div class="fatal">Something went wrong loading the town. Try refreshing.</div>');
});
