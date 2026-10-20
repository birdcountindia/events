/// <reference types="vitest/config" />
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** Folders (under public/) holding the species photos; same filenames in both. */
const SPECIES_THUMB_DIR = 'images/cropped_480x320/cropped_480x320';
const SPECIES_FULL_DIR = 'images/cropped_960x640/cropped_960x640';
const SPECIES_PHOTOS_ID = 'virtual:species-photos';

/**
 * Exposes `virtual:species-photos`: the photo filenames found in both species
 * folders, read at dev/build time so no image has to be listed or imported by
 * hand. Adding or removing a file updates the list (full reload in dev).
 */
function speciesPhotos(): Plugin {
  const publicDir = fileURLToPath(new URL('./public/', import.meta.url));
  const resolvedId = `\0${SPECIES_PHOTOS_ID}`;
  const list = (dir: string) =>
    existsSync(publicDir + dir)
      ? readdirSync(publicDir + dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
      : [];
  return {
    name: 'species-photos',
    resolveId: (id) => (id === SPECIES_PHOTOS_ID ? resolvedId : undefined),
    load(id) {
      if (id !== resolvedId) return;
      const full = new Set(list(SPECIES_FULL_DIR));
      const files = list(SPECIES_THUMB_DIR)
        .filter((f) => full.has(f))
        .sort((a, b) => a.localeCompare(b));
      return [
        `export const THUMB_DIR = ${JSON.stringify(`/${SPECIES_THUMB_DIR}`)};`,
        `export const FULL_DIR = ${JSON.stringify(`/${SPECIES_FULL_DIR}`)};`,
        `export const FILES = ${JSON.stringify(files)};`,
      ].join('\n');
    },
    configureServer(server) {
      const refresh = (file: string) => {
        if (!file.replace(/\\/g, '/').includes('/images/cropped_')) return;
        const mod = server.moduleGraph.getModuleById(resolvedId);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', refresh);
      server.watcher.on('unlink', refresh);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), speciesPhotos()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
    // Pin "today" so date-derived statuses are deterministic.
    env: { VITE_REFERENCE_DATE: '2026-10-01' },
  },
});
