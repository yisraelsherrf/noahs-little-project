import { defineConfig } from 'vite';

// While developing, send /api/... requests to the local server (`npm run api`).
export default defineConfig({
  server: { proxy: { '/api': 'http://127.0.0.1:8787' } },
});
