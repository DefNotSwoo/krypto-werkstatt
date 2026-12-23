import { chinesischerRest } from '../../../crypto/modular';
import { primzahlAb } from '../../../crypto/primzahlen';
import { passtZu, rsaVerschluesseln, textZuZahl } from '../../../crypto/rsa';
import { primzahl } from '../../../zufall/primzahl';
import { neueFlag, ohneUmlaute, saetze, werkstattwort } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Block, Stufe } from '../../typen';
import { alsDatei, bitLaenge, codeAus, JS, kurz, TEXT_ALS_ZAHL } from '../../zahlen';

interface Werte {
  stufe: Stufe;
  flag: string;
  klar: string;
  m: bigint;
  /** Ein Modulus, bei "schwer" drei. */
  n: bigint[];
  c: bigint[];
}

const E = 3n;

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const flag = neueFlag(zufall);
  const klar =
    stufe === 'schwer'
      ? `Kennung: ${flag}. ${ohneUmlaute(saetze(zufall, 1))}`.slice(0, 60)
      : `${werkstattwort(zufall, 4, 5)}: ${flag}`;
  const m = textZuZahl(klar);
  const paar = (bits: number) => primzahl(zufall, bits, passtZu(E)) * primzahl(zufall, bits, passtZu(E));
  let n: bigint[];
  if (stufe === 'leicht') n = [paar(384)];
  else if (stufe === 'schwer') n = [paar(256), paar(256), paar(256)];
  else {
    // n so, dass m³ nur ein paar Hundert Mal größer ist.
    const ziel = m ** 3n / BigInt(zufall.ganzzahl(100, 900));
    const p = primzahl(zufall, Math.floor(bitLaenge(ziel) / 2), passtZu(E));
    n = [p * primzahlAb(ziel / p, passtZu(E))];
  }
  return { stufe, flag, klar, m, n, c: n.map((x) => rsaVerschluesseln(m, { n: x, e: E })) };
}

const ENDE = `
const klar = alsText(m);
console.log(klar);
return klar.match(/KW\\{\\w+\\}/)[0];
`;

const CODE: Record<Stufe, string> = {
  leicht: codeAus(JS.lesen, JS.wurzel(3), JS.text, `
// m³ war kleiner als n. Es wurde also nie ein Rest gebildet.
const m = wurzel(zahl('c'));
`, ENDE),
  mittel: codeAus(JS.lesen, JS.wurzel(3), JS.text, `
// c ist der Rest von m³ bei der Teilung durch n, also m³ = c + k·n.
const n = zahl('n');
let wuerfel = zahl('c'), k = 0, m;
while (true) {
  m = wurzel(wuerfel);
  if (m ** 3n === wuerfel) break;
  wuerfel += n;
  k++;
}
console.log('k =', k);
`, ENDE),
  schwer: codeAus(JS.lesen, JS.inverses, JS.wurzel(3), JS.text, `
const n = [zahl('n1'), zahl('n2'), zahl('n3')];
const c = [zahl('c1'), zahl('c2'), zahl('c3')];

// Chinesischer Restsatz: die eine Zahl unter n1·n2·n3 mit diesen drei Resten.
const N = n[0] * n[1] * n[2];
let wuerfel = 0n;
for (let i = 0; i < 3; i++) {
  const andere = N / n[i];
  wuerfel += c[i] * andere * inverses(andere, n[i]);
}
wuerfel %= N;

// m ist kleiner als jedes n, also ist m³ kleiner als N. Es wurde nichts abgeschnitten.
const m = wurzel(wuerfel);
`, ENDE),
};

const aufgabe: Aufgabe<Werte> = {
  id: 'kleiner-exponent',
  version: 1,
  titel: 'Der eilige Würfel',
  kurz: 'RSA mit e = 3 und ohne Padding: schnell, aber zu durchsichtig.',
  kategorie: 'rsa',
  reihenfolge: 3,
  vorwissen: ['Ablauf von RSA', 'Rest beim Teilen', 'Kubikwurzel'],
  punkte: { leicht: 120, mittel: 180, schwer: 260 },
  symbol: 'M24 4l18 10v20L24 44 6 34V14zM24 8.600L11.500 15.500 24 22.500l12.500-7zM10 19v12.700l12 6.600V25.700zM38 19l-12 6.700v12.600l12-6.600z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) =>
    ({
      leicht: [text(`Verschlüsseln soll schnell gehen. Darum nimmt die Werkstatt e = 3, das sind nur zwei Multiplikationen. Das n hat ordentliche ${bitLaenge(w.n[0])} Bit und gute, zufällige Primzahlen. Auffüllen („Padding“) hält hier niemand für nötig.`)],
      mittel: [text('Nach einem Zwischenfall wurde nachgerechnet: Kurze Nachrichten sind mit e = 3 ein Problem. Jetzt ist die Nachricht gerade lang genug, dass bei der dritten Potenz wirklich ein Rest gebildet wird. „Aber nur knapp“, murmelt die Meisterin.')],
      schwer: [text('Drei Filialen bekommen dieselbe Nachricht. Jede hat ihren eigenen Schlüssel mit guten Primzahlen, alle mit e = 3. Die Nachricht ist lang, die dritte Potenz weit größer als n. Einzeln ist da nichts zu holen.')],
    })[w.stufe],

  ziel: () => [text('Finde den Klartext. Die Primzahlen brauchst du dafür nicht. Die Flag steht darin.'), text(TEXT_ALS_ZAHL)],

  material: (w) =>
    w.stufe === 'schwer'
      ? [
          { datei: 'schluessel.txt', beschreibung: 'Die öffentlichen Schlüssel der drei Filialen', inhalt: alsDatei({ e: E, n1: w.n[0], n2: w.n[1], n3: w.n[2] }) },
          { datei: 'nachrichten.txt', beschreibung: 'Dieselbe Nachricht, für jede Filiale einzeln verschlüsselt', inhalt: alsDatei({ c1: w.c[0], c2: w.c[1], c3: w.c[2] }) },
        ]
      : [
          { datei: 'schluessel.txt', beschreibung: 'Der öffentliche Schlüssel', inhalt: alsDatei({ n: w.n[0], e: E }) },
          { datei: 'nachricht.txt', beschreibung: 'Der Geheimtext als Zahl', inhalt: alsDatei({ c: w.c[0] }) },
        ],

  hinweise: (w) => {
    const ende: Block[] = [text(`Der Klartext lautet \`${w.klar}\`.`), js(CODE[w.stufe]), text(`Die Flag ist \`${w.flag}\`.`)];
    const wuerfel = w.m ** 3n;
    return {
      leicht: [
        [text('Schreib die Verschlüsselung für e = 3 auf. Was macht das „mod n“, wenn m³ kleiner als n ist?')],
        [text('Ist m³ kleiner als n, bleibt beim Teilen alles übrig: c ist einfach m³. Dann brauchst du keinen Schlüssel, sondern nur die Kubikwurzel. Sie muss exakt sein, also mit ganzen Zahlen rechnen und nicht mit `double`.')],
        [text(`n hat ${bitLaenge(w.n[0])} Bit, c nur ${bitLaenge(w.c[0])}. Ein echter Rest wäre fast immer ungefähr so lang wie n. Berechne die Kubikwurzel von c, zum Beispiel in der Werkbank unter „Modular rechnen“.`)],
        [text('Die Kubikwurzel von c:'), formel(String(w.m)), ...ende],
      ],
      mittel: [
        [text('c ist der Rest von m³ beim Teilen durch n. Was fehlt dir, um m³ selbst zu kennen? Und wie groß kann das Fehlende sein, wenn m³ nur knapp über n liegt?')],
        [text('Es gilt m³ = c + k · n mit einer ganzen Zahl k. Ist m³ nur wenig größer als n, dann ist k klein. Probiere k = 0, 1, 2 und so weiter, bis c + k · n eine exakte Kubikzahl ist.')],
        [text(`Der Text hat ${w.klar.length} Zeichen, also hat m³ ungefähr ${bitLaenge(wuerfel)} Bit. n hat ${bitLaenge(w.n[0])} Bit. Damit liegt k unter ${2 ** (bitLaenge(wuerfel) - bitLaenge(w.n[0]) + 1)}. Genau ist es **k = ${wuerfel / w.n[0]}**.`)],
        [text(`Mit k = ${wuerfel / w.n[0]} ist c + k · n eine Kubikzahl. Ihre Wurzel ist:`), formel(String(w.m)), ...ende],
      ],
      schwer: [
        [text('Du kennst von derselben Zahl m³ drei verschiedene Reste. Was weiß man über eine Zahl, wenn man ihren Rest bei mehreren Teilern kennt?')],
        [text('Der **chinesische Restsatz** setzt aus den drei Resten die eine Zahl unter n1 · n2 · n3 zusammen. Weil m kleiner als jedes n ist, ist m³ kleiner als dieses Produkt. Du bekommst also m³ selbst und brauchst nur noch die Kubikwurzel.')],
        [text('Für jeden Rest gehst du so vor, mit N = n1 · n2 · n3:'), formel('A1 = N / n1\nT1 = c1 · A1 · (A1⁻¹ mod n1)'), text(`Dann ist m³ = (T1 + T2 + T3) mod N. Zur Kontrolle: m³ hat ${bitLaenge(wuerfel)} Bit und beginnt mit \`${String(wuerfel).slice(0, 12)}\`.`)],
        [text('Die Kubikwurzel des zusammengesetzten Werts:'), formel(String(w.m)), ...ende],
      ],
    }[w.stufe] as [Block[], Block[], Block[], Block[]];
  },

  erklaerung: (w) => {
    const wuerfel = w.m ** 3n;
    const k = wuerfel / w.n[0];
    return {
      schwachstelle: [
        text('RSA ohne Padding ist reine Mathematik ohne jeden Zufall: Derselbe Text ergibt immer dieselbe Zahl. Mit e = 3 ist diese Mathematik außerdem sehr einfach umzukehren, sobald das „mod n“ nichts oder fast nichts tut.'),
        text(
          {
            leicht: `Hier hat m³ nur ${bitLaenge(wuerfel)} Bit, n aber ${bitLaenge(w.n[0])}. Es wurde nie ein Rest gebildet. c ist einfach die dritte Potenz des Texts.`,
            mittel: `Hier ist m³ nur ${k}-mal so groß wie n. Diese wenigen Möglichkeiten lassen sich durchprobieren.`,
            schwer: 'Hier ging dieselbe Nachricht an drei Empfänger. Jeder Geheimtext verrät einen anderen Rest von m³, und drei Reste reichen für die ganze Zahl. Den Angriff hat Johan Håstad in den 1980er Jahren beschrieben.',
          }[w.stufe],
        ),
      ],
      mathematik: [
        formel('c = m³ mod n\n\nDas heißt: m³ = c + k · n   für eine ganze Zahl k ≥ 0'),
        ...{
          leicht: [text('Für m³ < n ist k = 0 und damit c = m³. Eine Kubikwurzel aus ganzen Zahlen zu ziehen ist leicht, etwa mit dem Newton-Verfahren. Schwer ist sie nur modulo n, wenn man die Primzahlen nicht kennt.')],
          mittel: [text('k ist ungefähr m³ / n. Je knapper m³ über n liegt, desto weniger Werte kommen für k infrage.')],
          schwer: [
            text('Der chinesische Restsatz: Haben n1, n2, n3 paarweise keinen gemeinsamen Teiler, gibt es unter N = n1 · n2 · n3 genau eine Zahl x mit'),
            formel('x mod n1 = c1\nx mod n2 = c2\nx mod n3 = c3'),
            text('m³ hat diese drei Reste und ist kleiner als N, weil m kleiner als jedes einzelne n ist. Also ist x = m³. Für e = 3 braucht man drei Empfänger, für e = 65537 bräuchte man 65 537.'),
          ],
        }[w.stufe],
      ],
      angriff: [
        ...{
          leicht: [text('**Wurzel ziehen:** Die Kubikwurzel von c geht genau auf:'), formel(`c = ${kurz(w.c[0])}\nm = ${kurz(w.m)}\nm³ − c = ${wuerfel - w.c[0]}`)],
          mittel: [
            text('**k durchprobieren:** Für jedes k wird geprüft, ob c + k · n eine exakte Kubikzahl ist:'),
            tabelle(['k', 'c + k · n', 'Kubikzahl?'], [0n, 1n, k].map((x) => [String(x), kurz(w.c[0] + x * w.n[0]), x === k ? 'ja' : 'nein'])),
            formel(`m = ${kurz(w.m)}`),
          ],
          schwer: [
            text('**Zusammensetzen:** Aus den drei Resten wird eine Zahl:'),
            tabelle(['Filiale', 'Rest c', 'Modulus n'], w.n.map((n, i) => [String(i + 1), kurz(w.c[i]), kurz(n)])),
            formel(`x = ${kurz(chinesischerRest(w.c, w.n))}`),
            text('**Wurzel ziehen:** x ist eine exakte Kubikzahl:'),
            formel(`m = ${kurz(w.m)}`),
          ],
        }[w.stufe],
        text('**Zahl wird Text:** Je zwei Hex-Ziffern sind ein Zeichen:'),
        formel(`${w.m.toString(16)}\n= ${w.klar}`),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'RSA nie ohne Padding. RSA-OAEP mischt Zufall dazu und füllt die Nachricht immer auf die volle Länge von n auf. Alle drei Angriffe dieser Aufgabe fallen damit weg.',
          'Als Exponent hat sich e = 65537 durchgesetzt. Er ist ebenfalls schnell und verzeiht mehr. Er ersetzt aber kein Padding.',
          'RSA nur für einen zufälligen AES-Schlüssel benutzen und die eigentliche Nachricht damit verschlüsseln, zum Beispiel mit AES-GCM.',
        ),
      ],
    };
  },
};

export default aufgabe;
