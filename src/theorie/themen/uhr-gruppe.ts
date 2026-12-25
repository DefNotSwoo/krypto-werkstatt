import { bild, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

/** Zifferblatt: Stunde 0 steht oben, es geht im Uhrzeigersinn. */
const MITTE = [180, 125] as const;
const stelle = (stunde: number, radius: number): [number, number] => {
  const winkel = (stunde * Math.PI) / 6;
  return [Math.round(MITTE[0] + radius * Math.sin(winkel)), Math.round(MITTE[1] - radius * Math.cos(winkel))];
};
const STUNDEN = Array.from({ length: 12 }, (_, i) => i);

const thema: Thema = {
  worum: [
    text(
      'Uhrzeiten kann man addieren: 2 Uhr plus 3 Stunden ist 5 Uhr. Dasselbe lässt sich mit den **Koordinaten** der Zeigerspitze ausrechnen, ohne je einen Winkel zu kennen. Heraus kommt eine Gruppe aus Punkten.',
    ),
    text(
      'Für die Praxis taugt sie noch nicht. Sie ist aber die perfekte Vorstufe zu elliptischen Kurven: gleiche Idee, gleiche Formel, nur ohne den entscheidenden Zusatz.',
    ),
  ],
  begriffe: [
    { wort: 'Einheitskreis', englisch: 'unit circle', text: 'Alle Punkte mit Abstand 1 zum Mittelpunkt, also $x^2 + y^2 = 1$.' },
    { wort: 'Endlicher Körper', englisch: 'finite field', text: '$𝔽_p$, die Zahlen von 0 bis $p - 1$ mit Rechnen modulo einer Primzahl $p$. Man kann darin auch teilen, außer durch 0.' },
    { wort: 'Kreisgruppe', englisch: 'circle group', text: 'Die Punkte des Kreises zusammen mit der Addition von Uhrzeiten.' },
  ],
  formeln: [
    {
      name: 'Punkte auf der Uhr',
      formel: ['x = sin(α)', 'y = cos(α)', 'x^2 + y^2 = 1'],
      zeichen: [
        ['x', 'Koordinate nach rechts'],
        ['y', 'Koordinate nach oben'],
        ['α', 'Winkel, gemessen von 12 Uhr aus im Uhrzeigersinn'],
      ],
      gilt: 'In der Schule misst man meist von rechts und gegen den Uhrzeigersinn, dann sind sin und cos vertauscht. Für die Formel unten braucht man diese Fassung.',
    },
    {
      name: 'Zeiten addieren',
      formel: ['(x_1, y_1) ⋆ (x_2, y_2) = (x_3, y_3)', 'x_3 = x_1 · y_2 + y_1 · x_2', 'y_3 = y_1 · y_2 - x_1 · x_2'],
      zeichen: [
        ['x', 'erste Koordinaten'],
        ['y', 'zweite Koordinaten'],
      ],
      gilt: 'Das sind die Additionstheoreme für $sin(α + β)$ und $cos(α + β)$. Winkel kommen darin nicht mehr vor.',
    },
    {
      name: 'Neutral und Invers',
      formel: ['(x, y) ⋆ (0, 1) = (x, y)', '(x, y) ⋆ (-x, y) = (0, 1)'],
      zeichen: [
        ['x', 'erste Koordinate'],
        ['y', 'zweite Koordinate'],
      ],
      gilt: '$(0, 1)$ ist 12 Uhr. Das Inverse ist die an der senkrechten Achse gespiegelte Uhrzeit: Aus 2 Uhr wird 10 Uhr.',
    },
  ],
  beispiel: {
    titel: 'Von der Uhr zu Zahlen modulo 11',
    bloecke: [
      bild({
        beschreibung: 'Zifferblatt mit zwölf Punkten. Hervorgehoben sind 2 Uhr, 3 Uhr und 5 Uhr, denn 2 plus 3 ergibt 5.',
        breite: 360,
        hoehe: 250,
        kaesten: [],
        punkte: STUNDEN.map((s) => ({ ort: stelle(s, 85), betont: [2, 3, 5].includes(s) })),
        texte: STUNDEN.map((s) => ({ ort: stelle(s, 108), text: String(s || 12) })),
        linien: [2, 3, 5].map((s) => [[...MITTE], stelle(s, 85)]),
        pfeile: [],
      }),
      text('3 Uhr ist der Punkt $(1, 0)$. Zweimal 3 Stunden sind 6, und das ist unten bei $(0, -1)$:'),
      mathe('x_3 = 1 · 0 + 0 · 1 = 0'),
      mathe('y_3 = 0 · 0 - 1 · 1 = -1'),
      text('Dieselben Formeln funktionieren auch modulo einer Primzahl. Kommazahlen gibt es dann keine mehr. Modulo 11 liegt zum Beispiel $(3, 5)$ auf dem „Kreis“:'),
      mathe('(3^2 + 5^2) mod 11 = 34 mod 11 = 1'),
      text('Zu sich selbst addiert:'),
      mathe('x_3 = (3 · 5 + 5 · 3) mod 11 = 8'),
      mathe('y_3 = (5 · 5 - 3 · 3) mod 11 = 5'),
      text('Auch $(8, 5)$ liegt wieder darauf, denn $(8^2 + 5^2) mod 11 = 89 mod 11 = 1$.'),
    ],
  },
  mehr: [
    {
      titel: 'Wie ein Kreis aussieht, wenn man modulo rechnet',
      bloecke: [
        text('Gar nicht rund. Es sind einzelne, scheinbar verstreute Punkte. Ihre Anzahl ist immer $p - 1$ oder $p + 1$:'),
        tabelle(
          ['p', 'Punkte'],
          [
            ['7', '8'],
            ['11', '12'],
            ['13', '12'],
            ['17', '16'],
          ],
        ),
      ],
    },
    {
      titel: 'Warum die Uhr nicht reicht',
      bloecke: [
        text('Diffie-Hellman klappt hier wie in jeder Gruppe: Aus $[k] ⋆ G$ auf $k$ zu schließen, ist der diskrete Logarithmus.'),
        liste(
          'Leider lässt sich dieser Kreis auf gewöhnliche Zahlen modulo $p$ oder eine nahe Verwandte davon zurückführen.',
          'Damit greifen dieselben schnellen Angriffe wie dort.',
          'Man braucht also genauso lange Zahlen und muss jetzt auch noch zwei Koordinaten schicken. Gewonnen ist nichts.',
        ),
        text('Eine kleine Änderung an der Kreisgleichung beseitigt genau dieses Problem, siehe das nächste Thema.'),
      ],
    },
  ],
  fehler: [
    'sin und cos vertauschen. Mit $x = cos$ und $y = sin$ passt die Additionsformel nicht mehr zur Uhr.',
    'Das neutrale Element ist $(0, 1)$ und nicht $(0, 0)$. Der Nullpunkt liegt gar nicht auf dem Kreis.',
    'Koordinaten einfach einzeln addieren. $(1, 0) + (1, 0) = (2, 0)$ liegt nicht auf dem Kreis.',
  ],
  fragen: [
    {
      frage: 'Welcher Punkt ist 9 Uhr, und was ergibt 9 Uhr plus 9 Stunden?',
      antwort: '9 Uhr ist $(-1, 0)$. Die Formel liefert $x_3 = 0$ und $y_3 = 0 · 0 - (-1) · (-1) = -1$, also $(0, -1)$. Das ist 6 Uhr, wie erwartet.',
    },
    {
      frage: 'Wie lautet das Inverse von $(3, 5)$ modulo 11?',
      antwort: '$(-3, 5)$, und −3 ist modulo 11 dasselbe wie 8. Also $(8, 5)$.',
    },
    {
      frage: 'Welche Ordnung hat 3 Uhr in der Gruppe der zwölf vollen Stunden?',
      antwort: '4. Nach viermal 3 Stunden steht der Zeiger wieder auf der 12.',
    },
  ],
};

export default thema;
