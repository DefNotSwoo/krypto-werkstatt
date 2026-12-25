import { findeAufgabe, findeThema, KATEGORIEN, WOCHEN } from './daten';
import { expect, test } from './hilfen';

test('von der Kategorie über das Thema zur Aufgabe und zurück', async ({ page }) => {
  const kategorie = KATEGORIEN.find((k) => k.id === 'klassisch')!;
  const thema = findeThema('caesar')!;
  const aufgabe = findeAufgabe('caesar')!;
  const h1 = page.getByRole('heading', { level: 1 });

  await page.goto('./#/theorie/klassisch');
  await expect(h1).toHaveText(`Formeln und Erklärungen: ${kategorie.titel}`);
  await page.locator('.themen-liste').getByRole('link', { name: thema.titel, exact: true }).click();
  await expect(h1).toHaveText(thema.titel);
  await expect(page.locator('main')).toBeFocused();
  await expect(page.locator('.formel-karte math').first()).toBeVisible();

  await page.getByRole('article').getByRole('link', { name: aufgabe.titel }).click();
  await expect(h1).toHaveText(aufgabe.titel);
  await page.locator('.aufgabe-daten').getByRole('link', { name: thema.titel, exact: true }).click();
  await expect(h1).toHaveText(thema.titel);
  await page.goBack();
  await expect(h1).toHaveText(aufgabe.titel);
});

test('vom Studiengang durch eine Woche blättern', async ({ page }) => {
  const woche = WOCHEN[0];
  const [erstes, zweites] = woche.themen.map((id) => findeThema(id)!);
  const h1 = page.getByRole('heading', { level: 1 });

  await page.goto('./');
  await page.getByRole('navigation', { name: 'Hauptmenü' }).getByRole('link', { name: 'Mein Studiengang' }).click();
  await page.getByRole('link', { name: woche.titel, exact: true }).click();
  await expect(h1).toHaveText(`Woche ${woche.nr}: ${woche.titel}`);
  await page.locator('.themen-liste').getByRole('link', { name: erstes.titel, exact: true }).click();
  await page.getByRole('link', { name: `Weiter: ${zweites.titel}` }).click();
  await expect(h1).toHaveText(zweites.titel);
  await page.getByRole('link', { name: `Zurück: ${erstes.titel}` }).click();
  await expect(h1).toHaveText(erstes.titel);
});

for (const adresse of ['gibt-es-nicht', 'aufgabe/gibt-es-nicht', 'studium/99', 'theorie/klassisch/gibt-es-nicht']) {
  test(`unbekannte Adresse ${adresse}`, async ({ page }) => {
    await page.goto(`./#/${adresse}`);
    await expect(page.getByRole('heading', { name: 'Diese Seite gibt es nicht' })).toBeVisible();
    await page.getByRole('link', { name: 'Zu den Aufgaben' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Werkzeugwand');
  });
}
