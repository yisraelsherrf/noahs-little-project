// Build two pages: the app itself, and the test page for turning the town in 3D.
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: { main: 'index.html', turn: 'turn.html' },
    },
  },
});
