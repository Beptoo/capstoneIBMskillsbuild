import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // pdfjs-dist ships a large CommonJS build; pre-bundle it so Vite
    // doesn't attempt to transform the worker file at runtime.
    include: ['pdfjs-dist'],
  },
  build: {
    // pdfjs-dist is intentionally large (~670 kB); raise the advisory limit.
    chunkSizeWarningLimit: 1000,
  },
});
