/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { speciesPhotos } from './build/speciesPhotosPlugin';
import { bciOutputs } from './build/bciOutputsPlugin';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    speciesPhotos(fileURLToPath(new URL('./public/', import.meta.url))),
    bciOutputs(fileURLToPath(new URL('./', import.meta.url))),
  ],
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
