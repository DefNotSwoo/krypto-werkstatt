import { caesar, caesarJeZeile, mod } from '../../../crypto/caesar';
import { buchstabenZaehlen, deutschWert } from '../../../crypto/statistik';
import { inGruppen, neueFlag, nurBuchstaben, ohneUmlaute, saetze, wortpaar } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Block, Stufe } from '../../typen';

interface Werte {
  stufe: Stufe;
  /** Verschiebung der ersten Zeile. */
  start: number;
  /** Um so viel wächst die Verschiebung je Zeile. Nur bei "schwer" ungleich 0. */
  schritt: number;
  klar: string[];
  geheim: string[];
  flag: string;
  fundort: string;
}

const BUCHSTABEN_JE_ZEILE = 40;
const buchstabe = (nummer: number) => String.fromCharCode(65 + mod(nummer, 26));
const nummer = (zeichen: string) => zeichen.toUpperCase().charCodeAt(0) - 65;

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const start = zufall.ganzzahl(1, 25);
  const fundort = zufall.wahl(['in einer Schublade', 'hinter der Uhr', 'unter dem Schraubstock', 'in einem Buch']);

  if (stufe === 'leicht') {
    const flag = neueFlag(zufall);
    const klar = [ohneUmlaute(`${saetze(zufall, 2)} Die Flag lautet ${flag}. ${saetze(zufall, 2)}`)];
    return { stufe, start, schritt: 0, klar, geheim: caesarJeZeile(klar, start, 0), flag, fundort };
  }

  const codewort = wortpaar(zufall).join('');
  const anzahl = stufe === 'mittel' ? 4 : 6;
  const alles = nurBuchstaben(`${saetze(zufall, anzahl)} Das Codewort lautet ${codewort}`);
  const zeilen = alles.match(new RegExp(`.{1,${BUCHSTABEN_JE_ZEILE}}`, 'g')) ?? [];
  const schritt = stufe === 'schwer' ? zufall.ganzzahl(1, 25) : 0;
  return {
    stufe,
    start,
    schritt,
    klar: zeilen.map((z) => inGruppen(z)),
    geheim: caesarJeZeile(zeilen, start, schritt).map((z) => inGruppen(z)),
    flag: `KW{${codewort}}`,
    fundort,
  };
}

/** Die besten Verschiebungen, wenn alle Zeilen gleich behandelt werden. */
function besteVerschiebungen(geheim: string): string[][] {
  return Array.from({ length: 26 }, (_, k) => ({ k, klar: caesar(geheim, -k) }))
    .map((v) => ({ ...v, wert: deutschWert(v.klar) }))
    .sort((a, b) => b.wert - a.wert)
    .slice(0, 3)
    .map((v) => [String(v.k), v.wert.toFixed(0), v.klar.slice(0, 29)]);
}

function haeufigste(textstueck: string): string[] {
  return buchstabenZaehlen(textstueck)
    .map((n, i) => ({ n, i }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 3)
    .map(({ n, i }) => `\`${buchstabe(i)}\` (${n}-mal)`);
}

/** Rechnet die ersten Buchstaben einer Zeile vor. */
function rechenbeispiel(geheim: string, k: number): Block {
  const zeichen = geheim.replace(/[^A-Za-z]/g, '').slice(0, 5).toUpperCase();
  return tabelle(
    ['Geheim', 'Nummer c', `(c − ${k}) mod 26`, 'Klar'],
    [...zeichen].map((z) => {
      const p = mod(nummer(z) - k, 26);
      return [z, String(nummer(z)), String(p), buchstabe(p)];
    }),
  );
}

const CODE_FEST = `
// material['geheimtext.txt'] ist der Inhalt der Datei.
const geheim = material['geheimtext.txt'];
const verschiebe = (text, k) => text.replace(/[A-Za-z]/g, (z) => {
  const basis = z <= 'Z' ? 65 : 97;
  return String.fromCharCode((z.charCodeAt(0) - basis - k + 26) % 26 + basis);
});

for (let k = 1; k < 26; k++) {
  const klar = verschiebe(geheim, k);
  const treffer = klar.match(/KW\\{\\w+\\}/);
  if (treffer) return treffer[0];
}
`;

const codeStatistik = (mitSchritt: boolean) => `
// material['geheimtext.txt'] ist der Inhalt der Datei.
const zeilen = material['geheimtext.txt'].replace(/ /g, '').split('\\n');
const verschiebe = (text, k) => text.replace(/[A-Z]/g, (z) =>
  String.fromCharCode((z.charCodeAt(0) - 65 + 26 - (k % 26)) % 26 + 65));

// Buchstaben von häufig nach selten. Ein kleiner Platz bedeutet: häufig.
const rang = 'ENISRATDHULCGMOBWFKZPVJYXQ';
const wert = (text) => [...text].reduce((summe, z) => summe + rang.indexOf(z), 0);

let bester = { wert: Infinity, klar: '' };
for (let start = 0; start < 26; start++) {
  for (let schritt = 0; schritt < ${mitSchritt ? 26 : 1}; schritt++) {
    const klar = zeilen.map((zeile, i) => verschiebe(zeile, start + i * schritt)).join('');
    if (wert(klar) < bester.wert) bester = { wert: wert(klar), klar };
  }
}
return 'KW{' + bester.klar.split('CODEWORTLAUTET')[1] + '}';
`;

const aufgabe: Aufgabe<Werte> = {
  id: 'caesar',
  version: 1,
  titel: 'Der Zettel des Lehrlings',
  kurz: 'Caesar: ein Alphabet, um ein paar Stellen verrutscht.',
  kategorie: 'klassisch',
  reihenfolge: 1,
  vorwissen: ['Alphabet als Zahlen von 0 bis 25', 'Rechnen mit Rest (mod)'],
  punkte: { leicht: 50, mittel: 80, schwer: 120 },
  symbol:
    'M24 4a20 20 0 1 0 0 40a20 20 0 1 0 0-40zM24 8a16 16 0 1 1 0 32a16 16 0 1 1 0-32zM24 12a12 12 0 1 0 0 24a12 12 0 1 0 0-24zM24 20a4 4 0 1 1 0 8a4 4 0 1 1 0-8z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => [
    text(
      `Der neue Lehrling hat ${w.fundort} einen Zettel vergessen. Lesen kann ihn niemand, aber an seiner Werkbank liegt eine Drehscheibe mit zwei Alphabeten.`,
    ),
    ...(w.stufe === 'schwer'
      ? [text('Eine Notiz auf der Scheibe lautet: „Nach jeder Zeile gleich weit weiterdrehen!“')]
      : []),
  ],

  ziel: (w) => [
    text(
      w.stufe === 'leicht'
        ? 'Entschlüssle den Zettel. Die Flag steht darin schon im Format `KW{...}`. Ziffern und Satzzeichen wurden nicht verschoben.'
        : 'Entschlüssle den Zettel. Der letzte Satz nennt ein Codewort. Die Flag lautet `KW{CODEWORT}`, in Großbuchstaben und ohne Leerzeichen.',
    ),
  ],

  material: (w) => [
    {
      datei: 'geheimtext.txt',
      beschreibung:
        w.stufe === 'leicht'
          ? 'Der Zettel im Original'
          : 'Der Zettel, in Fünfergruppen geschrieben. Umlaute stehen als AE, OE und UE.',
      inhalt: w.geheim.join('\n'),
    },
  ],

  hinweise: (w) => {
    const denkanstoss = [
      text('Auf der Scheibe lässt sich das innere Alphabet nur verdrehen, nicht umsortieren. Wie viele verschiedene Stellungen gibt es dann überhaupt?'),
    ];
    if (w.stufe === 'leicht') {
      const kw = caesar('KW', w.start);
      return [
        denkanstoss,
        [text('Es gibt nur 25 sinnvolle Verschiebungen. Du kannst alle ausprobieren. Schneller geht es, wenn du ein Stück Klartext schon kennst: Jede Flag beginnt mit `KW{`.')],
        [text(`Im Geheimtext steht \`${kw}{\`. Dort muss im Klartext \`KW{\` stehen. Zähle, wie viele Schritte es im Alphabet von \`K\` bis \`${kw[0]}\` sind.`)],
        [
          text(`Von \`K\` bis \`${kw[0]}\` sind es **${w.start}** Schritte. Schiebe jeden Buchstaben um ${w.start} zurück:`),
          formel(w.klar[0]),
          js(CODE_FEST),
          text(`Die Flag ist \`${w.flag}\`.`),
        ],
      ];
    }
    if (w.stufe === 'mittel') {
      return [
        denkanstoss,
        [text('Probiere alle 25 Verschiebungen und lass den Computer bewerten, welcher Text am ehesten deutsch ist. Im Deutschen ist etwa jeder sechste Buchstabe ein `E`.')],
        [text(`Am häufigsten kommen im Geheimtext ${haeufigste(w.geheim.join('')).join(', ')} vor. Einer davon steht wahrscheinlich für \`E\`. Rechne jeweils den Abstand zu \`E\` aus und teste ihn.`)],
        [
          text(`Die Verschiebung ist **${w.start}**. Der Klartext lautet:`),
          formel(w.klar.join('\n')),
          js(codeStatistik(false)),
          text(`Die Flag ist \`${w.flag}\`.`),
        ],
      ];
    }
    return [
      denkanstoss,
      [text('Zwei Zahlen sind unbekannt: die Verschiebung der ersten Zeile und der Schritt von Zeile zu Zeile. Das sind höchstens 26 · 26 = 676 Kombinationen. Bewerte immer den ganzen Text, denn eine einzelne Zeile ist kurz.')],
      [text(`Die erste Zeile ist um **${w.start}** verschoben und beginnt entschlüsselt mit \`${w.klar[0].slice(0, 23)}\`. Finde jetzt den Schritt, mit dem auch die zweite Zeile lesbar wird.`)],
      [
        text(`Start **${w.start}**, Schritt **${w.schritt}**. Zeile i (ab 0 gezählt) wird um (${w.start} + i · ${w.schritt}) mod 26 zurückgeschoben:`),
        formel(w.klar.join('\n')),
        js(codeStatistik(true)),
        text(`Die Flag ist \`${w.flag}\`.`),
      ],
    ];
  },

  erklaerung: (w) => ({
    schwachstelle: [
      text(
        w.stufe === 'schwer'
          ? `Der Schlüssel besteht nur aus zwei kleinen Zahlen, hier Start ${w.start} und Schritt ${w.schritt}. Es gibt 26 · 26 = 676 Möglichkeiten. Das Weiterdrehen macht es umständlicher, aber nicht sicher.`
          : `Der Schlüssel ist eine einzige Zahl, hier ${w.start}. Es gibt nur 25 sinnvolle Möglichkeiten, und ein Computer probiert sie sofort durch.`,
      ),
      text('Dazu kommt: Gleiche Buchstaben bleiben innerhalb einer Verschiebung gleich. Die typische Häufigkeit der Buchstaben verrutscht nur, sie verschwindet nicht.'),
    ],
    mathematik: [
      text('Jeder Buchstabe wird eine Zahl: A = 0, B = 1, …, Z = 25. Verschlüsseln ist Addieren, Entschlüsseln ist Subtrahieren, jeweils mit Rest 26:'),
      formel(
        w.stufe === 'schwer'
          ? `k_i = (${w.start} + i · ${w.schritt}) mod 26\nc = (p + k_i) mod 26\np = (c − k_i) mod 26`
          : `c = (p + ${w.start}) mod 26\np = (c − ${w.start}) mod 26`,
      ),
      text(`So beginnt ${w.stufe === 'schwer' ? 'die erste Zeile' : 'dieser Zettel'}:`),
      rechenbeispiel(w.geheim[0], w.start),
    ],
    angriff: [
      ...(w.stufe === 'leicht'
        ? [
            text(`**Bekannter Klartext:** Jede Flag beginnt mit \`KW{\`. Im Geheimtext steht dort \`${caesar('KW', w.start)}{\`. Aus einem einzigen bekannten Buchstaben folgt der ganze Schlüssel:`),
            formel(`k = (${nummer(caesar('K', w.start))} − ${nummer('K')}) mod 26 = ${w.start}`),
          ]
        : []),
      text('**Durchprobieren und bewerten:** Für jede Verschiebung wird berechnet, wie wahrscheinlich der Text auf Deutsch wäre. Der Wert ist eine Summe von Logarithmen, näher an 0 ist besser.'),
      ...(w.stufe === 'schwer'
        ? [
            text('Die Tabelle zeigt die besten Ergebnisse für die erste Zeile allein. Bei so kurzem Text kann die Statistik auch danebenliegen, deshalb bewertet der Angriff alle Zeilen gemeinsam.'),
          ]
        : []),
      tabelle(['Verschiebung', 'Bewertung', 'Anfang des Textes'], besteVerschiebungen(w.geheim[0])),
      text(`Ergebnis: \`${w.flag}\``),
    ],
    absicherung: [
      liste(
        'Ein Schlüsselraum muss so groß sein, dass Durchprobieren aussichtslos ist. Heute sind mindestens 128 Bit üblich, also 2^128 Schlüssel. Hier waren es weniger als 2^10.',
        'Ein großer Schlüsselraum allein reicht nicht. Der Geheimtext darf auch keine Statistik des Klartextes zeigen.',
        'In der Praxis nimmst du ein geprüftes Verfahren wie AES-GCM oder ChaCha20-Poly1305 aus einer bekannten Bibliothek.',
      ),
    ],
  }),
};

export default aufgabe;
