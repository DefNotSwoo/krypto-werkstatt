import { bytesZuHex, textZuBytes } from '../../../crypto/bytes';
import { diskreterLogarithmus, kanal, kleineTeiler } from '../../../crypto/dh';
import { potenzModulo, wurzel } from '../../../crypto/modular';
import { istPrim } from '../../../crypto/primzahlen';
import { grosseZahl, primzahl } from '../../../zufall/primzahl';
import { neueFlag, ohneUmlaute, saetze } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Block, Stufe } from '../../typen';
import { alsDatei, bitLaenge, codeAus, JS, kurz } from '../../zahlen';
import { JS_KANAL, JS_SHA, KANAL_JAVA } from '../hilfen';

interface Werte {
  stufe: Stufe;
  flag: string;
  klar: string;
  p: bigint;
  g: bigint;
  a: bigint;
  b: bigint;
  A: bigint;
  B: bigint;
  s: bigint;
  geheim: Uint8Array;
  /** Verschiedene Primteiler von p - 1. */
  teiler: bigint[];
}

const KLEINE_PRIMZAHLEN = Array.from({ length: 2000 }, (_, i) => BigInt(2 * i + 201)).filter((n) => istPrim(n));

/** Primzahl p, bei der p - 1 nur aus verschiedenen kleinen Primzahlen besteht. */
function glattePrimzahl(zufall: Zufall, bits: number): bigint {
  for (;;) {
    let produkt = 2n;
    for (const q of zufall.mische(KLEINE_PRIMZAHLEN)) {
      produkt *= q;
      if (bitLaenge(produkt) >= bits) break;
    }
    if (istPrim(produkt + 1n)) return produkt + 1n;
  }
}

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const p =
    stufe === 'schwer' ? glattePrimzahl(zufall, 240) : primzahl(zufall, stufe === 'leicht' ? 20 : 36);
  // Teiler von p - 1 bestimmen, um eine Basis zu wählen, die alle Reste erreicht.
  const { teiler: klein, rest } = kleineTeiler(p - 1n, 300_000n);
  const teiler = [...new Set(rest > 1n ? [...klein, rest] : klein)];
  let g = 2n;
  while (teiler.some((q) => potenzModulo(g, (p - 1n) / q, p) === 1n)) g++;

  const geheimzahl = () => 2n + (grosseZahl(zufall, bitLaenge(p) + 16) % (p - 4n));
  const [a, b] = [geheimzahl(), geheimzahl()];
  const s = potenzModulo(g, a * b, p);
  const flag = neueFlag(zufall);
  const klar = ohneUmlaute(`Kennung: ${flag}. ${saetze(zufall, 1)}`);
  return {
    stufe, flag, klar, p, g, a, b, s, teiler,
    A: potenzModulo(g, a, p), B: potenzModulo(g, b, p), geheim: kanal(s, 1, textZuBytes(klar)),
  };
}

const LESEN = `
const geheim = zuBytes(material['gespraech.txt'].match(/geheim = ([0-9a-f]+)/)[1]);
const [p, g, A, B] = ['p', 'g', 'A', 'B'].map(zahl);
`;
const ENDE = `
// Mit a rechnen wir genau das, was Anna gerechnet hat.
const s = potenz(B, a, p);
const klar = alsText(kanal(s, 1, geheim));
console.log(klar);
return klar.match(/KW\\{\\w+\\}/)[0];
`;

const CODE: Record<Stufe, string> = {
  leicht: codeAus(JS_SHA, JS_KANAL, JS.lesen, JS.potenz, LESEN, `
// Alle Exponenten der Reihe nach: g, g², g³ ... bis A erscheint.
let a = 1n;
for (let wert = g; wert !== A; wert = (wert * g) % p) a++;
console.log('a =', a);
`, ENDE),
  mittel: codeAus(JS_SHA, JS_KANAL, JS.lesen, JS.potenz, LESEN, `
// Babyschritte: g^0 bis g^(k-1) in einer Tabelle merken, k ist etwa Wurzel(p).
const k = BigInt(Math.ceil(Math.sqrt(Number(p))));
const tabelle = new Map();
let wert = 1n;
for (let j = 0n; j < k; j++) {
  tabelle.set(wert, j);
  wert = (wert * g) % p;
}

// Riesenschritte: von A aus immer durch g^k teilen, bis ein Eintrag passt.
const zurueck = potenz(wert, p - 2n, p); // Inverses, weil p eine Primzahl ist
let y = A, i = 0n;
while (!tabelle.has(y)) {
  y = (y * zurueck) % p;
  i++;
}
const a = i * k + tabelle.get(y);
console.log('a =', a);
`, ENDE),
  schwer: codeAus(JS_SHA, JS_KANAL, JS.lesen, JS.potenz, JS.inverses, LESEN, `
// p - 1 zerlegen. Alle Teiler sind klein.
const teiler = [];
for (let q = 2n, rest = p - 1n; rest > 1n; q++) {
  if (rest % q === 0n) {
    teiler.push(q);
    rest /= q;
  }
}
console.log('p - 1 =', teiler.join(' · '));

// Für jeden Teiler q: a mod q durch Probieren bestimmen.
let a = 0n;
for (const q of teiler) {
  const hoch = (p - 1n) / q;
  const [gq, Aq] = [potenz(g, hoch, p), potenz(A, hoch, p)];
  let x = 0n;
  for (let w = 1n; w !== Aq; w = (w * gq) % p) x++;
  // Chinesischer Restsatz: die Teilergebnisse zusammensetzen.
  a += x * hoch * inverses(hoch, q);
}
a %= p - 1n;
console.log('a =', a);
`, ENDE),
};

const aufgabe: Aufgabe<Werte> = {
  id: 'kleine-gruppe',
  version: 1,
  titel: 'Die kurze Wendeltreppe',
  kurz: 'Diffie-Hellman: Ein geheimer Exponent, der sich finden lässt.',
  kategorie: 'protokolle',
  reihenfolge: 3,
  vorwissen: ['Potenzen modulo p', 'Ablauf von Diffie-Hellman'],
  punkte: { leicht: 130, mittel: 200, schwer: 300 },
  symbol: 'M6 38h9v-7h8v-7h8v-7h8V6h5v37H6zM6 26l12-12-4-4h11v11l-4-4L9 29z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => [
    text('Anna und Bob vereinbaren über Funk einen gemeinsamen Schlüssel mit Diffie-Hellman. Jeder darf zuhören, denn die geheimen Exponenten verlassen das Haus nie. Danach schickt Anna eine verschlüsselte Nachricht. Du hast alles mitgeschnitten.'),
    text(
      {
        leicht: `Damit man die Zahlen am Funkgerät gut vorlesen kann, haben sie eine handliche Primzahl gewählt: p = ${w.p}.`,
        mittel: `Ihre Primzahl hat ${bitLaenge(w.p)} Bit. Alle Exponenten einzeln durchzuprobieren, würde in JavaScript Stunden dauern, haben sie ausgerechnet.`,
        schwer: `Ihre Primzahl hat ${bitLaenge(w.p)} Bit. Damit scheitert auch der Trick mit der großen Tabelle. Bob hat sie selbst gebaut: Er hat viele kleine Primzahlen multipliziert und 1 addiert, bis das Ergebnis wieder prim war.`,
      }[w.stufe],
    ),
  ],

  ziel: () => [
    text('Finde einen der geheimen Exponenten, berechne das gemeinsame Geheimnis und entschlüssle Annas Nachricht. Die Flag steht darin.'),
    text('Die Nachricht hat Nummer 1 und wurde mit dem Verfahren aus `Kanal.java` verschlüsselt.'),
  ],

  material: (w) => [
    {
      datei: 'gespraech.txt',
      beschreibung: 'Alles, was über Funk ging: A = g^a mod p von Anna, B = g^b mod p von Bob, dann die Nachricht in Hex',
      inhalt: `${alsDatei({ p: w.p, g: w.g, A: w.A, B: w.B })}\ngeheim = ${bytesZuHex(w.geheim)}`,
    },
    { datei: 'Kanal.java', beschreibung: 'So wird aus dem gemeinsamen Geheimnis s ein Schlüsselstrom', inhalt: KANAL_JAVA },
  ],

  hinweise: (w) => {
    const k = wurzel(w.p - 1n, 2) + 1n;
    const ende: Block[] = [
      formel(`a = ${w.a}\ns = B^a mod p = ${w.s}`),
      text(`Annas Nachricht: \`${w.klar}\``),
      js(CODE[w.stufe]),
      text(`Die Flag ist \`${w.flag}\`.`),
    ];
    return {
      leicht: [
        [text('Anna hat g so oft mit sich selbst multipliziert, bis A herauskam. Wie viele verschiedene Ergebnisse kann es modulo dieser Primzahl höchstens geben?')],
        [text('Rechne g, g², g³ und so weiter modulo p, bis A erscheint. Die Anzahl der Schritte ist Annas Exponent a. Dann ist das gemeinsame Geheimnis s = B^a mod p.')],
        [text(`Es gibt höchstens ${w.p - 1n} Schritte. Annas Exponent a liegt zwischen ${(w.a / 10_000n) * 10_000n} und ${(w.a / 10_000n + 1n) * 10_000n}.`)],
        ende,
      ],
      mittel: [
        [text('Angenommen, du hast sehr viel Speicher. Wie könntest du dir Rechenschritte sparen, wenn du dir einen Teil der Potenzen von g merkst?')],
        [
          text('Das Verfahren heißt **Babystep-Giantstep**. Schreibe a = i · k + j mit k ungefähr Wurzel(p). Dann gilt:'),
          formel('g^j = A · (g^(−k))^i   (mod p)'),
          text('Speichere alle g^j für j < k in einer Tabelle. Multipliziere A immer wieder mit g^(−k), bis das Ergebnis in der Tabelle steht.'),
        ],
        [text(`Mit k = ${k} brauchst du eine Tabelle mit ${k} Einträgen und höchstens genauso viele Riesenschritte. Der richtige ist Nummer i = **${w.a / k}**.`), formel(`g^k mod p = ${potenzModulo(w.g, k, w.p)}`)],
        ende,
      ],
      schwer: [
        [text('p ist riesig, aber lies noch einmal, wie Bob die Zahl gebaut hat. Was weißt du dadurch über p − 1?')],
        [
          text('p − 1 zerfällt in lauter kleine, verschiedene Primzahlen q. Dann kannst du a modulo jedem q einzeln bestimmen. Das Verfahren heißt **Pohlig-Hellman**:'),
          formel('h = (p − 1) / q\n(g^h)^x = A^h   (mod p)     mit x = a mod q'),
          text('Für x gibt es nur q Möglichkeiten. Der chinesische Restsatz setzt aus allen Resten a zusammen.'),
        ],
        [text(`p − 1 hat ${w.teiler.length} Primteiler, der größte ist ${w.teiler.at(-1)}. Als Kontrolle die ersten drei Reste:`), tabelle(['q', 'a mod q'], w.teiler.slice(0, 3).map((q) => [String(q), String(w.a % q)]))],
        ende,
      ],
    }[w.stufe] as [Block[], Block[], Block[], Block[]];
  },

  erklaerung: (w) => {
    const k = wurzel(w.p - 1n, 2) + 1n;
    return {
      schwachstelle: [
        text('Diffie-Hellman ist nur so sicher, wie es schwer ist, aus A = g^a mod p den Exponenten a zu finden. Diese Aufgabe heißt diskreter Logarithmus.'),
        text(
          {
            leicht: `Bei p = ${w.p} gibt es nur ${w.p - 1n} mögliche Exponenten. Die probiert ein Computer in Millisekunden durch.`,
            mittel: `Bei ${bitLaenge(w.p)} Bit wären es rund ${Math.round(Number(w.p) / 1e9)} Milliarden Versuche. Mit einer Tabelle genügt aber die Wurzel davon, also etwa ${k}.`,
            schwer: `p hat ${bitLaenge(w.p)} Bit. Trotzdem ist die Gruppe schwach, denn p − 1 = ${w.teiler.slice(0, 3).join(' · ')} · … hat nur kleine Primteiler. Das große Problem zerfällt dadurch in ${w.teiler.length} winzige.`,
          }[w.stufe],
        ),
      ],
      mathematik: [
        text('Beide Seiten kommen auf dieselbe Zahl, weil die Reihenfolge der Exponenten egal ist:'),
        formel('A = g^a mod p          Anna schickt A\nB = g^b mod p          Bob schickt B\ns = B^a = A^b = g^(a·b) mod p'),
        ...{
          leicht: [text('Ein Zuhörer kennt p, g, A und B. Findet er a, rechnet er s genauso aus wie Anna.')],
          mittel: [
            text('Babystep-Giantstep zerlegt a in zwei Teile, mit k ungefähr Wurzel(p):'),
            formel('a = i · k + j,   0 ≤ j < k\nA = g^(i·k + j)   also   A · (g^(−k))^i = g^j'),
            text('Links stehen höchstens k Riesenschritte, rechts k Tabelleneinträge. Aus p Versuchen werden so rund 2 · Wurzel(p).'),
          ],
          schwer: [
            text('Potenziert man mit h = (p − 1) / q, bleiben nur noch q verschiedene Werte übrig. Vom Exponenten a zählt dann nur der Rest modulo q:'),
            formel('A^h = (g^h)^a = (g^h)^(a mod q)   (mod p)'),
            text('So erfährt man a modulo jedem Primteiler q. Weil alle q verschieden sind und ihr Produkt p − 1 ist, legt der chinesische Restsatz a eindeutig fest.'),
          ],
        }[w.stufe],
      ],
      angriff: [
        ...{
          leicht: [
            text('**Durchprobieren:** Die Potenzen von g der Reihe nach:'),
            tabelle(['Exponent', 'g^x mod p', ''], [1n, 2n, 3n, w.a].map((x) => [String(x), String(potenzModulo(w.g, x, w.p)), x === w.a ? 'gleich A' : ''])),
          ],
          mittel: [
            text(`**Babyschritte:** ${k} Potenzen von g kommen in eine Tabelle.`),
            text('**Riesenschritte:** A wird so oft durch g^k geteilt, bis das Ergebnis in der Tabelle steht:'),
            formel(`k = ${k}\ni = ${w.a / k}\nj = ${w.a % k}\na = i · k + j = ${w.a}`),
          ],
          schwer: [
            text('**Einzeln lösen:** Für jeden Primteiler q werden höchstens q Werte probiert. Die ersten Teile:'),
            tabelle(['q', 'g^h mod p', 'A^h mod p', 'a mod q'], w.teiler.slice(0, 5).map((q) => {
              const h = (w.p - 1n) / q;
              const [gq, Aq] = [potenzModulo(w.g, h, w.p), potenzModulo(w.A, h, w.p)];
              return [String(q), kurz(gq), kurz(Aq), String(diskreterLogarithmus(gq, Aq, w.p, q))];
            })),
            text(`**Zusammensetzen:** Alle ${w.teiler.length} Reste zusammen ergeben:`),
            formel(`a = ${kurz(w.a)}`),
            text(`Insgesamt sind das höchstens ${w.teiler.reduce((x, y) => x + y, 0n)} Multiplikationen, die Summe aller Primteiler.`),
          ],
        }[w.stufe],
        text('**Geheimnis berechnen:** Jetzt rechnet der Angreifer wie Anna:'),
        formel(`s = B^a mod p = ${kurz(w.s)}`),
        text(`Klartext: \`${w.klar}\``),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'Bei klassischem Diffie-Hellman p mit mindestens 2048 Bit wählen, besser 3072. Keine eigene Gruppe bauen, sondern die geprüften aus RFC 7919 nehmen.',
          'Dort ist p eine „sichere Primzahl“: (p − 1) / 2 ist selbst prim. Pohlig-Hellman bringt dann nichts.',
          'Heute nimmt man meistens elliptische Kurven, zum Beispiel X25519. Die Schlüssel sind nur 32 Bytes lang, und die besten bekannten Angriffe brauchen rund 2^126 Schritte.',
        ),
      ],
    };
  },
};

export default aufgabe;
