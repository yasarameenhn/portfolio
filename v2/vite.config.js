import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const r = (p) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [react()],
  css: {
    postcss: {
      plugins: [],
    },
  },
  server: { host: '127.0.0.1', port: 5175, strictPort: true },
  build: {
    rollupOptions: { input: { main: r('./index.html') } },
  },
});
