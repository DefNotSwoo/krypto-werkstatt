import { defineConfig, devices } from '@playwright/test';

// Wie bei GitHub Pages in einem Unterordner, damit ein falscher Pfad auffällt.
const ADRESSE = 'http://127.0.0.1:4174/krypto-werkstatt/';

/**
 * Prüft die gebaute Seite, denn nur dort gilt die Content Security Policy.
 * `npm run oberflaeche` baut sie vorher neu.
 */
export default defineConfig({
  testDir: 'oberflaeche',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Ein wackliger Test soll auffallen und nicht beim zweiten Versuch durchrutschen.
  retries: 0,
  // Die Rechner bei GitHub sind langsamer. Gewartet wird nur, solange etwas fehlt.
  timeout: 90_000,
  expect: { timeout: 10_000 },
  workers: process.env.CI ? 4 : undefined,
  reporter: 'list',
  use: { baseURL: ADRESSE, locale: 'de-DE' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: 'npx vite preview --host 127.0.0.1 --port 4174 --strictPort --base /krypto-werkstatt/',
    url: ADRESSE,
  },
});
