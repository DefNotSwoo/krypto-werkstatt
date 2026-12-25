import { expect, test as basis } from '@playwright/test';
import type { Page } from '@playwright/test';
import { baueVariante, findeAufgabe, routeLesen } from './daten';

interface Waechter {
  /** Meldungen in der Konsole, die ein Test absichtlich auslöst. */
  erlaubt: RegExp | null;
  waechter: void;
}

/** Jeder Test scheitert auch an Fehlern in der Konsole und an Anfragen nach außen. */
export const test = basis.extend<Waechter>({
  erlaubt: [null, { option: true }],
  waechter: [
    async ({ page, baseURL, erlaubt }, use) => {
      const funde: string[] = [];
      page.on('pageerror', (e) => funde.push(`Ausnahme: ${e.message}`));
      page.on('console', (m) => {
        if ((m.type() === 'error' || m.type() === 'warning') && !erlaubt?.test(m.text())) funde.push(`Konsole: ${m.text()}`);
      });
      page.on('request', (r) => {
        if (!/^(blob|data):/.test(r.url()) && !r.url().startsWith(baseURL!)) funde.push(`Anfrage nach außen: ${r.url()}`);
      });
      await use();
      expect(funde).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

/** Baut die Variante nach, die gerade offen ist. Nur daher kennen die Tests die Flag. */
export async function offeneVariante(page: Page) {
  await expect(page).toHaveURL(/seed=/);
  const route = routeLesen(new URL(page.url()).hash);
  if (route.seite !== 'aufgabe' || !route.stufe || !route.seed) throw new Error(`Keine Aufgabe offen: ${page.url()}`);
  const aufgabe = findeAufgabe(route.id)!;
  return { aufgabe, ...baueVariante(aufgabe, route.stufe, route.seed) };
}

export async function flagEinreichen(page: Page, flag: string) {
  await page.getByLabel('Deine Flag').fill(flag);
  await page.getByRole('button', { name: 'Prüfen' }).click();
}

/** Öffnet eine Aufgabe und löst sie. */
export async function loesen(page: Page, id: string) {
  await page.goto(`./#/aufgabe/${id}`);
  const variante = await offeneVariante(page);
  await flagEinreichen(page, variante.flag);
  await expect(page.getByRole('heading', { name: 'Gelöst' })).toBeVisible();
  return variante;
}
