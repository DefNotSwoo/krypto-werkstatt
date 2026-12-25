import type { Page } from '@playwright/test';
import { expect, test } from './hilfen';

/**
 * Nach einer Veröffentlichung gibt es die nachgeladenen Dateien eines noch offenen
 * Tabs nicht mehr. Die Tests spielen das nach, indem sie sie mit 404 beantworten.
 */
// React meldet den Ladefehler zusätzlich selbst, in Firefox als nacktes Objekt.
test.use({ erlaubt: /^JSHandle@object$|Failed to load|404|error loading dynamically|Importing a module script failed|dynamically imported module|Loading failed|MIME type/i });

async function dateiFehlt(page: Page, muster: RegExp) {
  await page.route(muster, (r) => r.fulfill({ status: 404, body: 'weg' }));
  return () => page.unroute(muster);
}

const meldung = (page: Page) => page.getByRole('alert');
const neuLaden = (page: Page) => meldung(page).getByRole('button', { name: 'Neu laden' }).click();

test('fehlt der Editor, bleiben die anderen Werkzeuge, der Code und der Fortschritt', async ({ page }) => {
  const editor = page.getByRole('textbox', { name: 'JavaScript-Code' });
  await page.goto('./');
  // Code von früher. Der Editor darf hier noch nicht geladen sein, sonst käme er aus dem Zwischenspeicher.
  await page.evaluate(() => localStorage.setItem('krypto-werkstatt-code', JSON.stringify({ frei: 'return 4711;' })));
  const wiederDa = await dateiFehlt(page, /assets\/Editor-/);
  await page.getByRole('link', { name: 'Werkbank', exact: true }).click();
  await expect(meldung(page)).toContainText('Der Editor ließ sich nicht laden.');
  // Der Rest der Seite bleibt benutzbar.
  await page.getByLabel('Text', { exact: true }).first().fill('Hallo');

  await wiederDa();
  await neuLaden(page);
  await expect(editor).toContainText('return 4711;');
  await expect(page.getByLabel('Text', { exact: true }).first()).toHaveValue('Hallo');
});

test('fehlt ein Theorietext, bleibt der Rest der Seite stehen', async ({ page }) => {
  await page.goto('./#/theorie/klassisch');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const wiederDa = await dateiFehlt(page, /assets\/caesar-/);
  await page.locator('.themen-liste a').first().click();
  await expect(meldung(page)).toContainText('Dieser Text ließ sich nicht laden.');
  await expect(page.getByRole('heading', { name: 'Passende Aufgaben' })).toBeVisible();
  await wiederDa();
  await neuLaden(page);
  await expect(page.getByRole('heading', { name: 'Worum geht es?' })).toBeVisible();
});

test('fehlt das Orakel, sagt es das statt zu schweigen', async ({ page }) => {
  await page.goto('./#/aufgabe/ecb-auslesen');
  await dateiFehlt(page, /assets\/orakel\.worker-/);
  await page.getByRole('button', { name: 'Fragen', exact: true }).click();
  await expect(page.locator('.antwort')).toContainText('Lade die Seite neu');
});

test('der Weg vom Orakel in den Editor endet beim Editor', async ({ page }) => {
  await page.goto('./#/aufgabe/ecb-auslesen');
  const titel = page.getByRole('heading', { name: 'JavaScript-Editor' });
  // Zweimal, erst mit nachgeladenem Editor, dann mit schon geladenem.
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: 'Im Editor abfragen' }).click();
    await expect(titel).toBeFocused();
    await expect(titel).toBeInViewport();
    await page.goBack();
  }
});
