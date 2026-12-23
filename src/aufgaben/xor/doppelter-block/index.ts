import { bytesZuHex, bytesZuText, textZuBytes } from '../../../crypto/bytes';
import { xorPaar } from '../../../crypto/xor';
import { neueFlag, ohneUmlaute, saetze, WORT, wortpaar } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Block, Stufe } from '../../typen';

interface Werte {
  stufe: Stufe;
  flag: string;
  /** Klartexte der beiden Funksprüche, die Flag steht immer im ersten. */
  klar: [string, string];
  geheim: [Uint8Array, Uint8Array];
  block: Uint8Array;
  /** Nur "mittel": ein Satz aus dem zweiten Funkspruch und seine Position. */
  regel: string;
  position: number;
  /** Nur "schwer": alte Funksprüche im selben Stil. */
  frueher: string[];
}

const REGELN = [
  'Wer die Halle als Letzter verlaesst, schaltet Licht und Maschinen aus.',
  'Vor dem Einschalten der Saege sind Schutzbrille und Handschuhe Pflicht.',
  'Werkzeug kommt nach der Arbeit gereinigt an seinen Haken zurueck.',
  'Offenes Feuer ist im Lager und neben den Lackdosen streng verboten.',
];

const hex = (b: number) => b.toString(16).padStart(2, '0');

/** Zieht so lange neu, bis die Texte die Bedingung der Stufe erfüllen. */
function texte(zufall: Zufall, stufe: Stufe, flag: string): Pick<Werte, 'klar' | 'regel' | 'position'> {
  const satz = (n: number) => ohneUmlaute(saetze(zufall, n));
  for (;;) {
    const eins = `${satz(stufe === 'leicht' ? 1 : 2)} Kennung: ${flag}. ${satz(1)}`;
    const von = eins.indexOf(flag);
    const bis = von + flag.length;
    if (stufe !== 'mittel') {
      const zwei = satz(stufe === 'leicht' ? 3 : 4);
      if (zwei.length > bis + 5) return { klar: [eins, zwei], regel: '', position: 0 };
      continue;
    }
    const regel = zufall.wahl(REGELN);
    const vorher = `${satz(2)} `;
    // Der bekannte Satz muss die ganze Flag überdecken.
    if (vorher.length <= von - 3 && vorher.length + regel.length >= bis + 2) {
      return { klar: [eins, `${vorher}${regel} ${satz(1)}`], regel, position: vorher.length };
    }
  }
}

/** Alte Funksprüche, in denen jedes Wort der beiden neuen schon vorkommt. */
function fruehereTexte(zufall: Zufall, klar: string[]): string[] {
  const zeilen: string[] = [];
  const bekannt = new Set<string>();
  const noetig = klar.join(' ').split(' ').filter((wort) => !wort.startsWith('KW{'));
  while (zeilen.length < 24 || noetig.some((wort) => !bekannt.has(wort))) {
    const mitte = zufall.ganzzahl(0, 2) === 0 ? ' Kennung: (geschwaerzt).' : '';
    const zeile = `${ohneUmlaute(saetze(zufall, 1))}${mitte} ${ohneUmlaute(saetze(zufall, 1))}`;
    zeilen.push(zeile);
    for (const wort of zeile.split(' ')) bekannt.add(wort);
  }
  return zeilen;
}

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  // Bei "schwer" ohne Zahl: Ziffern unter „den“ und „dem“ wären nicht eindeutig.
  const flag = stufe === 'schwer' ? `KW{${wortpaar(zufall).join('_')}}` : neueFlag(zufall);
  const { klar, regel, position } = texte(zufall, stufe, flag);
  const block = zufall.bytes(Math.max(klar[0].length, klar[1].length));
  const geheim = klar.map((t) => xorPaar(textZuBytes(t), block)) as Werte['geheim'];
  const frueher = stufe === 'schwer' ? fruehereTexte(zufall, klar) : [];
  return { stufe, flag, klar, geheim, block, regel, position, frueher };
}

const DIFFERENZ = `
const bytes = (datei) => material[datei].match(/../g).map((h) => parseInt(h, 16));
const eins = bytes('funkspruch-1.txt');
const zwei = bytes('funkspruch-2.txt');

// Der Block fällt weg, übrig bleibt Klartext 1 XOR Klartext 2.
const d = eins.slice(0, zwei.length).map((b, i) => b ^ zwei[i]);
`;

const CODE: Record<Stufe, string> = {
  leicht: `${DIFFERENZ}
const aushang = material['aushang.txt'];
const klar = d.map((b, i) => String.fromCharCode(b ^ aushang.charCodeAt(i))).join('');
return klar.match(/KW\\{\\w+\\}/)[0];
`,
  mittel: `${DIFFERENZ}
// Den bekannten Satz an jeder Stelle anlegen.
const satz = material['hausregel.txt'];
for (let i = 0; i + satz.length <= d.length; i++) {
  const klar = [...satz].map((z, j) => String.fromCharCode(d[i + j] ^ z.charCodeAt(0))).join('');
  const treffer = klar.match(/KW\\{\\w+\\}/);
  if (treffer) return treffer[0];
}
`,
  schwer: `${DIFFERENZ}
// Bekannte Wörter: alles aus alten Funksprüchen und alle möglichen Kennungen.
const woerter = new Set(material['fruehere.txt'].split(/\\s+/));
const bestand = material['bestand.txt'].split('\\n');
for (const a of bestand) for (const b of bestand) woerter.add('KW{' + a + '_' + b + '}.');

// Alle Anfänge dieser Wörter, zum Beispiel D, De, Der.
const anfaenge = new Set();
for (const w of woerter) for (let i = 1; i <= w.length; i++) anfaenge.add(w.slice(0, i));

// Hängt ein Zeichen an das angefangene Wort. null heißt: So geht es nicht weiter.
function weiter(teil, z) {
  if (z === ' ') return woerter.has(teil) ? '' : null;
  return anfaenge.has(teil + z) ? teil + z : null;
}

// Beide Texte gleichzeitig lesen. Sackgassen verschwinden von selbst.
const stapel = [{ a: '', b: '', teilA: '', teilB: '' }];
const gesehen = new Set();
while (stapel.length > 0) {
  const s = stapel.pop();
  const i = s.a.length;
  if (i === d.length) {
    const flag = (s.a + '\\n' + s.b).match(/KW\\{\\w+\\}/);
    if (flag) return flag[0];
    continue;
  }
  for (let c = 32; c < 126; c++) {
    const zA = String.fromCharCode(c);
    const zB = String.fromCharCode(c ^ d[i]); // folgt zwingend aus zA
    const teilA = weiter(s.teilA, zA);
    const teilB = weiter(s.teilB, zB);
    const lage = [i, teilA, teilB].join('|');
    if (teilA === null || teilB === null || gesehen.has(lage)) continue;
    gesehen.add(lage);
    stapel.push({ a: s.a + zA, b: s.b + zB, teilA, teilB });
  }
}
`,
};

const aufgabe: Aufgabe<Werte> = {
  id: 'doppelter-block',
  version: 1,
  titel: 'Der sparsame Bote',
  kurz: 'One-Time-Pad: beweisbar sicher, solange man es nur einmal benutzt.',
  kategorie: 'xor',
  reihenfolge: 3,
  vorwissen: ['XOR hebt sich selbst auf', 'Idee des One-Time-Pads'],
  punkte: { leicht: 100, mittel: 170, schwer: 280 },
  symbol: 'M7 5h25v31H7zM36 12h5v31H16v-4h20zM12 11h15v3H12zM12 18h15v3H12zM12 25h9v3h-9z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => [
    text('Ein Bote bringt Blöcke voller Zufallszahlen in die Werkstatt. Jeder Block ist so lang wie ein Funkspruch und soll nach einmaligem Gebrauch verbrannt werden. Der Bote fand das verschwenderisch und hat denselben Block zweimal ausgeteilt.'),
    text(
      {
        leicht: 'Du hast beide Funksprüche mitgeschnitten. Der zweite war nur ein Aushang, der noch am selben Tag offen am Tor hing.',
        mittel: 'Du hast beide Funksprüche mitgeschnitten. Du weißt, dass der zweite irgendwo eine Hausregel im Wortlaut enthält. An welcher Stelle, weißt du nicht.',
        schwer: 'Du hast beide Funksprüche mitgeschnitten, ihr Inhalt ist völlig unbekannt. Aus dem Altpapier hast du aber alte Funksprüche derselben Leute. Und du weißt, dass sie ihre Kennungen immer aus zwei Wörtern der Bestandsliste bilden.',
      }[w.stufe],
    ),
  ],

  ziel: (w) => [
    text(
      w.stufe === 'schwer'
        ? 'Entschlüssle beide Funksprüche. In einem davon steht die Flag, sie ist wie `KW{WORT_WORT}` aufgebaut.'
        : 'Entschlüssle den ersten Funkspruch. Die Flag steht darin.',
    ),
  ],

  material: (w) => [
    { datei: 'funkspruch-1.txt', beschreibung: 'Erster Funkspruch in Hex', inhalt: bytesZuHex(w.geheim[0]) },
    { datei: 'funkspruch-2.txt', beschreibung: 'Zweiter Funkspruch in Hex, mit demselben Block verschlüsselt', inhalt: bytesZuHex(w.geheim[1]) },
    ...(w.stufe === 'leicht'
      ? [{ datei: 'aushang.txt', beschreibung: 'Der Klartext des zweiten Funkspruchs', inhalt: w.klar[1] }]
      : w.stufe === 'mittel'
        ? [{ datei: 'hausregel.txt', beschreibung: 'Dieser Satz steht irgendwo im zweiten Funkspruch', inhalt: w.regel }]
        : [
            { datei: 'fruehere.txt', beschreibung: 'Alte Funksprüche im Klartext, einer je Zeile', inhalt: w.frueher.join('\n') },
            { datei: 'bestand.txt', beschreibung: 'Bestandsliste. Beide Wörter der Kennung stehen darin.', inhalt: WORT.join('\n') },
          ]),
  ],

  hinweise: (w) => {
    const [c1, c2] = w.geheim;
    const d = xorPaar(c1, c2);
    const denkanstoss: Block[] = [
      text('Beide Funksprüche wurden an jeder Stelle mit demselben Byte des Blocks verknüpft. Was passiert mit diesem Byte, wenn du die beiden Geheimtexte miteinander per XOR verknüpfst?'),
    ];
    const ende = [
      text('Die beiden Klartexte:'),
      formel(`1: ${w.klar[0]}\n\n2: ${w.klar[1]}`),
      js(CODE[w.stufe]),
      text(`Die Flag ist \`${w.flag}\`.`),
    ];
    const wegfall = formel('c1 XOR c2 = (p1 XOR k) XOR (p2 XOR k) = p1 XOR p2');
    if (w.stufe === 'leicht') {
      return [
        denkanstoss,
        [text('Der Block fällt weg:'), wegfall, text('Den zweiten Klartext kennst du schon. Verknüpfe das Ergebnis noch einmal mit ihm.')],
        [text(`Erstes Byte: \`${hex(c1[0])}\` XOR \`${hex(c2[0])}\` = \`${hex(d[0])}\`. Der Aushang beginnt mit \`${w.klar[1][0]}\` = \`${hex(w.klar[1].charCodeAt(0))}\`. Beides zusammen ergibt \`${hex(w.klar[0].charCodeAt(0))}\`, also \`${w.klar[0][0]}\`.`)],
        [text('Geheimtext 1 XOR Geheimtext 2 XOR Aushang ergibt den ersten Klartext.'), ...ende],
      ];
    }
    if (w.stufe === 'mittel') {
      return [
        denkanstoss,
        [
          text('Der Block fällt weg:'), wegfall,
          text('Lege den bekannten Satz an jede mögliche Stelle dieser Differenz und verknüpfe per XOR. An der richtigen Stelle erscheint ein Stück des anderen Funkspruchs, an allen anderen nur Buchstabensalat. Das Verfahren heißt Crib-Dragging.'),
        ],
        [text(`Der Satz beginnt im zweiten Funkspruch an Position **${w.position}** (ab 0 gezählt). Dort lautet die Differenz \`${bytesZuHex(d.slice(w.position, w.position + 6))}…\`, der Satz beginnt mit \`${w.regel.slice(0, 6)}\` = \`${bytesZuHex(textZuBytes(w.regel.slice(0, 6)))}\`.`)],
        [text(`Der Satz an Position ${w.position} macht dieses Stück des ersten Funkspruchs sichtbar: \`${w.klar[0].slice(w.position, w.position + w.regel.length)}\``), ...ende],
      ];
    }
    return [
      denkanstoss,
      [
        text('Der Block fällt weg:'), wegfall,
        text('Rate ein Wort in einem Text, dann liefert die Differenz sofort das Stück darunter im anderen Text. Ist es lesbar, war die Vermutung gut und du kannst beide Texte Wort für Wort verlängern. Die alten Funksprüche verraten dir, welche Wörter diese Leute benutzen. Für ein Programm: Tiefensuche, bei der beide Texte immer aus angefangenen bekannten Wörtern bestehen müssen.'),
      ],
      [text(`Der eine Funkspruch beginnt mit \`${ersteWoerter(w.klar[0])}\`. Prüfe, was dann am Anfang des anderen steht, und verlängere das angefangene Wort.`)],
      [text('Alle Wörter kommen in den alten Funksprüchen oder in der Bestandsliste vor. Damit bleibt praktisch nur ein Weg durch beide Texte.'), ...ende],
    ];
  },

  erklaerung: (w) => {
    const [c1, c2] = w.geheim;
    const d = xorPaar(c1, c2);
    const flagStelle = w.klar[0].indexOf('KW{');
    const stueck = (t: string) => t.slice(flagStelle, flagStelle + w.flag.length);
    return {
      schwachstelle: [
        text(`Derselbe Block aus ${w.block.length} zufälligen Bytes hat zwei Funksprüche verschlüsselt. Einmal benutzt ist das Verfahren beweisbar sicher, denn zu jedem Geheimtext passt jeder Klartext gleicher Länge. Beim zweiten Mal ist dieser Schutz vollständig weg.`),
        text('Das ist wirklich passiert: Im Projekt Venona lasen die USA ab den 1940er Jahren sowjetische Nachrichten mit, weil Blöcke doppelt gedruckt worden waren.'),
      ],
      mathematik: [
        text('Gleicher Schlüssel an gleicher Stelle hebt sich auf:'),
        formel('c1 = p1 XOR k\nc2 = p2 XOR k\nc1 XOR c2 = p1 XOR p2'),
        text(`An den Stellen der Flag, ab Position ${flagStelle}:`),
        tabelle(
          ['Position', 'c1', 'c2', 'c1 XOR c2', 'p2', 'p1'],
          Array.from({ length: 5 }, (_, j) => flagStelle + j).map((i) => [
            String(i), hex(c1[i]), hex(c2[i]), hex(d[i]),
            `${hex(w.klar[1].charCodeAt(i))} ${w.klar[1][i]}`, `${hex(w.klar[0].charCodeAt(i))} ${w.klar[0][i]}`,
          ]),
        ),
        text('Der Block kommt in der Rechnung nicht mehr vor. Wie zufällig er war, spielt keine Rolle.'),
      ],
      angriff: [
        ...{
          leicht: [text('**Bekannter Klartext:** Der zweite Funkspruch hing als Aushang am Tor. Die Differenz XOR Aushang ergibt direkt den ersten.')],
          mittel: [
            text(`**Crib-Dragging:** Der bekannte Satz wird an jede der ${d.length - w.regel.length + 1} möglichen Stellen gelegt. Nur an der richtigen entsteht lesbarer Text:`),
            tabelle(
              ['Position', 'Was darunter erscheint'],
              [-2, -1, 0, 1].map((v) => w.position + v).filter((p) => p >= 0 && p + w.regel.length <= d.length).map((p) => [
                String(p) + (p === w.position ? ' (richtig)' : ''), sichtbar(xorPaar(d.slice(p), textZuBytes(w.regel))).slice(0, 44),
              ]),
            ),
          ],
          schwer: [
            text('**Beide Texte gleichzeitig lesen:** Jedes geratene Zeichen des einen Textes legt das Zeichen des anderen fest. Falsche Vermutungen fallen schnell auf, weil in beiden Texten zugleich echte Wörter entstehen müssen. Der Anfang:'),
            tabelle(
              ['Vermutung für einen Text', 'Folgt für den anderen'],
              Array.from({ length: 4 }, (_, i) => ersteWoerter(w.klar[0], i + 1)).map((v) => [v, sichtbar(xorPaar(d, textZuBytes(v)))]),
            ),
            text(`Die ${new Set(w.frueher.join(' ').split(' ')).size} verschiedenen Wörter der alten Funksprüche dienen als Wörterbuch. Dazu kommen alle ${WORT.length} · ${WORT.length} Kennungen, die sich aus der Bestandsliste bilden lassen.`),
          ],
        }[w.stufe],
        text('Unter der Flag stand im anderen Funkspruch dieser Text:'),
        formel(`p2          ${stueck(w.klar[1])}\nc1 XOR c2   ${bytesZuHex(d.slice(flagStelle, flagStelle + w.flag.length))}\np1          ${stueck(w.klar[0])}`),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'Ein One-Time-Pad muss wirklich zufällig, mindestens so lang wie die Nachricht und geheim sein und darf nur ein einziges Mal benutzt werden.',
          'Dieselbe Regel gilt für moderne Stromchiffren. Bei AES-GCM oder ChaCha20 sorgt eine Nonce für einen neuen Schlüsselstrom. Wer eine Nonce mit demselben Schlüssel wiederholt, macht genau diesen Fehler.',
          'Zufällige Nonces brauchen genug Platz, damit sie sich nicht aus Versehen wiederholen. XChaCha20-Poly1305 hat dafür 24 Bytes. AES-GCM-SIV verzeiht eine Wiederholung weitgehend.',
        ),
      ],
    };
  },
};

function ersteWoerter(t: string, anzahl = 2): string {
  return t.split(' ').slice(0, anzahl).join(' ');
}

/** Steuerzeichen als Punkt, damit Tabellen lesbar bleiben. */
function sichtbar(bytes: Uint8Array): string {
  return bytesZuText(bytes.map((b) => (b >= 32 && b < 127 ? b : 46)));
}

export default aufgabe;
