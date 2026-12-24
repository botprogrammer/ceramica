/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the built site works from any folder or host path (the preview
// host serves the files under its own path and blocks every other origin).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 },
  server: { host: true },
  // Unit tests live next to the code they test; tests/ is for Playwright.
  test: { include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'] },
});
