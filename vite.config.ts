import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// base relativa: funciona igual en GitHub Pages (/<repo>/), Vercel o abriendo dist/ con un servidor estático.
export default defineConfig({
  base: './',
  plugins: [react()],
  json: { stringify: true },
  build: { target: 'es2022', manifest: 'asset-manifest.json', chunkSizeWarningLimit: 4000 },
  test: { include: ['tests/**/*.test.ts'] },
});
