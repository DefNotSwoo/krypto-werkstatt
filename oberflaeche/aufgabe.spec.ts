import { baueVariante, findeAufgabe } from './daten';
import { expect, flagEinreichen, offeneVariante, test } from './hilfen';

test('von der Karte zur Aufgabe und mit der richtigen Flag zurück', async ({ page }) => {
  const caesar = findeAufgabe('caesar')!;
  await page.goto('./');
  await page.getByRole('link', { name: new RegExp(`^${caesar.titel}`) }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(caesar.titel);
  const { flag } = await offeneVariante(page);
  const meldung = page.locator('#flag-meldung');

  await flagEinreichen(page, 'ohne Klammern');
  await expect(meldung).toContainText('Das zählt nicht als Fehlversuch.');
  await flagEinreichen(page, 'KW{SICHER_NICHT_DIE_FLAG}');
  await expect(meldung).toHaveText('Das ist nicht die richtige Flag.');
  await expect(page.getByText('1 Fehlversuch', { exact: false })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'So funktioniert es' })).toHaveCount(0);

  await flagEinreichen(page, flag);
  await expect(page.getByRole('heading', { name: 'Gelöst' })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'So funktioniert es' })).toBeVisible();

  const punkte = String(caesar.punkte.leicht);
  await expect(page.locator('.kopf-punkte strong')).toHaveText(punkte);
  await page.getByRole('navigation', { name: 'Hauptmenü' }).getByRole('link', { name: 'Aufgaben' }).click();
  await expect(page.getByRole('link', { name: new RegExp(`^${caesar.titel}`) })).toContainText(`${punkte} Punkte geholt`);
});

test('ein Link mit Stufe und Seed zeigt überall dieselbe Variante', async ({ browser, baseURL }) => {
  const aufgabe = findeAufgabe('substitution')!;
  const material = (seed: string) => baueVariante(aufgabe, 'mittel', seed).material[0].inhalt;

  // Jeder Aufruf bekommt einen eigenen, leeren Browser wie bei einer anderen Person.
  const oeffnen = async (seed: string) => {
    const kontext = await browser.newContext({ baseURL });
    const seite = await kontext.newPage();
    await seite.goto(`./#/aufgabe/substitution?stufe=mittel&seed=${seed}&v=${aufgabe.version}`);
    await expect(seite.getByRole('radio', { name: 'mittel' })).toBeChecked();
    const inhalt = await seite.locator('.material pre').first().textContent();
    const text = await seite.locator('.aufgabe-text').innerText();
    await kontext.close();
    return { inhalt, text };
  };

  const [eins, zwei, andere] = [await oeffnen('k7m2-x9qd'), await oeffnen('k7m2-x9qd'), await oeffnen('abcd-2345')];
  expect(eins.inhalt).toBe(material('k7m2-x9qd'));
  expect(zwei).toEqual(eins);
  expect(andere.inhalt).toBe(material('abcd-2345'));
  expect(andere.inhalt).not.toBe(eins.inhalt);
});
