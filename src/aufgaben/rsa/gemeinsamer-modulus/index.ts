import { bezout, inversesModulo, potenzModulo } from '../../../crypto/modular';
import { faktorenAusSchluessel, passtZu, rsaSchluessel, rsaVerschluesseln, textZuZahl } from '../../../crypto/rsa';
import { primzahl } from '../../../zufall/primzahl';
import { neueFlag, ohneUmlaute, saetze, werkstattwort } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, text } from '../../typen';
import type { Aufgabe, Block, Stufe } from '../../typen';
import { alsDatei, bitLaenge, codeAus, JS, kurz, TEXT_ALS_ZAHL } from '../../zahlen';

interface Werte {
  stufe: Stufe;
  flag: string;
  klar: string;
  m: bigint;
  n: bigint;
  /** Bei "schwer" gehört e[0] dir und e[1] der Chefin. */
  e: [bigint, bigint];
  d: [bigint, bigint];
  c: [bigint, bigint];
}

const PRIME = [11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n, 43n, 47n, 53n, 59n, 61n, 67n, 71n, 73n, 79n];

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const flag = neueFlag(zufall);
  const klar =
    stufe === 'mittel' ? `${werkstattwort(zufall, 4, 5)}: ${flag}` : `Kennung: ${flag}. ${ohneUmlaute(saetze(zufall, 1))}`.slice(0, 60);
  const [a, b] = zufall.mische(PRIME);
  const e: [bigint, bigint] = {
    leicht: [a, b],
    mittel: [3n * a, 3n * b],
    schwer: [a * 101n, 65537n],
  }[stufe] as [bigint, bigint];
  // Bei "mittel" muss m³ noch unter n passen, deshalb ist n dort größer.
  const bits = stufe === 'mittel' ? 384 : 256;
  const passt = passtZu(e[0] * e[1]);
  const [p, q] = [primzahl(zufall, bits, passt), primzahl(zufall, bits, passt)];
  const schluessel = e.map((x) => rsaSchluessel(p, q, x));
  const m = textZuZahl(klar);
  return {
    stufe, flag, klar, m, n: p * q, e,
    d: schluessel.map((s) => s.d) as [bigint, bigint],
    c: schluessel.map((s) => rsaVerschluesseln(m, s)) as [bigint, bigint],
  };
}

const ENDE = `
console.log(alsText(m));
return alsText(m).match(/KW\\{\\w+\\}/)[0];
`;

const BEZOUT = `
const [n, e1, e2, c1, c2] = ['n', 'e1', 'e2', 'c1', 'c2'].map(zahl);

// Erweiterter Euklid: s und t mit e1·s + e2·t = g
let [g, r, s, s2] = [e1, e2, 1n, 0n];
while (r > 0n) {
  const quotient = g / r;
  [g, r, s, s2] = [r, g - quotient * r, s2, s - quotient * s2];
}
const t = (g - e1 * s) / e2;
console.log(e1 + '·' + s + ' + ' + e2 + '·' + t + ' = ' + g);

// Negative Exponenten: mit dem Inversen und positivem Exponenten rechnen.
const hoch = (c, x) => (x < 0n ? potenz(inverses(c, n), -x, n) : potenz(c, x, n));
const ergebnis = (hoch(c1, s) * hoch(c2, t)) % n; // das ist m^g
`;

const CODE: Record<Stufe, string> = {
  leicht: codeAus(JS.lesen, JS.potenz, JS.inverses, JS.text, BEZOUT, `const m = ergebnis; // g ist 1\n${ENDE}`),
  mittel: codeAus(JS.lesen, JS.potenz, JS.inverses, JS.wurzel(3), JS.text, BEZOUT, `// g ist 3, und m³ ist kleiner als n. Also hilft die gewöhnliche Kubikwurzel.\nconst m = wurzel(ergebnis);\n${ENDE}`),
  schwer: codeAus(JS.lesen, JS.potenz, JS.inverses, JS.text, `
const [n, e1, d1, e2, c2] = ['n', 'e1', 'd1', 'e2', 'c2'].map(zahl);

// e1·d1 - 1 ist ein Vielfaches von phi(n). Um e2 umzukehren, reicht das:
// Ein Inverses modulo dem Vielfachen ist auch eines modulo phi(n).
const vielfaches = e1 * d1 - 1n;
const d2 = inverses(e2, vielfaches);
const m = potenz(c2, d2, n);
`, ENDE),
};

const aufgabe: Aufgabe<Werte> = {
  id: 'gemeinsamer-modulus',
  version: 1,
  titel: 'Ein Schloss, zwei Schlüssel',
  kurz: 'RSA: Mehrere Leute teilen sich dasselbe n.',
  kategorie: 'rsa',
  reihenfolge: 4,
  vorwissen: ['Ablauf von RSA', 'Potenzgesetze', 'Erweiterter Euklid'],
  punkte: { leicht: 150, mittel: 220, schwer: 260 },
  symbol: 'M13 5a9 9 0 0 1 4 17v4h4v4h-4v4h4v5l-4 4-6-4V22a9 9 0 0 1 2-17zM13 10a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM35 5a9 9 0 0 1 2 17v17l-6 4-4-4v-5h4v-4h-4v-4h4v-4a9 9 0 0 1 4-17zM35 10a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => [
    text(`Schlüssel zu erzeugen dauert lange, also teilen sich alle in der Werkstatt dasselbe n mit ${bitLaenge(w.n)} Bit. Nur e und d sind für jede Person verschieden. Die Primzahlen kennt niemand mehr, sie wurden sofort vernichtet.`),
    text(
      {
        leicht: 'Eine Rundnachricht ging an zwei Leute, für jede mit deren eigenem e verschlüsselt. Du hast beide Fassungen abgefangen.',
        mittel: 'Nach einem Hinweis wurden die Exponenten geändert: Jetzt haben sie einen gemeinsamen Teiler, damit ein bekannter Trick nicht mehr aufgeht. Du hast wieder beide Fassungen einer kurzen Nachricht.',
        schwer: 'Du arbeitest jetzt selbst hier und hast ein eigenes Schlüsselpaar bekommen, natürlich mit demselben n. Vor dir liegt eine Nachricht an die Chefin.',
      }[w.stufe],
    ),
  ],

  ziel: (w) => [
    text(w.stufe === 'schwer' ? 'Lies die Nachricht an die Chefin. Die Flag steht darin.' : 'Finde den Klartext, ohne n zu zerlegen. Die Flag steht darin.'),
    text(TEXT_ALS_ZAHL),
  ],

  material: (w) =>
    w.stufe === 'schwer'
      ? [
          { datei: 'mein-schluessel.txt', beschreibung: 'Dein eigenes Schlüsselpaar, d1 ist dein geheimer Exponent', inhalt: alsDatei({ n: w.n, e1: w.e[0], d1: w.d[0] }) },
          { datei: 'chefin.txt', beschreibung: 'Öffentlicher Exponent der Chefin (gleiches n) und die Nachricht an sie', inhalt: alsDatei({ e2: w.e[1], c2: w.c[1] }) },
        ]
      : [
          { datei: 'schluessel.txt', beschreibung: 'Gemeinsames n und beide öffentlichen Exponenten', inhalt: alsDatei({ n: w.n, e1: w.e[0], e2: w.e[1] }) },
          { datei: 'nachrichten.txt', beschreibung: 'Dieselbe Nachricht, einmal mit e1 und einmal mit e2 verschlüsselt', inhalt: alsDatei({ c1: w.c[0], c2: w.c[1] }) },
        ],

  hinweise: (w) => {
    const ende: Block[] = [text(`Der Klartext lautet \`${w.klar}\`.`), js(CODE[w.stufe]), text(`Die Flag ist \`${w.flag}\`.`)];
    if (w.stufe === 'schwer') {
      return [
        [text('Dein e und dein d gehören zusammen, weil e · d beim Teilen durch phi(n) den Rest 1 lässt. Was weißt du also über e · d − 1?')],
        [text('e1 · d1 − 1 ist ein Vielfaches von phi(n) = (p − 1)(q − 1). Das genaue Vielfache musst du nicht kennen. Bestimme das Inverse von e2 modulo dieser Zahl: Es entschlüsselt genauso gut wie das echte d2.')],
        [text('Die Zahl, modulo der du rechnest:'), formel(`e1 · d1 − 1 = ${w.e[0] * w.d[0] - 1n}`), text(`Gesucht ist das Inverse von e2 = ${w.e[1]} dazu.`)],
        [formel(`d2 = ${inversesModulo(w.e[1], w.e[0] * w.d[0] - 1n)}`), ...ende],
      ];
    }
    const { g, s, t } = bezout(w.e[0], w.e[1]);
    return [
      [text('Du hast zwei verschiedene Potenzen derselben Zahl m, beide modulo desselben n. Was passiert mit den Exponenten, wenn du Potenzen von c1 und c2 miteinander multiplizierst?')],
      [
        text('Es gilt:'),
        formel('c1^s · c2^t = m^(e1·s + e2·t)   (mod n)'),
        text('Der erweiterte Algorithmus von Euklid findet s und t, sodass im Exponenten genau der größte gemeinsame Teiler von e1 und e2 steht. Eine der beiden Zahlen ist negativ. Dort nimmst du das modulare Inverse von c.'),
        ...(w.stufe === 'mittel' ? [text('Hier ist der ggT nicht 1. Du bekommst also nicht m selbst, sondern eine kleine Potenz von m. Überlege, ob dabei überhaupt ein Rest gebildet wurde.')] : []),
      ],
      [formel(`${w.e[0]} · (${s}) + ${w.e[1]} · (${t}) = ${g}`), text(`Berechne also c1^(${s}) · c2^(${t}) mod n.${w.stufe === 'mittel' ? ' Das ergibt m³. m hat nur ' + bitLaenge(w.m) + ' Bit, n hat ' + bitLaenge(w.n) + ' Bit.' : ''}`)],
      [text(w.stufe === 'mittel' ? 'Das Ergebnis m³ ist kleiner als n. Die gewöhnliche Kubikwurzel liefert m:' : 'Das Ergebnis ist m:'), formel(String(w.m)), ...ende],
    ];
  },

  erklaerung: (w) => {
    const { g, s, t } = bezout(w.e[0], w.e[1]);
    const [ohneInverses, mitInversem] = s > 0n ? ['c1', 'c2'] : ['c2', 'c1'];
    const schwer = w.stufe === 'schwer';
    const vielfaches = w.e[0] * w.d[0] - 1n;
    const [p, q] = schwer ? faktorenAusSchluessel({ n: w.n, e: w.e[0], d: w.d[0] }) : [1n, 1n];
    return {
      schwachstelle: [
        text('n ist hier groß genug und die Primzahlen sind gut. Gefährlich ist, dass sich mehrere Leute dasselbe n teilen.'),
        text(
          schwer
            ? 'Jedes Paar aus e und d verrät ein Vielfaches von phi(n). Wer selbst einen Schlüssel zu diesem n besitzt, kann damit die Schlüssel aller anderen berechnen und sogar n zerlegen.'
            : 'Wird dieselbe Nachricht für zwei Exponenten verschlüsselt, kann sie jeder Zuhörer aus den beiden Geheimtexten zusammensetzen. Er braucht dafür weder einen geheimen Schlüssel noch die Primzahlen.',
        ),
        ...(w.stufe === 'mittel' ? [text('Der gemeinsame Teiler 3 der Exponenten sollte das verhindern. Bei einer kurzen Nachricht ohne Padding hilft er nicht.')] : []),
      ],
      mathematik: schwer
        ? [
            text('Zu jedem Schlüsselpaar gibt es eine ganze Zahl k mit:'),
            formel('e1 · d1 − 1 = k · phi(n)'),
            text('Ist d2 das Inverse von e2 modulo k · phi(n), dann lässt e2 · d2 auch beim Teilen durch phi(n) den Rest 1. Mehr verlangt RSA nicht:'),
            formel('c2^d2 = m^(e2 · d2) = m   (mod n)'),
          ]
        : [
            text('Beide Geheimtexte sind Potenzen derselben Zahl modulo desselben n:'),
            formel('c1 = m^e1,  c2 = m^e2   (mod n)\nc1^s · c2^t = m^(e1·s + e2·t)   (mod n)'),
            text('Nach dem Satz von Bézout gibt es ganze Zahlen s und t, für die im Exponenten der ggT steht:'),
            formel(`${w.e[0]} · (${s}) + ${w.e[1]} · (${t}) = ${g}`),
          ],
      angriff: [
        ...(schwer
          ? [
              text('**Vielfaches von phi(n):** Aus dem eigenen Schlüsselpaar:'),
              formel(`e1 · d1 − 1 = ${kurz(vielfaches)}`),
              text(`**Schlüssel der Chefin:** Das Inverse von ${w.e[1]} dazu:`),
              formel(`d2 = ${kurz(inversesModulo(w.e[1], vielfaches))}`),
              text('**Entschlüsseln:**'),
              formel(`m = c2^d2 mod n = ${kurz(w.m)}`),
              text('**Zerlegen geht auch:** Aus dem Vielfachen von phi(n) findet man eine Zahl x mit x² = 1 modulo n, die weder 1 noch −1 ist. Der ggT von x − 1 und n ist dann eine der Primzahlen:'),
              formel(`p = ${kurz(p)}\nq = ${kurz(q)}`),
            ]
          : [
              text(`**Negativer Exponent:** Bei ${mitInversem} rechnet man mit dem modularen Inversen und dem positiven Exponenten, bei ${ohneInverses} direkt.`),
              formel(`c1^(${s}) mod n = ${kurz(potenzModulo(w.c[0], s, w.n))}\nc2^(${t}) mod n = ${kurz(potenzModulo(w.c[1], t, w.n))}`),
              text(`**Multiplizieren:** Das Produkt modulo n ist m^${g}${g === 1n ? ', also m selbst' : ''}:`),
              formel(`${kurz((potenzModulo(w.c[0], s, w.n) * potenzModulo(w.c[1], t, w.n)) % w.n)}`),
              ...(g === 3n
                ? [text(`**Wurzel ziehen:** m³ hat ${bitLaenge(w.m ** 3n)} Bit und ist kleiner als n mit ${bitLaenge(w.n)} Bit. Es wurde also kein Rest gebildet, und die gewöhnliche Kubikwurzel ergibt:`), formel(`m = ${kurz(w.m)}`)]
                : []),
            ]),
        text(`Klartext: \`${w.klar}\``),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'Jede Person bekommt ihr eigenes n mit eigenen Primzahlen. Schlüssel zu erzeugen dauert heute weniger als eine Sekunde.',
          'Padding mit Zufall wie bei RSA-OAEP: Dieselbe Nachricht wird dann für jeden Empfänger zu einer anderen Zahl, und das Kombinieren funktioniert nicht.',
          'Gegen den Angriff mit eigenem Schlüssel hilft Padding nicht. Ein gemeinsames n ist grundsätzlich unsicher.',
        ),
      ],
    };
  },
};

export default aufgabe;
