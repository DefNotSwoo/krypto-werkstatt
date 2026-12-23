import { ggT, wurzel } from '../../../crypto/modular';
import { fermatFaktoren, primzahlAb } from '../../../crypto/primzahlen';
import { passtZu, rsaSchluessel, rsaVerschluesseln, textZuZahl } from '../../../crypto/rsa';
import type { RsaSchluessel } from '../../../crypto/rsa';
import { grosseZahl, primzahl } from '../../../zufall/primzahl';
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
  c: bigint;
  /** p : q ist ungefähr u : v. Nur bei "schwer" nicht 1 : 1. */
  u: bigint;
  v: bigint;
}

const E = 65537n;
const BITS = 256;

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const flag = neueFlag(zufall);
  const klar = `${werkstattwort(zufall, 4, 6)}: ${flag}`;
  const p = primzahl(zufall, BITS, passtZu(E));
  let [u, v] = [1n, 1n];
  let nahe: bigint;
  if (stufe === 'leicht') nahe = p + 2n + BigInt(2 * zufall.ganzzahl(0, 500_000));
  else if (stufe === 'mittel') {
    // Fermat braucht (q - p)² / (8p) Schritte. Der Abstand ergibt sich daraus.
    nahe = p + wurzel(8n * p * BigInt(zufall.ganzzahl(400, 3000)), 2);
  } else {
    while (u === v || ggT(u, v) !== 1n) [u, v] = [zufall.ganzzahl(2, 9), zufall.ganzzahl(2, 9)].map(BigInt);
    nahe = (p * v) / u + grosseZahl(zufall, 100);
  }
  const q = primzahlAb(nahe, passtZu(E));
  const schluessel = rsaSchluessel(p, q, E);
  return { stufe, flag, klar, p, q, schluessel, u, v, c: rsaVerschluesseln(textZuZahl(klar), schluessel) };
}

const ENDE = `
const q = n / p;
const d = inverses(e, (p - 1n) * (q - 1n));
const klar = alsText(potenz(zahl('c'), d, n));
console.log(klar);
return klar.match(/KW\\{\\w+\\}/)[0];
`;

const CODE_DIREKT = codeAus(
  JS.lesen, JS.potenz, JS.inverses, JS.wurzel(2), JS.text,
  `
const [n, e] = [zahl('n'), zahl('e')];

// Gesucht: a und b mit n = a² - b² = (a - b)(a + b). Begonnen wird knapp über Wurzel(n).
let a = wurzel(n);
if (a * a < n) a++;
let b, schritte = 0;
while (true) {
  const rest = a * a - n;
  b = wurzel(rest);
  if (b * b === rest) break;
  a++;
  schritte++;
}
const p = a - b;
console.log('gefunden nach', schritte, 'weiteren Schritten');
`,
  ENDE,
);

const CODE_VERHAELTNIS = codeAus(
  JS.lesen, JS.potenz, JS.inverses, JS.ggt, JS.wurzel(2), JS.text,
  `
const [n, e] = [zahl('n'), zahl('e')];

// Ist p : q ungefähr u : v, dann liegen v·p und u·q nah beieinander.
// Fermat mit N = 4·u·v·n findet a = v·p + u·q und b = |v·p - u·q|.
function suchen() {
  for (let u = 1n; u <= 12n; u++) {
    for (let v = 1n; v <= 12n; v++) {
      const N = 4n * u * v * n;
      let a = wurzel(N);
      if (a * a < N) a++;
      for (let i = 0; i < 5; i++, a++) {
        const b = wurzel(a * a - N);
        const g = ggt(a + b, n);
        if (b * b === a * a - N && g > 1n && g < n) {
          console.log('Verhältnis', u, ':', v);
          return g;
        }
      }
    }
  }
}
const p = suchen();
`,
  ENDE,
);

const aufgabe: Aufgabe<Werte> = {
  id: 'fermat',
  version: 1,
  titel: 'Die Zwillingszahnräder',
  kurz: 'RSA: Zwei Primzahlen, die sich zu ähnlich sind.',
  kategorie: 'rsa',
  reihenfolge: 2,
  vorwissen: ['Das kleine Vorhängeschloss', 'Binomische Formeln'],
  punkte: { leicht: 130, mittel: 180, schwer: 270 },
  symbol:
    'M13 5h6v4l4 2 3-2 3 5-3 3v3l3 3-3 5-3-2-4 2v4h-6v-4l-4-2-3 2-3-5 3-3v-3l-3-3 3-5 3 2 4-2zM16 14a5 5 0 1 0 0 10a5 5 0 1 0 0-10zM34 25h4v3l2 1 3-1 2 4-2 2v2l2 2-2 4-3-1-2 1v3h-4v-3l-2-1-3 1-2-4 2-2v-2l-2-2 2-4 3 1 2-1zM36 32a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) =>
    ({
      leicht: [
        text(`Der Schlosser hat dazugelernt: ${bitLaenge(w.schluessel.n)} Bit, da hilft kein Durchprobieren. Primzahlen dieser Größe zu suchen ist aber mühsam. Als er eine hatte, hat er von dort aus einfach bis zur nächsten passenden weitergezählt.`),
      ],
      mittel: [
        text(`Der Schlosser zählt nicht mehr weiter, sondern legt zwischen seine zwei Primzahlen einen ordentlichen Abstand. „Über hundert Bit groß, dieser Abstand“, sagt er stolz. Die Primzahlen selbst haben ${BITS} Bit.`),
      ],
      schwer: [
        text('Die Primzahlen dürfen nicht nah beieinanderliegen, das hat sich herumgesprochen. Also denkt der Schlosser in Zahnrädern: Das zweite wird nach dem ersten gebaut, mit einer festen Übersetzung aus zwei kleinen Zahlen, und dann nur noch ein wenig verschoben. Welche Übersetzung es war, ist auf dem Typenschild nicht mehr zu lesen.'),
      ],
    })[w.stufe],

  ziel: () => [text('Zerlege n und entschlüssle die Nachricht. Die Flag steht darin.'), text(TEXT_ALS_ZAHL)],

  material: (w) => [
    { datei: 'schluessel.txt', beschreibung: 'Der öffentliche Schlüssel', inhalt: alsDatei({ n: w.schluessel.n, e: E }) },
    { datei: 'nachricht.txt', beschreibung: 'Der Geheimtext als Zahl', inhalt: alsDatei({ c: w.c }) },
  ],

  hinweise: (w) => {
    const { n } = w.schluessel;
    const ende: Block[] = [
      formel(`p = ${w.p}\nq = ${w.q}`),
      text(`Der Klartext lautet \`${w.klar}\`.`),
      js(w.stufe === 'schwer' ? CODE_VERHAELTNIS : CODE_DIREKT),
      text(`Die Flag ist \`${w.flag}\`.`),
    ];
    const fermat = [
      text('Liegt die Mitte zwischen p und q bei a und ist b der Abstand zur Mitte, dann gilt nach der dritten binomischen Formel:'),
      formel('n = (a − b)(a + b) = a² − b²'),
      text('Beginne mit a = Wurzel(n), aufgerundet. Prüfe, ob a² − n eine Quadratzahl ist. Wenn nicht, erhöhe a um 1. Dieses Verfahren stammt von Fermat.'),
    ];
    if (w.stufe === 'schwer') {
      const gross = 4n * w.u * w.v * n;
      return [
        [text('p und q sind weit auseinander, aber ihr Verhältnis ist fast genau ein einfacher Bruch u : v. Welche Vielfachen von p und q liegen dann doch wieder nah beieinander?')],
        [...fermat, text('Ist p : q ungefähr u : v, dann sind v · p und u · q fast gleich. Wende Fermat deshalb auf 4 · u · v · n an und probiere alle kleinen u und v. Der Faktor 4 sorgt dafür, dass die Mitte eine ganze Zahl ist. Zum Schluss liefert der ggT mit n die Primzahl.')],
        [text(`Das Verhältnis ist p : q = **${w.u} : ${w.v}**. Nimm also N = 4 · ${w.u} · ${w.v} · n. Schon die aufgerundete Wurzel von N passt:`), formel(`a = ${aufgerundet(gross)}`)],
        ende,
      ];
    }
    const schritte = fermatFaktoren(n, 20_000)?.schritte ?? 0;
    return [
      [text('Wenn p und q fast gleich groß sind, wo ungefähr müssen dann beide liegen? Du kennst nur ihr Produkt.')],
      fermat,
      [
        text('Die aufgerundete Wurzel von n ist:'),
        formel(String(aufgerundet(n))),
        text(schritte === 0 ? 'Damit bist du schon fertig: a² − n ist bereits eine Quadratzahl. Berechne b, dann p = a − b.' : `Von dort musst du a noch **${schritte}**-mal um 1 erhöhen. Das schafft ein Programm im Bruchteil einer Sekunde.`),
      ],
      ende,
    ];
  },

  erklaerung: (w) => {
    const { n, d } = w.schluessel;
    const { u, v } = w;
    const gross = w.stufe === 'schwer' ? 4n * u * v * n : n;
    const treffer = fermatFaktoren(gross, 20_000)!;
    const abstand = w.q > w.p ? w.q - w.p : w.p - w.q;
    return {
      schwachstelle: [
        text(`n hat ${bitLaenge(n)} Bit. Normales Durchprobieren und auch Pollards Rho scheitern daran. Der Fehler liegt woanders: Die zweite Primzahl wurde nicht unabhängig gewählt, sondern aus der ersten abgeleitet.`),
        text(
          {
            leicht: `p und q unterscheiden sich nur um ${abstand}. Damit liegt beides direkt neben der Wurzel von n, und die kann jeder berechnen.`,
            mittel: `Der Abstand hat zwar ${bitLaenge(abstand)} Bit, das klingt nach viel. Verglichen mit den ${BITS} Bit der Primzahlen ist er winzig: Sie stimmen in ungefähr der ersten Hälfte ihrer Stellen überein.`,
            schwer: `p und q stehen fast genau im Verhältnis ${u} : ${v}. Wer kleine Verhältnisse durchprobiert, hat es nach höchstens ein paar Dutzend Versuchen.`,
          }[w.stufe],
        ),
      ],
      mathematik: [
        text('Jede ungerade zusammengesetzte Zahl ist eine Differenz zweier Quadrate:'),
        formel('a = (p + q) / 2      Mitte\nb = (q − p) / 2      halber Abstand\nn = p · q = (a − b)(a + b) = a² − b²'),
        text('Die Mitte a liegt immer über Wurzel(n), und zwar umso knapper, je kleiner der Abstand ist:'),
        formel('Schritte ≈ (q − p)² / (8 · p)'),
        ...(w.stufe === 'schwer'
          ? [text('Bei einem Verhältnis u : v rechnet man mit v · p und u · q, die fast gleich sind:'), formel('4 · u · v · n = (v·p + u·q)² − (v·p − u·q)²')]
          : []),
      ],
      angriff: [
        ...(w.stufe === 'schwer' ? [text(`**Verhältnis:** Für u = ${u} und v = ${v} klappt es sofort. N = 4 · ${u} · ${v} · n.`)] : []),
        text(`**Suche:** Start bei der aufgerundeten Wurzel, danach ${treffer.schritte} ${treffer.schritte === 1 ? 'Schritt' : 'Schritte'}:`),
        tabelle(['Schritt', `a² − ${w.stufe === 'schwer' ? 'N' : 'n'}`, 'Quadratzahl?'], schrittTabelle(gross, treffer)),
        formel(`a = ${kurz(treffer.a)}\nb = ${kurz(treffer.b)}`),
        text(w.stufe === 'schwer' ? '**Primzahlen:** a + b und a − b sind Vielfache von p und q. Der ggT mit n liefert:' : '**Primzahlen:** p = a − b und q = a + b:'),
        formel(`p = ${kurz(w.p)}\nq = ${kurz(w.q)}`),
        text('**Entschlüsseln** wie der Besitzer:'),
        formel(`d = e⁻¹ mod (p − 1)(q − 1) = ${kurz(d)}\nm = c^d mod n = ${kurz(textZuZahl(w.klar))}`),
        text(`Klartext: \`${w.klar}\``),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'p und q unabhängig voneinander und zufällig wählen. Dann liegt ihr Abstand praktisch immer in der Größenordnung der Zahlen selbst.',
          'Der Standard FIPS 186-5 verlangt zusätzlich eine Prüfung: Der Abstand muss größer als 2^(Bitlänge von n / 2 − 100) sein.',
          'Schlüssel nicht selbst erzeugen, sondern mit einer geprüften Bibliothek. 2022 wurden mit genau diesem Verfahren echte Schlüssel aus Druckern geknackt.',
        ),
      ],
    };
  },
};

function aufgerundet(x: bigint): bigint {
  const w = wurzel(x, 2);
  return w * w < x ? w + 1n : w;
}

/** Die ersten zwei Versuche und der Treffer. */
function schrittTabelle(gross: bigint, treffer: { schritte: number }): string[][] {
  const start = aufgerundet(gross);
  return [...new Set([0, 1, treffer.schritte])].filter((s) => s <= treffer.schritte).map((s) => {
    const rest = (start + BigInt(s)) ** 2n - gross;
    return [String(s), kurz(rest), wurzel(rest, 2) ** 2n === rest ? 'ja' : 'nein'];
  });
}

export default aufgabe;
