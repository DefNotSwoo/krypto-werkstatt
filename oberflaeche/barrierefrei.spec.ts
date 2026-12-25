import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { findeAufgabe, findeThema } from './daten';
import { expect, flagEinreichen, loesen, test } from './hilfen';

/** WCAG 2.2 A und AA, dazu die empfohlenen Regeln von axe. Keine ist abgeschaltet. */
const REGELN = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

/** Prüft die Seite am Schreibtisch und bei 320 px, das entspricht 1280 px mit 400 % Zoom. */
async function pruefen(page: Page) {
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const { violations } = await new AxeBuilder({ page }).withTags(REGELN).analyze();
    expect(violations.map((v) => `${width} px, ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  }
}

const klappenOeffnen = (page: Page) => page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
const h1 = (page: Page) => page.getByRole('heading', { level: 1 });

for (const [name, adresse, titel] of [
  ['Karte', '', 'Werkzeugwand'],
  ['Mein Studiengang', 'studium', 'Mein Studiengang: IT-Sicherheit'],
  ['Woche', 'studium/6', 'Woche 6: Diffie-Hellman und RSA'],
  ['Fortschritt', 'fortschritt', 'Fortschritt'],
  ['Fehlerseite', 'gibt-es-nicht', 'Diese Seite gibt es nicht'],
]) {
  test(`axe: ${name}`, async ({ page }) => {
    await page.goto(`./#/${adresse}`);
    await expect(h1(page)).toHaveText(titel);
    await pruefen(page);
  });
}

test('axe: Thema mit Formeln, Tabelle und offenen Klappen', async ({ page }) => {
  await page.goto('./#/theorie/aes/ecb');
  await expect(page.getByRole('heading', { name: 'Kurz prüfen' })).toBeVisible();
  await klappenOeffnen(page);
  await pruefen(page);
});

test('axe: Aufgabe mit Orakel, falscher Flag, Hinweisen und Rückfrage', async ({ page }) => {
  await page.goto('./#/aufgabe/ecb-auslesen');
  await page.getByRole('button', { name: 'Fragen', exact: true }).click();
  await expect(page.locator('.antwort')).toBeVisible();
  await flagEinreichen(page, 'KW{SICHER_NICHT_DIE_FLAG}');
  for (const name of ['Denkanstoß', 'Ansatz', 'Erster Schritt', 'Vollständige Lösung']) {
    await page.getByRole('button', { name: `${name} zeigen` }).click();
  }
  await expect(page.getByRole('button', { name: 'Lösung zeigen' })).toBeVisible();
  await pruefen(page);
});

test('axe: gelöste Aufgabe mit Erklärung', async ({ page }) => {
  await loesen(page, 'kleine-gruppe');
  await expect(page.getByRole('heading', { name: 'So funktioniert es' })).toBeVisible();
  await pruefen(page);
});

test('axe: Werkbank mit Ergebnissen', async ({ page }) => {
  await page.goto('./#/werkbank');
  await page.getByRole('textbox', { name: 'JavaScript-Code' }).fill("console.log('gut');\nconsole.error('schlecht');\nreturn 1;");
  await page.getByRole('button', { name: 'Starten' }).click();
  // Der Unterschied steht auch im Text, nicht nur in der Farbe.
  await expect(page.getByRole('group', { name: 'Ausgabe' })).toHaveText('gut Achtung: schlecht');
  await page.getByLabel('Daten in Hex').fill('00'.repeat(16) + '11'.repeat(16) + '00'.repeat(16));
  await expect(page.getByRole('row', { name: /^(00){16} 2 1, 3$/ })).toBeVisible();
  await pruefen(page);
});

test('axe: offener Dialog', async ({ page }) => {
  await page.goto('./#/fortschritt');
  await page.getByRole('button', { name: 'Zurücksetzen' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await pruefen(page);
});

test('nach einem Seitenwechsel sagen Fokus und Tab, wo man ist', async ({ page }) => {
  const aufgabe = findeAufgabe('caesar')!;
  const thema = findeThema('caesar')!;
  await page.goto('./');
  await expect(h1(page)).toBeVisible();
  for (const [adresse, titel] of [
    ['#/studium', 'Mein Studiengang'],
    ['#/aufgabe/caesar', aufgabe.titel],
    ['#/theorie/klassisch/caesar', thema.titel],
    ['#/gibt-es-nicht', 'Seite nicht gefunden'],
  ]) {
    await page.evaluate((a) => (location.hash = a), adresse);
    await expect(page.getByRole('main', { name: titel, exact: true })).toBeFocused();
    await expect(page).toHaveTitle(`${titel} · Krypto-Werkstatt`);
  }
});

test('die Tabulatortaste führt durch den Editor hindurch', async ({ page }) => {
  await page.goto('./#/werkbank');
  const editor = page.getByRole('textbox', { name: 'JavaScript-Code' });
  await editor.focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Starten' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(editor).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(editor).not.toBeFocused();
});

test('Formeln haben einen gesprochenen Namen', async ({ page }) => {
  await page.goto('./#/theorie/xor/zufall');
  const formeln = page.locator('math');
  await expect(formeln.first()).toBeVisible();
  await klappenOeffnen(page); // Verstecktes hat keinen Namen.
  for (const formel of await formeln.all()) await expect(formel).toHaveAccessibleName(/\S/);
  await expect(formeln.first()).toHaveAccessibleName(
    'x Index n plus 1 Ende Index gleich Klammer auf a mal x Index n plus c Klammer zu modulo m',
  );
});
