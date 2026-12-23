import { ggT } from '../../../crypto/modular';
import { passtZu, rsaSchluessel, rsaVerschluesseln, textZuZahl } from '../../../crypto/rsa';
import type { RsaSchluessel } from '../../../crypto/rsa';
import { primzahl } from '../../../zufall/primzahl';
import { neueFlag, werkstattwort } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Block, Stufe } from '../../typen';
import { alsDatei, bitLaenge, codeAus, JS, kurz, TEXT_ALS_ZAHL } from '../../zahlen';

interface Werte {
  stufe: Stufe;
  flag: string;
  klar: string;
  p: bigint;
  q: bigint;
  schluessel: RsaSchluessel;
  /** Der Text in Stücken, die als Zahl kleiner als n sind. */
  stuecke: string[];
  geheim: bigint[];
  /** Nur "schwer": alle öffentlichen n, der eigene und der verwandte Index. */
  alle: bigint[];
  empfaenger: number;
  verwandter: number;
}

const E = 65537n;
const EMPFAENGER = 6;

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const flag = neueFlag(zufall);
  const klar = `${werkstattwort(zufall, 4, 6)}: ${flag}`;
  const bits = { leicht: 16, mittel: 32, schwer: 256 }[stufe];
  const neue = () => primzahl(zufall, bits, passtZu(E));
  const p = neue();
  let q = neue();
  while (q === p) q = neue();
  const schluessel = rsaSchluessel(p, q, E);

  const laenge = { leicht: 3, mittel: 7, schwer: 60 }[stufe];
  const stuecke = klar.match(new RegExp(`.{1,${laenge}}`, 'g')) ?? [];
  const geheim = stuecke.map((s) => rsaVerschluesseln(textZuZahl(s), schluessel));
  const basis = { stufe, flag, klar, p, q, schluessel, stuecke, geheim };
  if (stufe !== 'schwer') return { ...basis, alle: [], empfaenger: 0, verwandter: 0 };

  // Zwei Schlüssel teilen sich p, alle anderen haben eigene Primzahlen.
  const [empfaenger, verwandter] = zufall.mische(Array.from({ length: EMPFAENGER }, (_, i) => i));
  const alle = Array.from({ length: EMPFAENGER }, (_, i) => {
    if (i === empfaenger) return schluessel.n;
    return i === verwandter ? p * neue() : neue() * neue();
  });
  return { ...basis, alle, empfaenger, verwandter };
}

const ENDE_BLOECKE = `
// Mit p und q lässt sich der geheime Schlüssel d nachbauen.
const q = n / p;
const d = inverses(e, (p - 1n) * (q - 1n));

const klar = material['nachricht.txt'].split('\\n')
  .map((c) => alsText(potenz(BigInt(c), d, n))).join('');
console.log(klar);
return klar.match(/KW\\{\\w+\\}/)[0];
`;

const CODE: Record<Stufe, string> = {
  leicht: codeAus(
    JS.lesen, JS.potenz, JS.inverses, JS.text,
    `
const [n, e] = [zahl('n'), zahl('e')];

// n ist klein genug, um alle ungeraden Teiler zu probieren.
let p = 3n;
while (n % p !== 0n) p += 2n;
console.log('p =', p, 'q =', n / p);
`,
    ENDE_BLOECKE,
  ),
  mittel: codeAus(
    JS.lesen, JS.potenz, JS.inverses, JS.ggt, JS.text,
    `
const [n, e] = [zahl('n'), zahl('e')];

// Pollards Rho: Zwei Läufer auf derselben Folge, einer doppelt so schnell.
// Modulo p treffen sie sich nach etwa Wurzel(p) Schritten. Dann ist ihr
// Unterschied ein Vielfaches von p, und der ggT mit n verrät es.
const schritt = (x) => (x * x + 1n) % n;
let [a, b, p] = [2n, 2n, 1n];
let start = 2n;
while (p === 1n || p === n) {
  if (p === n) a = b = ++start; // beide Primzahlen zugleich getroffen: neu beginnen
  a = schritt(a);
  b = schritt(schritt(b));
  p = ggt(n, a > b ? a - b : b - a);
}
console.log('p =', p, 'q =', n / p);
`,
    ENDE_BLOECKE,
  ),
  schwer: codeAus(
    JS.lesen, JS.potenz, JS.inverses, JS.ggt, JS.text,
    `
const nummer = zahl('empfaenger');
const [n, e] = [zahl('n' + nummer), zahl('e')];

// Der Schlüssel des Empfängers gegen alle anderen. Haben zwei n eine
// Primzahl gemeinsam, ist sie der größte gemeinsame Teiler.
let p;
for (const [, name, wert] of alles.matchAll(/^(n\\d+) = (\\d+)$/gm)) {
  const g = ggt(n, BigInt(wert));
  if (g > 1n && g < n) {
    p = g;
    console.log('gemeinsame Primzahl mit', name);
  }
}

const q = n / p;
const d = inverses(e, (p - 1n) * (q - 1n));
const klar = alsText(potenz(zahl('c'), d, n));
console.log(klar);
return klar.match(/KW\\{\\w+\\}/)[0];
`,
  ),
};

const aufgabe: Aufgabe<Werte> = {
  id: 'kleines-n',
  version: 1,
  titel: 'Das kleine Vorhängeschloss',
  kurz: 'RSA: Wer n zerlegen kann, hat den Schlüssel.',
  kategorie: 'rsa',
  reihenfolge: 1,
  vorwissen: ['Primzahlen', 'Rechnen modulo n', 'Ablauf von RSA'],
  punkte: { leicht: 120, mittel: 180, schwer: 240 },
  symbol: 'M14 21v-6a10 10 0 0 1 20 0v6h5v22H9V21zM19 21h10v-6a5 5 0 0 0-10 0zM24 27a3.5 3.5 0 0 0-2 6.400V38h4v-4.600A3.500 3.500 0 0 0 24 27z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) =>
    ({
      leicht: [
        text('Für die Teeküche hat jemand ein RSA-Schloss gebaut. „Große Zahlen sind so unhandlich“, stand im Protokoll, also wurde ein handliches n gewählt. Weil lange Nachrichten nicht hineinpassen, wird der Text in Stücken zu drei Zeichen verschlüsselt.'),
      ],
      mittel: [
        text('Nach dem Vorfall in der Teeküche wurde das Schloss vergrößert. n hat jetzt doppelt so viele Bits. „Einfaches Durchprobieren dauert damit ewig“, sagt der Schlosser. Verschlüsselt wird in Stücken zu sieben Zeichen.'),
      ],
      schwer: [
        text(`Jetzt sind die Schlösser wirklich groß: ${bitLaenge(w.schluessel.n)} Bit, dafür reicht kein Heimcomputer in vernünftiger Zeit. Eine Maschine hat sie für ${EMPFAENGER} Leute hintereinander hergestellt. Sie war frisch eingeschaltet und hatte kaum Zufall gesammelt.`),
      ],
    })[w.stufe],

  ziel: (w) => [
    text(w.stufe === 'schwer' ? `Entschlüssle die Nachricht an Empfänger ${w.empfaenger + 1}. Die Flag steht darin.` : 'Entschlüssle die Nachricht. Die Flag steht darin.'),
    text(w.stufe === 'schwer' ? TEXT_ALS_ZAHL : `Jede Zeile der Nachricht ist ein Stück Text. ${TEXT_ALS_ZAHL}`),
  ],

  material: (w) =>
    w.stufe === 'schwer'
      ? [
          { datei: 'schluessel.txt', beschreibung: 'Alle öffentlichen Schlüssel, e ist überall gleich', inhalt: alsDatei({ e: E, ...Object.fromEntries(w.alle.map((n, i) => [`n${i + 1}`, n])) }) },
          { datei: 'nachricht.txt', beschreibung: 'Nummer des Empfängers und Geheimtext', inhalt: alsDatei({ empfaenger: w.empfaenger + 1, c: w.geheim[0] }) },
        ]
      : [
          { datei: 'schluessel.txt', beschreibung: 'Der öffentliche Schlüssel', inhalt: alsDatei({ n: w.schluessel.n, e: E }) },
          { datei: 'nachricht.txt', beschreibung: 'Die verschlüsselten Stücke, eines je Zeile', inhalt: w.geheim.join('\n') },
        ],

  hinweise: (w) => {
    const { n, d } = w.schluessel;
    const phi = (w.p - 1n) * (w.q - 1n);
    const ende: Block[] = [text(`Der Klartext lautet \`${w.klar}\`.`), js(CODE[w.stufe]), text(`Die Flag ist \`${w.flag}\`.`)];
    const schluesselbau = [
      text('Mit p und q kannst du alles nachrechnen, was der Besitzer beim Erzeugen gerechnet hat:'),
      formel('phi = (p − 1) · (q − 1)\nd   = Inverses von e modulo phi\nm   = c^d mod n'),
    ];
    if (w.stufe === 'schwer') {
      return [
        [text('Jedes n für sich ist zu groß zum Zerlegen. Aber du hast mehrere davon, und die Maschine hatte wenig Zufall. Was könnte zweimal vorgekommen sein?')],
        [text('Wenn zwei Schlüssel dieselbe Primzahl p benutzen, ist p ein gemeinsamer Teiler beider n. Den größten gemeinsamen Teiler findet der Algorithmus von Euklid auch bei riesigen Zahlen sofort, ganz ohne Zerlegen.'), ...schluesselbau],
        [text(`Empfänger ${w.empfaenger + 1} teilt sich eine Primzahl mit Empfänger **${w.verwandter + 1}**. Berechne den ggT von n${w.empfaenger + 1} und n${w.verwandter + 1}. Die Werkbank kann das unter „Modular rechnen“.`)],
        [text('Die gemeinsame Primzahl:'), formel(`p = ${w.p}\nq = ${w.q}`), ...ende],
      ];
    }
    return [
      [text('Der öffentliche Schlüssel enthält n, und n ist p mal q. Wie groß ist die kleinere der beiden Primzahlen höchstens?')],
      [
        text(
          w.stufe === 'leicht'
            ? 'Zerlege n durch Probieren: Teile nacheinander durch 3, 5, 7 und so weiter. Spätestens bei Wurzel(n) bist du fertig.'
            : 'Probieren geht bis etwa 4 Milliarden, das dauert. Schneller ist **Pollards Rho**: Die Folge x → x² + 1 modulo n wiederholt sich modulo p schon nach etwa Wurzel(p) Schritten. Zwei Läufer mit verschiedenem Tempo finden die Wiederholung, der ggT ihres Unterschieds mit n verrät p.',
        ),
        ...schluesselbau,
      ],
      [text(`n = ${n} hat nur ${bitLaenge(n)} Bit. Die kleinere Primzahl ist \`${w.p < w.q ? w.p : w.q}\`. Berechne jetzt q, phi und d.`)],
      [formel(`p   = ${w.p}\nq   = ${w.q}\nphi = ${phi}\nd   = ${d}`), ...ende],
    ];
  },

  erklaerung: (w) => {
    const { n, d } = w.schluessel;
    const phi = (w.p - 1n) * (w.q - 1n);
    const m = textZuZahl(w.stuecke[0]);
    return {
      schwachstelle: [
        text('Die Sicherheit von RSA hängt daran, dass niemand n in p und q zerlegen kann. Wer die Primzahlen kennt, berechnet den geheimen Schlüssel genauso wie der Besitzer.'),
        text(
          {
            leicht: `Dieses n hat nur ${bitLaenge(n)} Bit. Die kleinere Primzahl liegt unter 65 536 und ist sofort gefunden.`,
            mittel: `Dieses n hat ${bitLaenge(n)} Bit. Die kleinere Primzahl liegt unter 2^32. Durchprobieren wäre lästig, aber Pollards Rho braucht nur in der Größenordnung von 2^16 = 65 536 Schritten.`,
            schwer: 'Hier ist n groß genug für diese Angriffe. Aber zwei Schlüssel benutzen dieselbe Primzahl, weil die Maschine zu wenig Zufall hatte. 2012 fanden Forscher auf diese Weise die geheimen Schlüssel von Zehntausenden Geräten im Internet, vor allem Routern.',
          }[w.stufe],
        ),
      ],
      mathematik: [
        text('So entsteht ein RSA-Schlüssel:'),
        formel(`n   = p · q\nphi = (p − 1)(q − 1)\nd   = e⁻¹ mod phi\n\nc = m^e mod n     verschlüsseln\nm = c^d mod n     entschlüsseln`),
        text('Es klappt, weil e · d bei der Teilung durch phi den Rest 1 lässt und nach dem Satz von Euler m^phi mod n = 1 ist, wenn m und n teilerfremd sind.'),
        ...(w.stufe === 'schwer'
          ? [text('Bei zwei Schlüsseln mit gemeinsamem p gilt:'), formel(`n${w.empfaenger + 1} = p · q\nn${w.verwandter + 1} = p · q'\nggT(n${w.empfaenger + 1}, n${w.verwandter + 1}) = p`), text('Der Algorithmus von Euklid braucht dafür nur einige Hundert Divisionen.')]
          : []),
      ],
      angriff: [
        ...(w.stufe === 'schwer'
          ? [
              text(`**Vergleichen:** Der ggT von n${w.empfaenger + 1} mit den anderen Schlüsseln:`),
              tabelle(['Vergleich mit', 'ggT'], w.alle.map((x, i) => [i, x] as const).filter(([i]) => i !== w.empfaenger).map(([i, x]) => [`n${i + 1}`, kurz(ggT(x, n))])),
            ]
          : [text(`**Zerlegen:** ${n} = ${w.p} · ${w.q}`)]),
        text('**Schlüssel nachbauen:**'),
        formel(`p   = ${kurz(w.p)}\nq   = ${kurz(w.q)}\nphi = ${kurz(phi)}\nd   = ${kurz(d)}`),
        text(`**Entschlüsseln**, hier ${w.stufe === 'schwer' ? 'die ganze Nachricht' : 'das erste Stück'}:`),
        formel(`c = ${kurz(w.geheim[0])}\nm = c^d mod n = ${kurz(m)}\n  = ${m.toString(16)} (Hex)\n  = "${w.stuecke[0]}"`),
        text(`Klartext: \`${w.klar}\``),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'n braucht heute mindestens 2048 Bit, für lange Haltbarkeit eher 3072 oder mehr. Der Rekord im Zerlegen allgemeiner RSA-Zahlen lag 2020 bei 829 Bit.',
          'Primzahlen immer mit einem kryptografisch sicheren Zufallsgenerator erzeugen, der genug Zufall gesammelt hat. Fertige Bibliotheken machen das richtig.',
          'Texte nie in kleinen Stücken direkt mit RSA verschlüsseln. Üblich ist, mit RSA-OAEP nur einen zufälligen AES-Schlüssel zu schützen. Neue Systeme nehmen oft gleich elliptische Kurven.',
        ),
      ],
    };
  },
};

export default aufgabe;
