import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// En développement, /api est envoyé à l'API locale, comme nginx le fait en production.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: 'http://127.0.0.1:3000', rewrite: path => path.replace(/^\/api/, '') }
    }
  }
});
