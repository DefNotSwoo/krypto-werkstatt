import { bild, klappe, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

/** Alle Punkte von x² + y² = 1 + 8x²y² modulo 19. Die Tests zählen sie nach. */
export const PUNKTE: [number, number][] = [
  [0, 1], [0, 18], [1, 0], [2, 9], [2, 10], [3, 5], [3, 14], [4, 8], [4, 11], [5, 3], [5, 16], [8, 4], [8, 15], [9, 2],
  [9, 17], [10, 2], [10, 17], [11, 4], [11, 15], [14, 3], [14, 16], [15, 8], [15, 11], [16, 5], [16, 14], [17, 9], [17, 10], [18, 0],
];
/** [1] ⋆ G bis [7] ⋆ G mit G = (2, 9). */
export const VIELFACHE: [number, number][] = [[2, 9], [4, 8], [3, 14], [16, 14], [15, 8], [17, 9], [0, 1]];

const platz = ([x, y]: [number, number]): [number, number] => [44 + 16 * x, 312 - 16 * y];
const paar = ([x, y]: [number, number]) => `(${x}, ${y})`;

const thema: Thema = {
  worum: [
    text(
      'Elliptische Kurven sind eine Gruppe, in der niemand einen schnellen Weg zum diskreten Logarithmus kennt. Deshalb reichen hier Zahlen mit 256 Bit statt mit 3072. Dein Handy benutzt sie bei fast jeder Verbindung.',
    ),
    text(
      'Man kann sie sich als verbogene Uhr vorstellen. Die Kreisgleichung bekommt einen Zusatz, und plötzlich greifen die alten Angriffe nicht mehr. Mit Ellipsen haben sie übrigens nur den Namen gemeinsam.',
    ),
  ],
  begriffe: [
    { wort: 'Edwards-Kurve', englisch: 'Edwards curve', text: 'Die Form, mit der diese Seite rechnet: $x^2 + y^2 = 1 + d · x^2 · y^2$.' },
    { wort: 'Basispunkt', englisch: 'base point', text: 'Öffentlich festgelegter Punkt $G$, von dem alle ausgehen. Er spielt die Rolle des Generators.' },
    { wort: 'Skalarmultiplikation', englisch: 'scalar multiplication', text: '$[k] ⋆ G$: den Punkt $G$ insgesamt $k$-mal zu sich selbst addieren.' },
    { wort: 'Nichtquadrat', englisch: 'non-square', text: 'Eine Zahl, zu der es modulo $p$ keine Quadratwurzel gibt. Modulo 19 ist 8 so eine Zahl.' },
  ],
  formeln: [
    {
      name: 'Kurvengleichung',
      formel: 'x^2 + y^2 ≡ 1 + d · x^2 · y^2 mod p',
      zeichen: [
        ['x', 'erste Koordinate, von 0 bis $p - 1$'],
        ['y', 'zweite Koordinate, von 0 bis $p - 1$'],
        ['d', 'feste Zahl, die die Kurve bestimmt'],
        ['p', 'Primzahl'],
      ],
      gilt: '$d$ ist ein Nichtquadrat modulo $p$. Mit $d = 0$ wäre es wieder der Kreis.',
    },
    {
      name: 'Punkte addieren',
      formel: [
        'x_3 = frac{x_1 · y_2 + y_1 · x_2}{1 + d · x_1 · x_2 · y_1 · y_2}',
        'y_3 = frac{y_1 · y_2 - x_1 · x_2}{1 - d · x_1 · x_2 · y_1 · y_2}',
      ],
      zeichen: [
        ['x', 'erste Koordinaten der drei Punkte'],
        ['y', 'zweite Koordinaten der drei Punkte'],
        ['d', 'Zahl aus der Kurvengleichung'],
      ],
      gilt: 'Die Zähler kennst du von der Uhr. Der Bruch bedeutet: mit dem Inversen modulo $p$ malnehmen. Weil $d$ ein Nichtquadrat ist, wird kein Nenner je 0.',
    },
    {
      name: 'Diffie-Hellman auf der Kurve',
      formel: ['A = [a] ⋆ G', 'B = [b] ⋆ G', 'K = [a] ⋆ B = [b] ⋆ A = [a · b] ⋆ G'],
      zeichen: [
        ['a', 'geheime Zahl von Alice'],
        ['b', 'geheime Zahl von Bob'],
        ['G', 'Basispunkt'],
        ['A', 'Punkt, den Alice verschickt'],
        ['B', 'Punkt, den Bob verschickt'],
        ['K', 'gemeinsamer geheimer Punkt'],
      ],
      gilt: 'Es ist genau das Verfahren aus Woche 6, nur mit einer anderen Gruppe.',
    },
  ],
  beispiel: {
    titel: 'Eine Kurve mit 28 Punkten',
    bloecke: [
      text('Mit $p = 19$ und $d = 8$. Hervorgehoben sind die sieben Punkte, die der Basispunkt $G = (2, 9)$ erzeugt:'),
      bild({
        beschreibung:
          'Punktbild der Kurve modulo 19 mit 28 verstreuten Punkten, symmetrisch zueinander. Sieben davon sind hervorgehoben: (2,9), (4,8), (3,14), (16,14), (15,8), (17,9) und (0,1).',
        breite: 360,
        hoehe: 345,
        kaesten: [],
        punkte: PUNKTE.map((q) => ({ ort: platz(q), betont: VIELFACHE.some((v) => v[0] === q[0] && v[1] === q[1]) })),
        linien: [
          [platz([0, 0]), platz([18, 0])],
          [platz([0, 0]), platz([0, 18])],
        ],
        texte: [0, 6, 12, 18].flatMap((z) => [
          { ort: [platz([z, 0])[0], 333] as [number, number], text: String(z) },
          { ort: [18, platz([0, z])[1]] as [number, number], text: String(z) },
        ]),
        pfeile: [],
      }),
      text('Liegt $G$ darauf? Links und rechts kommt dasselbe heraus:'),
      mathe('(2^2 + 9^2) mod 19 = 9'),
      mathe('(1 + 8 · 2^2 · 9^2) mod 19 = 9'),
      text('Addiert man $G$ immer wieder zu sich selbst, springt man scheinbar wild umher und landet nach 7 Schritten beim neutralen Punkt $(0, 1)$:'),
      tabelle(['k', ...VIELFACHE.map((_, i) => String(i + 1))], [['[k] ⋆ G', ...VIELFACHE.map(paar)]]),
      text('Kleiner Austausch: Alice wählt 2 und schickt $(4, 8)$. Bob wählt 3 und schickt $(3, 14)$. Beide erhalten $[6] ⋆ G$, also $(17, 9)$.'),
    ],
  },
  mehr: [
    {
      titel: 'Einmal von Hand addieren',
      bloecke: [
        text('$[2] ⋆ G$ für $G = (2, 9)$. Zuerst der Teil, der in beiden Nennern vorkommt:'),
        mathe('(8 · 2 · 2 · 9 · 9) mod 19 = 2592 mod 19 = 8'),
        text('Die Nenner sind also $1 + 8 = 9$ und $1 - 8 = -7$, das ist 12. Ihre Inversen:'),
        mathe('9 · 17 ≡ 1 mod 19'),
        mathe('12 · 8 ≡ 1 mod 19'),
        text('Damit:'),
        mathe('x_3 = ((2 · 9 + 9 · 2) · 17) mod 19 = 612 mod 19 = 4'),
        mathe('y_3 = ((9 · 9 - 2 · 2) · 8) mod 19 = 616 mod 19 = 8'),
      ],
    },
    {
      titel: 'Warum 256 Bit genügen',
      bloecke: [
        text('Der beste bekannte Angriff auf gut gewählte Kurven funktioniert in jeder Gruppe und braucht etwa die Wurzel aus der Anzahl der Punkte:'),
        mathe('sqrt{2^256} = 2^128'),
        tabelle(
          ['Sicherheit wie', 'Zahlen modulo p', 'elliptische Kurve'],
          [
            ['AES mit 128 Bit', '3072 Bit', '256 Bit'],
            ['AES mit 192 Bit', '7680 Bit', '384 Bit'],
            ['AES mit 256 Bit', '15360 Bit', '512 Bit'],
          ],
        ),
        text('Von einem Punkt schickt man meist nur eine Koordinate und ein einzelnes Bit. Die andere lässt sich aus der Kurvengleichung berechnen.'),
        klappe('Verrät einen Angriff: warum die Größe trotzdem zählt', [
          text('Auf der Beispielkurve probiert man die 7 Vielfachen einfach durch. Mit Baby- und Riesenschritten schafft man 40 Bit bequem und 60 Bit mit etwas Geduld. Und hat die Anzahl der Punkte nur kleine Primfaktoren, zerfällt das Problem wie bei Zahlen modulo p.'),
        ]),
      ],
    },
    {
      titel: 'Verschiedene Formen',
      bloecke: [
        liste(
          '**Weierstraß:** $y^2 = x^3 + a · x + b$. Die allgemeine Form, sie steht in den meisten Büchern. Beim Addieren gibt es Sonderfälle.',
          '**Montgomery:** besonders schnell für Diffie-Hellman, zum Beispiel bei Curve25519.',
          '**Edwards:** eine einzige Additionsformel ohne Sonderfälle. Das macht Programme einfacher und sicherer.',
        ),
      ],
    },
  ],
  fehler: [
    'Die Vorzeichen in den Nennern vertauschen. Bei $x_3$ steht ein Plus, bei $y_3$ ein Minus. Kontrolle: Das Ergebnis muss die Kurvengleichung erfüllen.',
    '$[k] ⋆ G$ ist nicht $(k · x, k · y)$. Man addiert Punkte nach der Formel, nicht Koordinaten.',
    'Die Zahl der Punkte ist nicht $p$. Sie liegt in der Nähe, hier sind es 28 bei $p = 19$.',
    'Auch elliptische Kurven schützen nicht vor einem großen Quantencomputer.',
  ],
  fragen: [
    {
      frage: 'Was ist $[9] ⋆ G$ auf der Beispielkurve?',
      antwort: 'Nach 7 Schritten beginnt es von vorn, und $9 mod 7 = 2$. Also $[2] ⋆ G = (4, 8)$.',
    },
    {
      frage: 'Liegt der Punkt $(3, 5)$ auf der Beispielkurve?',
      antwort: 'Ja. $(9 + 25) mod 19 = 15$ und $(1 + 8 · 9 · 25) mod 19 = 1801 mod 19 = 15$.',
    },
    {
      frage: 'Wie viele Additionen braucht man ungefähr für $[k] ⋆ G$, wenn $k$ 256 Bit hat?',
      antwort: 'Höchstens etwa $2 · 256 = 512$, durch Verdoppeln und Addieren. Das ist dieselbe Idee wie beim schnellen Potenzieren.',
    },
  ],
};

export default thema;
