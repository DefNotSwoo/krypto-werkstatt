import { jederNte, koinzidenzindex } from '../../../crypto/statistik';
import { vigenereVerschluesseln } from '../../../crypto/vigenere';
import { alsFunkspruch, neueFlag, nurBuchstaben, ohneUmlaute, saetze, werkstattwort, wortpaar } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Stufe } from '../../typen';

interface Werte {
  stufe: Stufe;
  schluessel: string;
  klar: string;
  geheim: string;
  flag: string;
}

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  if (stufe === 'leicht') {
    const schluessel = werkstattwort(zufall, 5, 5);
    const flag = neueFlag(zufall);
    const klar = ohneUmlaute(`${saetze(zufall, 3)} Die Flag lautet ${flag}. ${saetze(zufall, 3)}`);
    return { stufe, schluessel, klar, geheim: vigenereVerschluesseln(klar, schluessel), flag };
  }
  const schluessel =
    stufe === 'mittel'
      ? werkstattwort(zufall, 6, 7)
      : Array.from({ length: zufall.ganzzahl(9, 12) }, () => String.fromCharCode(65 + zufall.ganzzahl(0, 25))).join('');
  const codewort = wortpaar(zufall).join('');
  const klar = alsFunkspruch(
    nurBuchstaben(`${saetze(zufall, stufe === 'mittel' ? 7 : 12)} Das Codewort lautet ${codewort}`),
  );
  return { stufe, schluessel, klar, geheim: vigenereVerschluesseln(klar, schluessel), flag: `KW{${codewort}}` };
}

interface Wiederholung {
  gruppe: string;
  abstand: number;
}

/** Kasiski: gleiche Gruppen im Geheimtext und ihr Abstand, längste zuerst. */
function wiederholungen(geheim: string): Wiederholung[] {
  const t = nurBuchstaben(geheim);
  const gefunden: Wiederholung[] = [];
  for (let laenge = 40; laenge >= 4; laenge--) {
    const zuletzt = new Map<string, number>();
    for (let i = 0; i + laenge <= t.length; i++) {
      const gruppe = t.slice(i, i + laenge);
      const vorher = zuletzt.get(gruppe);
      zuletzt.set(gruppe, i);
      if (vorher === undefined || gefunden.some((g) => g.gruppe.includes(gruppe))) continue;
      gefunden.push({ gruppe, abstand: i - vorher });
    }
  }
  return gefunden.slice(0, 5);
}

const komma = (x: number) => x.toFixed(3).replace('.', ',');

/** Mittlerer Koinzidenzindex aller Spalten, wenn der Schlüssel n Buchstaben hätte. */
function spaltenIndex(geheim: string, n: number): number {
  const werte = Array.from({ length: n }, (_, i) => koinzidenzindex(jederNte(geheim, n, i)));
  return werte.reduce((a, b) => a + b, 0) / n;
}

const CODE = `
// material['geheimtext.txt'] ist der Inhalt der Datei.
const geheim = material['geheimtext.txt'];
const buchstaben = geheim.toUpperCase().replace(/[^A-Z]/g, '');

// Häufigkeit von A bis Z im Deutschen in Prozent, als Logarithmus.
const log = [6.5, 1.9, 3.1, 5.1, 17.4, 1.7, 3, 4.8, 7.6, 0.3, 1.2, 3.4, 2.5, 9.8, 2.5, 0.8,
  0.02, 7, 7.3, 6.2, 4.4, 0.7, 1.9, 0.03, 0.04, 1.1].map((p) => Math.log(p / 100));

let bester = { wert: -Infinity, schluessel: [] };
for (let laenge = 1; laenge <= 16; laenge++) {
  const schluessel = [];
  let summe = -8 * laenge; // Strafe, sonst gewinnen zu lange Schlüssel
  for (let spalte = 0; spalte < laenge; spalte++) {
    // Diese Spalte ist ein einfacher Caesar: alle 26 Verschiebungen bewerten.
    const werte = Array(26).fill(0);
    for (let i = spalte; i < buchstaben.length; i += laenge) {
      const c = buchstaben.charCodeAt(i) - 65;
      for (let k = 0; k < 26; k++) werte[k] += log[(c - k + 26) % 26];
    }
    const wert = Math.max(...werte);
    schluessel.push(werte.indexOf(wert));
    summe += wert;
  }
  if (summe > bester.wert) bester = { wert: summe, schluessel };
}

let i = 0;
const klar = geheim.replace(/[A-Za-z]/g, (z) => {
  const basis = z <= 'Z' ? 65 : 97;
  const k = bester.schluessel[i++ % bester.schluessel.length];
  return String.fromCharCode((z.charCodeAt(0) - basis - k + 26) % 26 + basis);
});
const flag = klar.match(/KW\\{\\w+\\}/);
return flag ? flag[0] : 'KW{' + klar.replace(/\\s/g, '').split('CODEWORTLAUTET')[1] + '}';
`;

const zellen = [9, 20, 31].flatMap((y) => [9, 20, 31].map((x) => `M${x} ${y}h8v8h-8z`)).join('');

const aufgabe: Aufgabe<Werte> = {
  id: 'vigenere',
  version: 1,
  titel: 'Der Schichtplan',
  kurz: 'Vigenère: viele Caesar-Verschiebungen, reihum benutzt.',
  kategorie: 'klassisch',
  reihenfolge: 3,
  vorwissen: ['Caesar', 'Häufigkeit von Buchstaben', 'Teiler und Vielfache'],
  punkte: { leicht: 100, mittel: 150, schwer: 220 },
  symbol: `M5 5H43V43H5z${zellen}`,

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => [
    text('Auf dem Schichtplan arbeiten die Leute reihum, und genauso wird in dieser Werkstatt verschlüsselt: Jeder Buchstabe bekommt die nächste Verschiebung aus einem Schlüsselwort. Ist das Wort zu Ende, beginnt es von vorn.'),
    ...(w.stufe === 'schwer'
      ? [text('Diesmal war jemand vorsichtig: Das Schlüsselwort ist lang und steht in keinem Wörterbuch.')]
      : [text('Man erzählt sich, das Schlüsselwort habe mit der Werkstatt zu tun.')]),
  ],

  ziel: (w) => [
    text(
      w.stufe === 'leicht'
        ? 'Finde das Schlüsselwort und entschlüssle den Text. Die Flag steht darin schon im Format `KW{...}`. Leerzeichen, Ziffern und Satzzeichen sind unverändert und verbrauchen keinen Buchstaben des Schlüssels.'
        : 'Finde das Schlüsselwort und entschlüssle den Text. Er endet mit `DAS CODEWORT LAUTET …`. Die Flag lautet `KW{CODEWORT}`, in Großbuchstaben und ohne Leerzeichen. Leerzeichen und Zeilenumbrüche verbrauchen keinen Buchstaben des Schlüssels.',
    ),
  ],

  material: (w) => [
    {
      datei: 'geheimtext.txt',
      beschreibung: w.stufe === 'leicht' ? 'Der verschlüsselte Aushang' : 'Der verschlüsselte Aushang in Fünfergruppen',
      inhalt: w.geheim,
    },
  ],

  hinweise: (w) => {
    const n = w.schluessel.length;
    const beispiel = wiederholungen(w.geheim).find((g) => g.abstand % n === 0);
    return [
      [text('Eine Häufigkeitsanalyse über den ganzen Text zeigt fast nichts, denn dasselbe `E` wird mal so und mal so verschlüsselt. Welche Buchstaben wurden aber garantiert mit derselben Verschiebung verschlüsselt?')],
      [
        text('Finde zuerst die **Länge** des Schlüssels, dann den Schlüssel selbst. Hat er n Buchstaben, ist jeder n-te Buchstabe ein gewöhnlicher Caesar.'),
        text('Für die Länge gibt es zwei Wege: Abstände zwischen wiederholten Buchstabengruppen sind oft Vielfache von n (Kasiski). Oder du nimmst jeden n-ten Buchstaben und prüfst, ob die Häufigkeiten so ungleich wie im Deutschen sind.'),
      ],
      [
        text(
          `Der Schlüssel hat **${n}** Buchstaben.${beispiel ? ` Ein Beleg: Die Gruppe \`${beispiel.gruppe.slice(0, 8)}\` wiederholt sich im Abstand ${beispiel.abstand} = ${n} · ${beispiel.abstand / n}.` : ''} Der erste Buchstabe ist \`${w.schluessel[0]}\`. Behandle jetzt jede der ${n} Spalten als eigenen Caesar.`,
        ),
      ],
      [
        text(`Das Schlüsselwort ist **${w.schluessel}**. Der Klartext lautet:`),
        formel(w.klar),
        text('Dieser Code findet Länge und Schlüssel selbst:'),
        js(CODE),
        text(`Die Flag ist \`${w.flag}\`.`),
      ],
    ];
  },

  erklaerung: (w) => {
    const n = w.schluessel.length;
    const gruppen = wiederholungen(w.geheim);
    const geheim = nurBuchstaben(w.geheim);
    const klar = nurBuchstaben(w.klar);
    const nummer = (z: string) => z.charCodeAt(0) - 65;
    return {
      schwachstelle: [
        text(`Der Schlüssel \`${w.schluessel}\` ist nur ${n} Buchstaben lang und wiederholt sich im ${geheim.length} Buchstaben langen Text immer wieder. Damit zerfällt der Text in ${n} einfache Caesar-Verschlüsselungen, die man einzeln knacken kann.`),
        text('Etwa 300 Jahre lang galt das Verfahren als unknackbar, weil die einfache Häufigkeitsanalyse scheitert. Sie scheitert aber nur, solange man die Schlüssellänge nicht kennt.'),
      ],
      mathematik: [
        text('Der i-te Buchstabe wird um den passenden Schlüsselbuchstaben verschoben. Der Index läuft im Kreis:'),
        formel(`c_i = (p_i + k_(i mod ${n})) mod 26\np_i = (c_i − k_(i mod ${n})) mod 26`),
        tabelle(
          ['i', 'Geheim', 'Schlüssel', 'Rechnung mod 26', 'Klar'],
          Array.from({ length: 6 }, (_, i) => {
            const k = w.schluessel[i % n];
            return [String(i), geheim[i], k, `${nummer(geheim[i])} − ${nummer(k)} = ${nummer(klar[i])}`, klar[i]];
          }),
        ),
      ],
      angriff: [
        ...(gruppen.length > 0
          ? [
              text(`**Kasiski-Test:** Trifft dasselbe Wort zweimal auf dieselbe Stelle des Schlüssels, entsteht derselbe Geheimtext. Der Abstand ist dann ein Vielfaches der Schlüssellänge ${n}. Einzelne Zufallstreffer sind möglich.`),
              tabelle(
                ['Gruppe', 'Abstand', `Rest beim Teilen durch ${n}`],
                gruppen.map((g) => [g.gruppe, String(g.abstand), String(g.abstand % n)]),
              ),
            ]
          : []),
        text('**Koinzidenzindex:** Er gibt an, wie oft zwei zufällig gezogene Buchstaben gleich sind. Deutsch liegt bei etwa 0,076, gleichmäßiger Zufall bei 0,038. Teilt man den Text in die richtige Zahl von Spalten, springt der Wert nach oben:'),
        tabelle(
          ['Angenommene Länge', 'Mittlerer Index der Spalten', ''],
          Array.from({ length: n + 2 }, (_, i) => i + 1).map((l) => [
            String(l),
            komma(spaltenIndex(w.geheim, l)),
            l === n ? 'richtige Länge' : '',
          ]),
        ),
        text(`**Spalten lösen:** Jede der ${n} Spalten wird wie bei Caesar mit allen 26 Verschiebungen bewertet. Die besten ergeben zusammen \`${w.schluessel}\`.`),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'Das Problem ist die Wiederholung. Ist der Schlüssel zufällig, so lang wie der Text und wird nur einmal benutzt, entsteht das One-Time-Pad. Es ist beweisbar sicher.',
          'Weil so lange Schlüssel unpraktisch sind, erzeugen Stromchiffren wie ChaCha20 aus einem kurzen Schlüssel einen langen, unvorhersagbaren Schlüsselstrom.',
          'Dieselbe Schwäche gibt es bis heute: XOR mit einem kurzen, wiederholten Schlüssel ist Vigenère mit Bytes statt Buchstaben.',
        ),
      ],
    };
  },
};

export default aufgabe;
