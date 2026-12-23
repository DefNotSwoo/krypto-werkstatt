import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative Pfade: die Seite läuft unter jeder Adresse, auch in einem
  // Unterordner wie bei GitHub Pages.
  base: './',
  plugins: [react()],
  test: {
    include: ['tests/**/*.test.ts'],
    testTimeout: 60_000,
  },
});
