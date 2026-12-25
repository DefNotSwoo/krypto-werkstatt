import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { lizenzen, VITE_LISTE, workerOhnePakete } from './werkzeuge/lizenzen.ts';
import { schriften } from './werkzeuge/schriften.ts';

/**
 * Content Security Policy für die fertige Seite. Der Worker mit dem Code aus
 * dem Editor erbt sie: connect-src 'none' sperrt fetch und WebSockets, der Code
 * erreicht also keine fremden Server. Nur beim Bauen, weil der Dev-Server
 * selbst Verbindungen und eingebettete Skripte braucht.
 */
const REGELN = [
  "default-src 'none'",
  "script-src 'self'",
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data:",
  "connect-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

const sicherheitsregeln: Plugin = {
  name: 'sicherheitsregeln',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: REGELN }, injectTo: 'head-prepend' },
  ],
};

export default defineConfig({
  // Relative Pfade: die Seite läuft unter jeder Adresse, auch in einem
  // Unterordner wie bei GitHub Pages.
  base: './',
  plugins: [react(), schriften, sicherheitsregeln, lizenzen],
  worker: { plugins: () => [workerOhnePakete()] },
  build: { license: { fileName: VITE_LISTE } },
  test: {
    include: ['tests/**/*.test.ts'],
    // Großzügig, weil die Rechner bei GitHub deutlich langsamer sind.
    testTimeout: 180_000,
  },
});
