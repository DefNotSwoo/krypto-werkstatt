import { bytesZuHex, textZuBytes } from '../../../crypto/bytes';
import { JAVA_A, JAVA_C, JavaRandom, Lcg } from '../../../crypto/lcg';
import { inversesModulo, mod } from '../../../crypto/modular';
import { xorPaar } from '../../../crypto/xor';
import { neueFlag, ohneUmlaute, saetze } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Stufe } from '../../typen';

interface Werte {
  stufe: Stufe;
  flag: string;
  klar: string;
  /** Gezogene Losnummern, dem Angreifer bekannt. */
  lose: number[];
  /** Die Zahlen direkt danach, ihr niedrigstes Byte ist der Schlüsselstrom. */
  strom: number[];
  geheim: Uint8Array;
  /** Nur "leicht" und "mittel". */
  a: bigint;
  c: bigint;
  /** Nur "schwer": 48-Bit-Zustand nach dem ersten Los. */
  zustand: bigint;
}

const M = 2147483647n;
const hex = (b: number) => b.toString(16).padStart(2, '0');
const niedrig = (x: number) => x & 0xff;

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const flag = neueFlag(zufall);
  const klar = ohneUmlaute(`Kennung: ${flag}. ${saetze(zufall, 1)}`);
  const parameter = () => BigInt(zufall.ganzzahl(100_000_000, 2_147_483_000));
  const [a, c] = [parameter(), parameter()];

  let naechste: () => number;
  let zustand = 0n;
  const anzahl = stufe === 'mittel' ? 5 : 4;
  if (stufe === 'schwer') {
    const seed = (BigInt(zufall.ganzzahl(0, 0xffff)) << 32n) | BigInt(zufall.naechste());
    const automat = JavaRandom.ausSeed(seed);
    naechste = () => automat.nextInt();
    zustand = mod((seed ^ JAVA_A) * JAVA_A + JAVA_C, 1n << 48n);
  } else {
    const automat = new Lcg(a, c, M, parameter());
    naechste = () => Number(automat.naechste());
  }
  const lose = Array.from({ length: anzahl }, naechste);
  const strom = Array.from({ length: klar.length }, naechste);
  const geheim = xorPaar(textZuBytes(klar), Uint8Array.from(strom, niedrig));
  return { stufe, flag, klar, lose, strom, geheim, a, c, zustand };
}

/** Läuft so in Java, auch als Vorlage für die eigene Lösung. */
const quelltext = (w: Werte) =>
  w.stufe === 'schwer'
    ? `import java.util.Random;

public class Losautomat {
    // new Random() wählt seinen Startwert selbst.
    private final Random zufall = new Random();

    int losZiehen() {
        return zufall.nextInt();
    }

    byte[] verschluesseln(byte[] klartext) {
        byte[] geheim = new byte[klartext.length];
        for (int i = 0; i < klartext.length; i++) {
            // (byte) behält nur die niedrigsten 8 Bit.
            geheim[i] = (byte) (klartext[i] ^ zufall.nextInt());
        }
        return geheim;
    }
}`
    : `public class Losautomat {
    static final long A = ${w.a}L;
    static final long C = ${w.c}L;
    static final long M = ${M}L; // 2^31 - 1

    private long x; // geheimer Startwert

    Losautomat(long startwert) {
        x = startwert;
    }

    long naechste() {
        x = (A * x + C) % M;
        return x;
    }

    long losZiehen() {
        return naechste();
    }

    byte[] verschluesseln(byte[] klartext) {
        byte[] geheim = new byte[klartext.length];
        for (int i = 0; i < klartext.length; i++) {
            // (byte) behält nur die niedrigsten 8 Bit.
            geheim[i] = (byte) (klartext[i] ^ naechste());
        }
        return geheim;
    }
}`;

const TYPENSCHILD = `Losautomat, Baureihe 31

Nächste Zahl:   x_neu = (a * x_alt + c) mod m
m             = ${M}  (das ist 2^31 - 1, eine Primzahl)
a, c          = Betriebsgeheimnis
Startwert     = Betriebsgeheimnis

Jede Losnummer ist das neue x.
Verschlüsseln: Für jedes Byte wird eine neue Zahl gezogen.
Ihre niedrigsten 8 Bit werden per XOR mit dem Byte verknüpft.`;

const ENTSCHLUESSELN = `
const geheim = material['nachricht.txt'].match(/../g).map((h) => parseInt(h, 16));
const klar = geheim.map((b) => String.fromCharCode(b ^ Number(naechste() & 255n))).join('');
return klar.match(/KW\\{\\w+\\}/)[0];
`;

const CODE: Record<Stufe, string> = {
  leicht: `
// Zahlen mit n am Ende sind BigInt und rechnen beliebig genau.
const java = material['Losautomat.java'];
const A = BigInt(java.match(/ A = (\\d+)/)[1]);
const C = BigInt(java.match(/ C = (\\d+)/)[1]);
const M = 2147483647n;

// Die letzte Losnummer ist der komplette innere Zustand.
let x = BigInt(material['lose.txt'].split('\\n').at(-1));
const naechste = () => (x = (A * x + C) % M);
${ENTSCHLUESSELN}`,
  mittel: `
// Zahlen mit n am Ende sind BigInt und rechnen beliebig genau.
const M = 2147483647n;
const lose = material['lose.txt'].split('\\n').map(BigInt);
const mod = (z) => ((z % M) + M) % M;

// Weil M eine Primzahl ist, gilt z^(M-2) * z = 1 (kleiner Satz von Fermat).
function inverses(z) {
  let [basis, ergebnis] = [mod(z), 1n];
  for (let e = M - 2n; e > 0n; e >>= 1n) {
    if (e & 1n) ergebnis = (ergebnis * basis) % M;
    basis = (basis * basis) % M;
  }
  return ergebnis;
}

const a = mod((lose[2] - lose[1]) * inverses(lose[1] - lose[0]));
const c = mod(lose[1] - a * lose[0]);

let x = lose.at(-1);
const naechste = () => (x = mod(a * x + c));
${ENTSCHLUESSELN}`,
  schwer: `
// Zahlen mit n am Ende sind BigInt und rechnen beliebig genau.
const lose = material['lose.txt'].split('\\n').map(Number);
const A = 0x5DEECE66Dn; // Konstanten aus java.util.Random
const C = 0xBn;
const MASKE = (1n << 48n) - 1n;

let zustand;
function naechste() {
  zustand = (zustand * A + C) & MASKE;
  return BigInt.asIntN(32, zustand >> 16n); // wie nextInt()
}

// Von 48 Bit fehlen nur 16. Alle probieren und mit den nächsten Losen vergleichen.
const oben = BigInt.asUintN(32, BigInt(lose[0])) << 16n;
for (let unten = 0n; unten < 65536n; unten++) {
  zustand = oben | unten;
  if (lose.slice(1).every((los) => Number(naechste()) === los)) break;
}
// Der Zustand steht jetzt genau hinter dem letzten Los.
${ENTSCHLUESSELN}`,
};

/** Rechnet den Anfang der Nachricht mit den echten Zahlen vor. */
const stromTabelle = (w: Werte) =>
  tabelle(
    ['Vorhergesagte Zahl', 'niedrigstes Byte', 'Geheim', 'Klar', 'Zeichen'],
    w.strom.slice(0, 5).map((x, i) => [String(x), hex(niedrig(x)), hex(w.geheim[i]), hex(w.klar.charCodeAt(i)), w.klar[i]]),
  );

const aufgabe: Aufgabe<Werte> = {
  id: 'losautomat',
  version: 1,
  titel: 'Der Losautomat',
  kurz: 'Vorhersagbarer Zufall: Die nächste Zahl steht schon fest.',
  kategorie: 'xor',
  reihenfolge: 4,
  vorwissen: ['Rechnen modulo m', 'XOR mit Schlüsselstrom', 'Java-Quelltext lesen'],
  punkte: { leicht: 110, mittel: 190, schwer: 270 },
  symbol:
    'M10 6h28a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4zM15 11.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7zM33 11.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7zM24 20.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7zM15 29.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7zM33 29.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => [
    text(`Beim Sommerfest zieht ein Automat die Losnummern. Du hast ${w.lose.length} Lose hintereinander gekauft. Direkt danach hat der Automat eine Nachricht verschlüsselt, mit seinen nächsten Zufallszahlen als Schlüssel.`),
    text(
      {
        leicht: 'Der Quelltext des Automaten hängt am Schwarzen Brett. Nur der Startwert ist geheim.',
        mittel: 'Der Quelltext ist geheim. Auf der Rückseite klebt aber ein Typenschild.',
        schwer: 'Nach Beschwerden wurde der Automat neu gebaut, diesmal mit dem Zufall aus der Java-Bibliothek. Der Quelltext ist offen, der Startwert unbekannt.',
      }[w.stufe],
    ),
  ],

  ziel: () => [text('Sage die nächsten Zahlen des Automaten voraus und entschlüssle damit die Nachricht. Die Flag steht darin.')],

  material: (w) => [
    { datei: 'lose.txt', beschreibung: 'Deine Losnummern in der Reihenfolge der Ziehung', inhalt: w.lose.join('\n') },
    { datei: 'nachricht.txt', beschreibung: 'Die Nachricht in Hex, direkt nach dem letzten Los verschlüsselt', inhalt: bytesZuHex(w.geheim) },
    w.stufe === 'mittel'
      ? { datei: 'typenschild.txt', beschreibung: 'Abschrift vom Gehäuse', inhalt: TYPENSCHILD }
      : { datei: 'Losautomat.java', beschreibung: 'Quelltext des Automaten', inhalt: quelltext(w) },
  ],

  hinweise: (w) => {
    const letztes = w.lose[w.lose.length - 1];
    const ende = [
      stromTabelle(w),
      text('Die ganze Nachricht:'),
      formel(w.klar),
      js(CODE[w.stufe]),
      text(`Die Flag ist \`${w.flag}\`.`),
    ];
    const byteHinweis = `Die erste Zahl für die Nachricht ist dann \`${w.strom[0]}\`. Von ihr brauchst du nur die niedrigsten 8 Bit, also \`${hex(niedrig(w.strom[0]))}\`.`;
    if (w.stufe === 'leicht') {
      return [
        [text('Was genau muss der Automat sich merken, um die nächste Zahl zu berechnen? Und was davon steht auf deinem letzten Los?')],
        [text('Die Losnummer ist der komplette innere Zustand `x`. Du brauchst den Startwert gar nicht: Setze `x` auf deine letzte Losnummer und rechne mit der Formel aus dem Quelltext weiter.')],
        [text(`Dein letztes Los ist \`${letztes}\`. Rechne \`(A * ${letztes} + C) % M\`. ${byteHinweis}`), text('In Java reicht `long` dafür gerade noch. In JavaScript brauchst du BigInt.')],
        [text('Vom letzten Los an lässt sich jede weitere Zahl ausrechnen:'), ...ende],
      ];
    }
    if (w.stufe === 'mittel') {
      return [
        [text('Du kennst mehrere aufeinanderfolgende Zahlen und die Form der Rechnung. Unbekannt sind nur zwei Werte. Wie viele Gleichungen brauchst du?')],
        [
          text('Schreibe die Rechnung für zwei benachbarte Schritte auf und ziehe sie voneinander ab. Dann verschwindet c:'),
          formel('x1 = a · x0 + c   (mod m)\nx2 = a · x1 + c   (mod m)\nx2 − x1 = a · (x1 − x0)   (mod m)'),
          text('Teilen gibt es modulo m nicht, wohl aber das Multiplizieren mit dem Inversen. Es existiert, weil m eine Primzahl ist.'),
        ],
        [text(`Mit deinen Losen: \`x1 − x0 = ${w.lose[1] - w.lose[0]}\` und \`x2 − x1 = ${w.lose[2] - w.lose[1]}\`. Das Inverse von \`x1 − x0\` modulo m ist \`${inversesModulo(BigInt(w.lose[1] - w.lose[0]), M)}\`. Berechne daraus a, dann c. Mit den übrigen Losen kannst du dein Ergebnis prüfen.`)],
        [text(`a = **${w.a}** und c = **${w.c}**. Ab dem letzten Los \`${letztes}\` geht es damit weiter:`), ...ende],
      ];
    }
    return [
      [text('Schlage nach, wie `java.util.Random` rechnet. Wie viele Bits hat der innere Zustand, und wie viele davon zeigt dir `nextInt()`?')],
      [
        text('Der Zustand hat 48 Bit, und die Rechnung mit allen Konstanten steht in der Java-Dokumentation:'),
        formel('zustand = (zustand · 0x5DEECE66D + 0xB) mod 2^48\nnextInt() = die oberen 32 Bit davon'),
        text('Es fehlen dir also nur 16 Bit. Probiere alle 65 536 Möglichkeiten und vergleiche mit deinem zweiten Los.'),
      ],
      [text(`Dein erstes Los \`${w.lose[0]}\` ist als 32-Bit-Zahl in Hex \`${los32(w.lose[0])}\`. Der Zustand danach ist \`${los32(w.lose[0])}????\`, mit vier unbekannten Hex-Ziffern. Die richtigen führen im nächsten Schritt zu \`${w.lose[1]}\`.`)],
      [text(`Die fehlenden Ziffern sind \`${unten16(w)}\`. Der Zustand nach dem ersten Los ist also \`${zustand48(w)}\`. Damit stehen alle weiteren Zahlen fest:`), ...ende],
    ];
  },

  erklaerung: (w) => {
    const [x0, x1, x2] = w.lose;
    const letztes = w.lose[w.lose.length - 1];
    return {
      schwachstelle: [
        text('Der Automat ist ein linearer Kongruenzgenerator. Seine Zahlen sehen zufällig aus, aber jede folgt durch eine einfache Rechnung aus der vorigen. Für Spiele und Simulationen genügt das, für Schlüssel nicht.'),
        text(
          {
            leicht: 'Hier ist es besonders schlimm: Die Ausgabe ist der komplette innere Zustand. Ein einziges Los reicht, um alle weiteren Zahlen zu kennen.',
            mittel: 'Die geheimen Werte a und c helfen nicht. Drei aufeinanderfolgende Lose reichen, um beide auszurechnen.',
            schwer: 'Genau so rechnet `java.util.Random`. Es versteckt zwar 16 der 48 Bit, aber die sind in einem Augenblick durchprobiert. Zwei Lose reichen praktisch immer.',
          }[w.stufe],
        ),
      ],
      mathematik:
        w.stufe === 'leicht'
          ? [
              text('Jeder Schritt ist dieselbe Rechnung:'),
              formel(`x_neu = (A · x + C) mod M\n\nA = ${w.a}\nC = ${w.c}\nM = ${M}`),
              text('Probe mit deinen Losen:'),
              formel(`(A · ${x0} + C) mod M = ${x1}\n(A · ${x1} + C) mod M = ${x2}`),
            ]
          : w.stufe === 'mittel'
            ? [
                text('Zieht man zwei Schritte voneinander ab, verschwindet c:'),
                formel('x2 − x1 = a · (x1 − x0)   (mod m)\na = (x2 − x1) · (x1 − x0)⁻¹   (mod m)\nc = x1 − a · x0   (mod m)'),
                text('Das Zeichen ⁻¹ meint das modulare Inverse: die Zahl, die mal (x1 − x0) den Rest 1 ergibt. Es existiert, wenn beide Zahlen keinen gemeinsamen Teiler haben. Bei einer Primzahl m ist das für jede Zahl außer 0 so.'),
              ]
            : [
                text('Java rechnet mit festen, öffentlichen Konstanten:'),
                formel('zustand = (zustand · 0x5DEECE66D + 0xB) mod 2^48\nnextInt() = zustand >> 16'),
                text('Die unteren 16 Bit bleiben verborgen. Für sie gibt es 2^16 = 65 536 Möglichkeiten. Eine falsche passt nur mit Wahrscheinlichkeit 1 zu 2^32 zum zweiten Los. Erwartet werden also 65 536 / 2^32, rund 0,00002 falsche Treffer.'),
              ],
      angriff: [
        ...{
          leicht: [text(`**Weiterrechnen:** Setze x auf dein letztes Los \`${letztes}\`. Die nächsten Zahlen verschlüsseln die Nachricht.`)],
          mittel: [
            text('**Parameter ausrechnen:** Mit deinen ersten drei Losen:'),
            formel(
              `x1 − x0 = ${x1 - x0}\nx2 − x1 = ${x2 - x1}\nInverses von x1 − x0: ${inversesModulo(BigInt(x1 - x0), M)}\n\na = ${w.a}\nc = ${w.c}`,
            ),
            text(`**Probe:** (a · ${x2} + c) mod m = ${w.lose[3]}. Das ist genau dein viertes Los.`),
          ],
          schwer: [
            text('**Zustand finden:** Das erste Los zeigt die oberen 32 Bit:'),
            formel(`Los 1:    ${w.lose[0]}  =  ${los32(w.lose[0])} (Hex)\nZustand:  ${los32(w.lose[0])}????\nTreffer:  ${zustand48(w)}`),
            text(`Nur mit \`${unten16(w)}\` ergibt der nächste Schritt dein zweites Los \`${w.lose[1]}\`. Auch die übrigen Lose passen.`),
          ],
        }[w.stufe],
        text('**Entschlüsseln:** Aus dem Zustand folgen die Zahlen, die nach dem letzten Los kamen:'),
        stromTabelle(w),
        text(`Klartext: \`${w.klar}\``),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'Für Schlüssel, Passwörter, Sitzungs-IDs und Nonces immer einen kryptografisch sicheren Zufallsgenerator nehmen: in Java `SecureRandom`, im Browser `crypto.getRandomValues`, in Python `secrets`.',
          'Auch `Math.random` in JavaScript und `random` in Python sind vorhersagbar, obwohl sie anders rechnen.',
          'Bei einem sicheren Generator lässt sich aus beliebig vielen Ausgaben weder die nächste noch eine frühere Zahl berechnen. Ein geheimer Startwert allein genügt dafür nicht.',
          'Selbst mit gutem Zufall fehlt dieser Verschlüsselung ein Schutz gegen Veränderung. Nimm fertige Verfahren wie AES-GCM.',
        ),
      ],
    };
  },
};

function los32(los: number): string {
  return (los >>> 0).toString(16).padStart(8, '0');
}

function zustand48(w: Werte): string {
  return w.zustand.toString(16).padStart(12, '0');
}

function unten16(w: Werte): string {
  return zustand48(w).slice(8);
}

export default aufgabe;
