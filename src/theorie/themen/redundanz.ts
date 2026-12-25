import { bild, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

/** x von 0 bis 2 ist λ·t, die Höhe ist R. */
const verlauf = (r: (x: number) => number) =>
  Array.from({ length: 41 }, (_, i): [number, number] => [Math.round(45 + 7 * i), Math.round(180 - 155 * r(i / 20))]);
const simplex = (x: number) => Math.exp(-x);
const tmr = (x: number) => 3 * Math.exp(-2 * x) - 2 * Math.exp(-3 * x);

const thema: Thema = {
  worum: [
    text(
      'Redundanz heißt: mehr einbauen, als man eigentlich braucht, damit der Ausfall eines Teils nicht auffällt. Drei Uhren am Handgelenk sind lästig, aber wenn eine falsch geht, weiß man, welche.',
    ),
    text(
      'Genau das ist die Idee von TMR: drei gleiche Module und eine Abstimmung. Überraschend ist, dass so ein System auf lange Sicht **schlechter** ist als ein einzelnes Modul.',
    ),
  ],
  begriffe: [
    { wort: 'Redundanz', englisch: 'redundancy', text: 'Funktionsbereite Mittel über das Nötige hinaus.' },
    { wort: 'TMR', englisch: 'triple modular redundancy', text: 'Drei Module bekommen dieselbe Eingabe, die Mehrheit entscheidet.' },
    { wort: 'Voter', text: 'Baustein, der die drei Ausgaben vergleicht und die Mehrheit weitergibt.' },
    { wort: 'Simplexsystem', text: 'Ein einzelnes Modul ohne Reserve. Es dient als Vergleich.' },
    { wort: 'Missionszeit', englisch: 'mission time', text: 'So lange muss das System ohne Reparatur durchhalten.' },
  ],
  formeln: [
    {
      name: 'TMR',
      formel: ['R_{TMR} = R_v · (R^3 + 3 · R^2 · (1 - R))', 'R_{TMR} = R_v · (3 · R^2 - 2 · R^3)'],
      zeichen: [
        ['R', 'Überlebenswahrscheinlichkeit eines Moduls'],
        ['TMR', 'Kennzeichen für das ganze System'],
        ['v', 'Kennzeichen für den Voter'],
      ],
      gilt: 'Alle drei Module sind gleich und fallen unabhängig aus. Der erste Summand steht für „alle drei heil“, der zweite für „genau eins kaputt“, dafür gibt es drei Möglichkeiten.',
    },
    {
      name: 'Mittlere Lebensdauer',
      formel: ['"MTTF"_{TMR} = frac{5}{6 · λ}', '"MTTF"_{Simplex} = frac{1}{λ}'],
      zeichen: [
        ['TMR', 'mit perfektem Voter'],
        ['Simplex', 'ein einzelnes Modul'],
        ['λ', 'Ausfallrate eines Moduls'],
      ],
      gilt: 'TMR hat die **kleinere** mittlere Lebensdauer. Die Rechnung steht weiter unten.',
    },
  ],
  beispiel: {
    titel: 'Lohnt sich die Abstimmung?',
    bloecke: [
      bild({
        beschreibung: 'Drei gleiche Module M1, M2 und M3 geben ihre Ergebnisse an den Voter, der die Mehrheit ausgibt.',
        breite: 360,
        hoehe: 150,
        kaesten: [
          { ort: [110, 25], breite: 80, text: 'Modul M₁' },
          { ort: [110, 75], breite: 80, text: 'Modul M₂' },
          { ort: [110, 125], breite: 80, text: 'Modul M₃' },
          { ort: [250, 75], breite: 80, text: 'Voter', betont: true },
        ],
        pfeile: [
          [[20, 75], [70, 75]],
          [[40, 75], [40, 25], [70, 25]],
          [[40, 75], [40, 125], [70, 125]],
          [[150, 25], [250, 25], [250, 60]],
          [[150, 75], [210, 75]],
          [[150, 125], [250, 125], [250, 90]],
          [[290, 75], [345, 75]],
        ],
      }),
      text('Mit guten Modulen, $R = 0,9$, und perfektem Voter:'),
      mathe('3 · 0,9^2 - 2 · 0,9^3 = 0,972'),
      text('Aus 90 % werden 97,2 %. Mit schlechten Modulen, $R = 0,4$:'),
      mathe('3 · 0,4^2 - 2 · 0,4^3 = 0,352'),
      text('Hier macht TMR alles schlimmer. Wenn die Mehrheit eher kaputt als heil ist, überstimmt sie das eine gute Modul. Die Grenze liegt genau bei $R = 0,5$:'),
      mathe('3 · 0,5^2 - 2 · 0,5^3 = 0,5'),
      text('Über die Zeit sieht das so aus, waagerecht $λ · t$ von 0 bis 2:'),
      bild({
        beschreibung:
          'Zwei fallende Kurven. TMR liegt anfangs über dem einzelnen Modul, schneidet es bei lambda mal t gleich 0,69 und R gleich 0,5 und liegt danach darunter.',
        breite: 360,
        hoehe: 215,
        kaesten: [],
        kurven: [{ punkte: verlauf(tmr) }, { punkte: verlauf(simplex), gestrichelt: true }],
        linien: [
          [[142, 102], [142, 180]],
          [[45, 102], [142, 102]],
        ],
        texte: [
          { ort: [24, 25], text: '1' },
          { ort: [24, 102], text: '0,5' },
          { ort: [142, 198], text: '0,69' },
          { ort: [325, 198], text: '2' },
          { ort: [130, 40], text: 'TMR' },
          { ort: [272, 128], text: 'einzeln' },
        ],
        pfeile: [
          [[45, 180], [350, 180]],
          [[45, 180], [45, 8]],
        ],
      }),
    ],
  },
  mehr: [
    {
      titel: 'Woher kommen 0,69 und 5/6?',
      bloecke: [
        text('Ein Modul hat $R = 0,5$, wenn $e^{-λ · t} = 0,5$ gilt, also bei $λ · t = ln(2) ≈ 0,69$. Bis dahin lohnt sich TMR.'),
        text('Die MTTF ist die Fläche unter der Kurve. Die Fläche unter $e^{-a · t}$ ist $frac{1}{a}$, und damit:'),
        mathe('"MTTF" = frac{3}{2 · λ} - frac{2}{3 · λ} = frac{5}{6 · λ}'),
        text('Die mittlere Lebensdauer ist also ein schlechter Maßstab für TMR. Es ist für kurze, wichtige Einsätze gedacht: ein Flug, eine Operation. Danach wird gewartet, und alles beginnt wieder bei $R = 1$.'),
      ],
    },
    {
      titel: 'Grenzen',
      bloecke: [
        liste(
          'Der Voter selbst ist nicht verdoppelt. Er muss deutlich zuverlässiger sein als die Module, sonst ist nichts gewonnen.',
          'Gemeinsame Ursachen wie Stromausfall, Hitze oder ein Programmfehler treffen alle drei Module gleichzeitig. Dann stimmt die Annahme „unabhängig“ nicht mehr.',
          'Deshalb nimmt man manchmal drei **verschiedene** Module von verschiedenen Teams.',
        ),
        tabelle(
          ['R eines Moduls', 'R von TMR'],
          [
            ['0,99', '0,9997'],
            ['0,9', '0,972'],
            ['0,7', '0,784'],
            ['0,5', '0,5'],
            ['0,3', '0,216'],
          ],
        ),
      ],
    },
  ],
  fehler: [
    'Den Faktor 3 vergessen. Es gibt drei Möglichkeiten, **welches** Modul kaputt ist.',
    'Aus „MTTF ist kleiner“ schließen, dass TMR nutzlos ist. Entscheidend ist die Missionszeit.',
    'Den Voter weglassen, obwohl er in der Aufgabe eine Ausfallrate hat.',
    'TMR verträgt **einen** Ausfall, nicht zwei.',
  ],
  fragen: [
    {
      frage: 'Drei Module mit $R = 0,8$ und ein Voter mit $R_v = 0,99$. Wie gut ist das System?',
      antwort: '$0,99 · (3 · 0,8^2 - 2 · 0,8^3) = 0,88704$, also rund 89 %.',
    },
    {
      frage: 'Ein Einsatz dauert so lange, dass $λ · t = 1$ ist. TMR oder einzelnes Modul?',
      antwort: 'Einzelnes Modul, denn 1 liegt über 0,69. Zum Vergleich: $exp(-1) ≈ 0,368$ gegen $3 · exp(-2) - 2 · exp(-3) ≈ 0,306$.',
    },
    {
      frage: 'Wie viele Ausfälle verträgt eine Abstimmung unter fünf Modulen?',
      antwort: 'Zwei. Es müssen noch drei von fünf übereinstimmen.',
    },
  ],
};

export default thema;
