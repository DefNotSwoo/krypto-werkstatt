import { readFile } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { expect, loesen, test } from './hilfen';

const punkte = (page: Page) => page.locator('.kopf-punkte strong');

async function dateiLaden(page: Page, inhalt: string) {
  const wahl = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Aus Datei laden' }).click();
  await (await wahl).setFiles({ name: 'stand.json', mimeType: 'application/json', buffer: Buffer.from(inhalt) });
}

test('der Fortschritt übersteht das Neuladen', async ({ page }) => {
  const { aufgabe } = await loesen(page, 'caesar');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Gelöst' })).toBeVisible();
  await expect(punkte(page)).toHaveText(String(aufgabe.punkte.leicht));
});

test('sichern, zurücksetzen und wieder laden', async ({ page }) => {
  const { aufgabe } = await loesen(page, 'caesar');
  const erreicht = String(aufgabe.punkte.leicht);
  await page.goto('./#/fortschritt');

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Als Datei sichern' }).click();
  const datei = await download;
  expect(datei.suggestedFilename()).toMatch(/^krypto-werkstatt-\d{4}-\d\d-\d\d\.json$/);
  const inhalt = await readFile(await datei.path(), 'utf8');

  await page.getByRole('button', { name: 'Zurücksetzen' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Zurücksetzen' }).click();
  await expect(punkte(page)).toHaveText('0');

  await dateiLaden(page, inhalt);
  const dialog = page.getByRole('dialog', { name: 'Fortschritt ersetzen?' });
  await expect(dialog).toContainText(`In der Datei: ${erreicht} Punkte`);
  await dialog.getByRole('button', { name: 'Ersetzen' }).click();
  await expect(page.getByText('Fortschritt geladen.')).toBeVisible();
  await expect(punkte(page)).toHaveText(erreicht);
  await page.reload();
  await expect(punkte(page)).toHaveText(erreicht);
});

test('eine kaputte Datei ändert nichts', async ({ page }) => {
  const { aufgabe } = await loesen(page, 'caesar');
  await page.goto('./#/fortschritt');
  const vorher = await page.evaluate(() => localStorage.getItem('krypto-werkstatt'));

  for (const inhalt of ['{"schema":1,', '{"schema":1,"aktuell":{},"varianten":{"x":{"hinweise":99}}}']) {
    // Neu geladen, damit nicht die Meldung vom Durchgang davor zählt.
    await page.reload();
    await dateiLaden(page, inhalt);
    await expect(page.getByText('Diese Datei ist kein gültiger Export')).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
  await expect(punkte(page)).toHaveText(String(aufgabe.punkte.leicht));
  expect(await page.evaluate(() => localStorage.getItem('krypto-werkstatt'))).toBe(vorher);
});

test('der Dialog nimmt den Fokus und gibt ihn zurück', async ({ page }) => {
  await loesen(page, 'caesar');
  await page.goto('./#/fortschritt');
  const knopf = page.getByRole('button', { name: 'Zurücksetzen' });
  const dialog = page.getByRole('dialog', { name: 'Alles zurücksetzen?' });

  // Mit der Tastatur, denn Safari gibt Knöpfen beim Anklicken keinen Fokus.
  await knopf.focus();
  await page.keyboard.press('Enter');
  await expect(dialog.getByRole('button', { name: 'Abbrechen' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(knopf).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(dialog.getByRole('button', { name: 'Abbrechen' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(knopf).toBeFocused();
  await expect(punkte(page)).not.toHaveText('0');
});
