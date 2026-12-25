import type { Page } from '@playwright/test';
import { AUFGABEN, findeThema, KATEGORIE_THEMEN, KATEGORIEN, STUFEN, VORSCHAU, WOCHEN } from './daten';
import { expect, test } from './hilfen';

/** Ein übliches Handy und der Schreibtisch mit 400 % Zoom, den WCAG 1.4.10 verlangt. */
const BREITEN = [390, 320];

/** Adresse und Überschrift. Die Listen kommen aus den Daten, neue Seiten sind also automatisch dabei. */
type Seite = [adresse: string, titel: string];

const sammlung = (link: string, titel: string, themen: string[]): Seite[] => [
  [link, titel],
  ...themen.map((id): Seite => [`${link}/${id}`, findeThema(id)!.titel]),
];

const SEED = 'k7m2-x9qd';
const GRUPPEN: Record<string, Seite[]> = {
  'feste Seiten': [
    ['', 'Werkzeugwand'],
    ['studium', 'Mein Studiengang: IT-Sicherheit'],
    ['werkbank', 'Werkbank'],
    ['fortschritt', 'Fortschritt'],
    ['gibt-es-nicht', 'Diese Seite gibt es nicht'],
  ],
  Vorschau: sammlung('studium/vorschau', VORSCHAU.titel, VORSCHAU.themen),
  ...Object.fromEntries(WOCHEN.map((w) => [`Woche ${w.nr}`, sammlung(`studium/${w.nr}`, `Woche ${w.nr}: ${w.titel}`, w.themen)])),
  ...Object.fromEntries(
    KATEGORIEN.flatMap((k) => [
      [`Theorie ${k.id}`, sammlung(`theorie/${k.id}`, `Formeln und Erklärungen: ${k.titel}`, KATEGORIE_THEMEN[k.id])],
      [
        `Aufgaben ${k.id}`,
        AUFGABEN.filter((a) => a.kategorie === k.id).flatMap((a) =>
          STUFEN.map((s): Seite => [`aufgabe/${a.id}?stufe=${s}&seed=${SEED}&v=${a.version}`, a.titel]),
        ),
      ],
    ]),
  ),
};

/** Alles gelöst und jeder Hinweis offen, so steht am meisten auf der Seite. */
const ALLES_OFFEN = JSON.stringify({
  schema: 1,
  aktuell: {},
  varianten: Object.fromEntries(
    AUFGABEN.flatMap((a) =>
      STUFEN.map((s) => [
        `${a.id}|v${a.version}|${s}|${SEED}`,
        { hinweise: 4, fehlversuche: 0, aktiveSekunden: 0, hilfeAb: { sekunden: 0, fehlversuche: 0 }, geloest: { am: '', punkte: 1 } },
      ]),
    ),
  ),
});

/** Nennt alles, was rechts aus der Seite ragt und nicht in einem eigenen Schiebekasten steckt. */
function zuBreit(page: Page) {
  return page.evaluate(() => {
    const rand = document.documentElement.clientWidth;
    const imKasten = (e: Element | null): boolean =>
      e !== null && e !== document.body && (getComputedStyle(e).overflowX !== 'visible' || imKasten(e.parentElement));
    const ragtRaus = [...document.body.querySelectorAll('*')]
      .filter((e) => e.getBoundingClientRect().right > rand + 1 && !imKasten(e.parentElement))
      .map((e) => `${e.tagName.toLowerCase()}.${e.getAttribute('class') ?? ''}`);
    const breite = document.documentElement.scrollWidth;
    return breite > rand ? [`Seite ist ${breite} statt ${rand} breit`, ...ragtRaus.slice(0, 5)] : ragtRaus.slice(0, 5);
  });
}

for (const [name, seiten] of Object.entries(GRUPPEN)) {
  test(`auf schmalen Schirmen passt alles: ${name}`, async ({ page }) => {
    expect(seiten.length).toBeGreaterThan(0);
    await page.addInitScript((stand) => localStorage.setItem('krypto-werkstatt', stand), ALLES_OFFEN);
    for (const [adresse, titel] of seiten) {
      await page.goto(`./#/${adresse}`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(titel);
      // Nachgeladenes abwarten, sonst wird nur der Platzhalter gemessen.
      await expect(page.getByText(/^(Text|Editor) wird geladen …$/)).toHaveCount(0);
      if (adresse.startsWith('aufgabe/')) await expect(page.getByRole('heading', { name: 'So funktioniert es' })).toBeVisible();
      await page.evaluate(async () => {
        document.querySelectorAll('details').forEach((d) => (d.open = true));
        await document.fonts.ready;
      });
      for (const width of BREITEN) {
        await page.setViewportSize({ width, height: 844 });
        // Mit poll, weil WebKit die Seite nach dem Verkleinern erst einen Moment später neu anordnet.
        await expect.soft.poll(() => zuBreit(page), { message: `${adresse} bei ${width} px`, timeout: 3000 }).toEqual([]);
      }
    }
  });
}
