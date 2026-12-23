import { transponiere } from '../../../crypto/transposition';
import { alsFunkspruch, nurBuchstaben, saetze, wortpaar } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Block, Stufe } from '../../typen';

interface Werte {
  stufe: Stufe;
  /** Welche Spalte (ab 0) wird als erste, zweite, … ausgelesen? */
  reihenfolge: number[];
  klar: string;
  geheim: string;
  flag: string;
}

const BREITEN: Record<Stufe, number[]> = { leicht: [4, 5], mittel: [6, 7], schwer: [8, 9, 10] };

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const breite = zufall.wahl(BREITEN[stufe]);
  let codewort: string;
  let klar: string;
  do {
    codewort = wortpaar(zufall).join('');
    klar = nurBuchstaben(`${saetze(zufall, stufe === 'leicht' ? 3 : 5)} Das Codewort lautet ${codewort}`);
    if (stufe === 'leicht') klar = klar.padEnd(Math.ceil(klar.length / breite) * breite, 'X');
    // Ab "mittel" muss die letzte Zeile unvollständig sein, so steht es in der Geschichte.
  } while (stufe !== 'leicht' && klar.length % breite === 0);

  const spalten = Array.from({ length: breite }, (_, i) => i);
  let reihenfolge = zufall.mische(spalten);
  while (reihenfolge.every((s, i) => s === i)) reihenfolge = zufall.mische(spalten);

  return { stufe, reihenfolge, klar, geheim: transponiere(klar, reihenfolge), flag: `KW{${codewort}}` };
}

/** Reihenfolge so, wie Menschen sie lesen: Spalten ab 1. */
const lesbar = (w: Werte) => w.reihenfolge.map((s) => s + 1).join(', ');

/** Der Anfang der Tabelle, über jeder Spalte steht, wann sie gelesen wird. */
function raster(w: Werte): Block {
  const breite = w.reihenfolge.length;
  const zeilen = Array.from({ length: 4 }, (_, i) => [...w.klar.slice(i * breite, (i + 1) * breite)]);
  return tabelle(
    Array.from({ length: breite }, (_, s) => `${w.reihenfolge.indexOf(s) + 1}.`),
    [...zeilen, Array.from({ length: breite }, () => '…')],
  );
}

const ZURUECK = `
const geheim = material['geheimtext.txt'].replace(/\\s/g, '');
const zurueck = (reihenfolge) => {
  const klar = [];
  let gelesen = 0;
  for (const spalte of reihenfolge) {
    for (let i = spalte; i < geheim.length; i += reihenfolge.length) klar[i] = geheim[gelesen++];
  }
  return klar.join('');
};`;

const code = (w: Werte) =>
  w.stufe !== 'leicht'
    ? `
// material['geheimtext.txt'] ist der Inhalt der Datei.${ZURUECK}
// Gefundene Lesereihenfolge, Spalten ab 0 gezählt.
const klar = zurueck([${w.reihenfolge.join(', ')}]);
return 'KW{' + klar.split('CODEWORTLAUTET')[1] + '}';
`
    : `
// material['geheimtext.txt'] ist der Inhalt der Datei.${ZURUECK}
// Alle Reihenfolgen aller Breiten von 2 bis 5 probieren.
const suche = (rest, bisher) => {
  if (rest.length === 0) {
    const klar = zurueck(bisher);
    return klar.includes('DASCODEWORTLAUTET') ? klar : null;
  }
  for (const spalte of rest) {
    const treffer = suche(rest.filter((s) => s !== spalte), [...bisher, spalte]);
    if (treffer) return treffer;
  }
  return null;
};
for (let breite = 2; breite <= 5; breite++) {
  const klar = suche([...Array(breite).keys()], []);
  // Ein X am Ende ist nur Füllmaterial.
  if (klar) return 'KW{' + klar.split('CODEWORTLAUTET')[1].replace(/X+$/, '') + '}';
}
`;

const fakultaet = (n: number): number => (n < 2 ? 1 : n * fakultaet(n - 1));

const aufgabe: Aufgabe<Werte> = {
  id: 'transposition',
  version: 1,
  titel: 'Das umgeräumte Regal',
  kurz: 'Spaltentransposition: Alle Buchstaben sind da, nur nicht am richtigen Platz.',
  kategorie: 'klassisch',
  reihenfolge: 4,
  vorwissen: ['Zweidimensionale Tabellen', 'Permutationen', 'Teiler und Reste'],
  punkte: { leicht: 90, mittel: 150, schwer: 220 },
  symbol: 'M5 6H15V34H5zM19 14H29V42H19zM33 6H43V34H33zM5 38H15V42H5zM33 38H43V42H33zM19 6H29V10H19z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => [
    text('Im Lager liegt eine Nachricht, Buchstabe für Buchstabe in die Fächer eines Regals gelegt: zeilenweise von links nach rechts. Beim Aufräumen hat jemand Spalte für Spalte von oben nach unten geleert, aber nicht von links nach rechts.'),
    ...(w.stufe === 'leicht'
      ? [text('Das Regal war bis zum letzten Fach gefüllt. Übrige Fächer bekamen ein `X`.')]
      : [text('Die unterste Reihe war nicht ganz voll.')]),
  ],

  ziel: () => [
    text('Finde heraus, wie breit das Regal war und in welcher Reihenfolge die Spalten geleert wurden. Der Text endet mit `DAS CODEWORT LAUTET …`. Die Flag lautet `KW{CODEWORT}`, in Großbuchstaben, ohne Leerzeichen und ohne angehängte `X`.'),
  ],

  material: (w) => [
    {
      datei: 'geheimtext.txt',
      beschreibung: `${w.geheim.length} Buchstaben. Die Fünfergruppen haben nichts mit dem Regal zu tun.`,
      inhalt: alsFunkspruch(w.geheim),
    },
  ],

  hinweise: (w) => {
    const n = w.reihenfolge.length;
    const laenge = w.klar.length;
    const erste = w.reihenfolge[0];
    const hoehe = Math.ceil((laenge - erste) / n);
    return [
      [text('Zähle die Buchstaben. Die Häufigkeiten passen schon zu Deutsch. Was wurde hier also verändert, und was nicht?')],
      [
        text(
          w.stufe === 'leicht'
            ? `Es sind ${laenge} Buchstaben, und das Regal war voll. Die Breite muss also ein Teiler von ${laenge} sein. Probiere für jede kleine Breite alle Reihenfolgen der Spalten.`
            : `Geht ${laenge} durch die Breite n nicht auf, sind die ersten (${laenge} mod n) Spalten um einen Buchstaben länger als die übrigen. Das musst du beim Zerlegen beachten.`,
        ),
        text(
          w.stufe === 'schwer'
            ? 'Bei 10 Spalten gibt es schon 3 628 800 Reihenfolgen. Schneller ist es, zwei Spalten zu tauschen und den Tausch nur zu behalten, wenn mehr typische Buchstabenpaare entstehen.'
            : 'Ein Treffer ist leicht zu erkennen: Der Klartext enthält `DASCODEWORTLAUTET`, und danach stehen echte Wörter.',
        ),
      ],
      [text(`Das Regal hat **${n}** Spalten. Zuerst wurde Spalte ${erste + 1} geleert. Das sind die ersten ${hoehe} Buchstaben des Geheimtextes, beginnend mit \`${w.geheim.slice(0, 5)}\`.`)],
      [
        text(`Die Spalten wurden in der Reihenfolge **${lesbar(w)}** geleert. Zeilenweise gelesen steht dort:`),
        formel(w.klar),
        js(code(w)),
        text(`Die Flag ist \`${w.flag}\`.`),
      ],
    ];
  },

  erklaerung: (w) => {
    const n = w.reihenfolge.length;
    const laenge = w.klar.length;
    const rest = laenge % n;
    return {
      schwachstelle: [
        text('Die Buchstaben werden nur umgestellt, nicht verändert. Ihre Häufigkeit bleibt genau die der deutschen Sprache. Daran erkennt man das Verfahren sofort.'),
        text(`Außerdem gibt es bei ${n} Spalten nur ${n}! = ${fakultaet(n).toLocaleString('de-DE')} Reihenfolgen. Und man merkt schon bei halb richtiger Reihenfolge, dass man näher kommt, weil einzelne Wortteile lesbar werden.`),
      ],
      mathematik: [
        text(`Der Klartext steht zeilenweise in ${n} Spalten. Über jeder Spalte steht, als wievielte sie gelesen wird:`),
        raster(w),
        text('Das Zeichen in Zeile z und Spalte s (beide ab 0) steht im Klartext an dieser Stelle:'),
        formel(`Position = z · ${n} + s`),
        text(
          rest === 0
            ? `Die Länge ${laenge} ist durch ${n} teilbar. Alle Spalten haben ${laenge / n} Buchstaben.`
            : `${laenge} = ${Math.floor(laenge / n)} · ${n} + ${rest}. Die ersten ${rest} Spalten haben ${Math.ceil(laenge / n)} Buchstaben, die übrigen ${Math.floor(laenge / n)}.`,
        ),
      ],
      angriff: [
        text(`**Zerlegen:** Für jede vermutete Breite wird der Geheimtext in Spalten geschnitten. Die erste gelesene Spalte ist hier Nummer ${w.reihenfolge[0] + 1} und beginnt mit \`${w.geheim.slice(0, 6)}\`.`),
        text('**Bewerten:** Stehen zwei Spalten richtig nebeneinander, entstehen typische Paare wie `CH`, `ER` oder `EN`. Stehen sie falsch, entstehen seltene Paare. Ein Programm tauscht oder verschiebt Spalten und behält jede Verbesserung. Dafür muss es nie alle Reihenfolgen probieren.'),
        ...(rest === 0
          ? []
          : [
              text('**Prüfen:** Bei unvollständiger letzter Zeile kann der ganze Text um eine Spalte verrutscht sein. Dann steht der letzte Buchstabe ganz vorn, und der Rest ist trotzdem lesbar. Kontrolliere deshalb Anfang und Ende.'),
            ]),
        formel(`Reihenfolge: ${lesbar(w)}`),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'Umstellen allein versteckt keine Statistik, Ersetzen allein auch nicht. Claude Shannon nannte 1949 die zwei nötigen Eigenschaften Konfusion und Diffusion.',
          'AES verbindet beides: `SubBytes` ersetzt Bytes, `ShiftRows` und `MixColumns` verteilen sie. Das passiert in 10 bis 14 Runden, jeweils mit einem neuen Rundenschlüssel.',
          'In der Praxis nimmst du AES-GCM oder ChaCha20-Poly1305. Selbst erfundene Kombinationen aus einfachen Schritten sind fast immer angreifbar.',
        ),
      ],
    };
  },
};

export default aufgabe;
