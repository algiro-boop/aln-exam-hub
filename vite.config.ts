import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * Pone en dist/sw.js una versión distinta en cada compilación (hash del manifiesto).
 * Así el navegador reinstala el service worker al publicar una versión nueva y este
 * precarga TODOS los archivos (incluidas las fuentes de KaTeX) para usarlos sin conexión.
 */
function swVersion(): Plugin {
  let outDir = 'dist';
  return {
    name: 'aln-sw-version',
    apply: 'build',
    configResolved(c) {
      outDir = path.resolve(c.root, c.build.outDir);
    },
    closeBundle() {
      const manifest = fs.readFileSync(path.join(outDir, 'asset-manifest.json'));
      const sw = path.join(outDir, 'sw.js');
      const src = fs.readFileSync(sw, 'utf8');
      const hash = createHash('sha256').update(manifest).update(src).digest('hex').slice(0, 12);
      if (!src.includes('__BUILD__')) throw new Error('sw.js sin marcador __BUILD__');
      fs.writeFileSync(sw, src.replace('__BUILD__', hash));
    },
  };
}

// base relativa: funciona igual en GitHub Pages (/<repo>/), Vercel o abriendo dist/ con un servidor estático.
export default defineConfig({
  base: './',
  plugins: [react(), swVersion()],
  json: { stringify: true },
  build: { target: 'es2022', manifest: 'asset-manifest.json', chunkSizeWarningLimit: 4000 },
  test: { include: ['tests/**/*.test.ts'] },
});
