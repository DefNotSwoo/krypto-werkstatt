import type { Page } from '@playwright/test';
import { orakelOeffnen } from './daten';
import { expect, offeneVariante, test } from './hilfen';

const editor = (page: Page) => page.getByRole('region', { name: 'JavaScript-Editor' });
const status = (page: Page) => editor(page).getByRole('status');
const ergebnis = (page: Page) => editor(page).locator('.ergebnis pre');

async function ausfuehren(page: Page, code: string) {
  await page.getByRole('textbox', { name: 'JavaScript-Code' }).fill(code);
  await page.getByRole('button', { name: 'Starten' }).click();
}

test('das Orakel antwortet von Hand und im Editor gleich', async ({ page }) => {
  await page.goto('./#/aufgabe/ecb-auslesen');
  const { aufgabe, stufe, seed } = await offeneVariante(page);
  const [{ name, beispiel }] = aufgabe.orakel!(stufe);
  const erwartet = orakelOeffnen(aufgabe, stufe, seed)(name, beispiel);

  await page.getByRole('button', { name: 'Fragen', exact: true }).click();
  await expect(page.locator('.antwort')).toHaveText(erwartet);

  await page.getByRole('button', { name: 'Im Editor abfragen' }).click();
  await ausfuehren(page, `return await orakel.${name}('${beispiel}');`);
  await expect(ergebnis(page)).toHaveText(erwartet);
  await expect(status(page)).toContainText('1 Anfrage an das Orakel');
});

test('eigener Code läuft und nennt bei Fehlern die Zeile', async ({ page }) => {
  await page.goto('./#/werkbank');
  await ausfuehren(page, "console.log('Zwischenstand');\nreturn 6 * 7;");
  await expect(ergebnis(page)).toHaveText('42');
  await expect(page.getByLabel('Ausgabe')).toHaveText('Zwischenstand');
  await ausfuehren(page, '\nthrow new Error("kaputt");');
  await expect(status(page)).toHaveText('Fehler in Zeile 2: Error: kaputt');
});

test('eine Endlosschleife hält die Seite nicht auf', async ({ page }) => {
  await page.goto('./#/werkbank');
  await page.getByLabel('Zeitlimit').selectOption('5 Sekunden');
  await ausfuehren(page, 'while (true) {}');
  // Während die Schleife läuft, rechnet die Oberfläche weiter.
  await page.getByLabel('Text', { exact: true }).first().fill('Hallo');
  await expect(page.getByLabel('Hex', { exact: true }).first()).toHaveValue(/^48\s?61\s?6c\s?6c\s?6f$/i);
  await expect(status(page)).toHaveText('Läuft …');
  await expect(status(page)).toHaveText('Zeitlimit erreicht: Der Code wurde nach 5 Sekunden gestoppt.', { timeout: 15_000 });

  await ausfuehren(page, 'while (true) {}');
  await page.getByRole('button', { name: 'Abbrechen' }).click();
  await expect(status(page)).toHaveText('Abgebrochen.');
  await ausfuehren(page, 'return 1;');
  await expect(ergebnis(page)).toHaveText('1');
});

test.describe('Netzwerk', () => {
  // Der Browser meldet jede gesperrte Verbindung in der Konsole.
  test.use({ erlaubt: /Content.Security.Policy|connect-src|Fetch API cannot load/i });

  test('Code aus dem Editor erreicht kein Netzwerk', async ({ page, baseURL }) => {
    await page.goto('./#/werkbank');
    // Die eigene Seite wäre ohne die Regel erreichbar. Nur deshalb beweist der Fehler etwas.
    await ausfuehren(
      page,
      `const regel = new Promise((da) => self.addEventListener('securitypolicyviolation', (e) => da(e.effectiveDirective)));
const antwort = await fetch('${baseURL}').then((a) => 'erreichbar ' + a.status, (e) => 'gesperrt ' + e.name);
return antwort + ', ' + (await regel);`,
    );
    await expect(ergebnis(page)).toHaveText('gesperrt TypeError, connect-src');
  });
});
