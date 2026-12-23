import type { MaterialMap } from '../typen';

/** Dateiinhalt mit einer Zahl je Zeile, zum Beispiel "n = 3233". */
export const alsDatei = (werte: Record<string, bigint | number>) =>
  Object.entries(werte).map(([name, zahl]) => `${name} = ${zahl}`).join('\n');

/** Liest solche Zeilen aus allen Dateien. */
export function werteLesen(material: MaterialMap): Record<string, bigint> {
  const treffer = Object.values(material).join('\n').matchAll(/^(\w+) = (\d+)$/gm);
  return Object.fromEntries(Array.from(treffer, ([, name, zahl]) => [name, BigInt(zahl)]));
}

/** Lange Zahlen gekürzt, damit Rechnungen lesbar bleiben. */
export function kurz(zahl: bigint): string {
  const z = String(zahl);
  return z.length <= 30 ? z : `${z.slice(0, 12)}…${z.slice(-8)} (${z.replace('-', '').length} Stellen)`;
}

export const bitLaenge = (zahl: bigint) => zahl.toString(2).length;

/** Bausteine für die Lösungscodes. Jede Aufgabe nimmt nur, was sie braucht. */
export const JS = {
  lesen: `
// Liest "name = zahl" aus allen Dateien. Das n am Ende einer Zahl heißt BigInt.
const alles = Object.values(material).join('\\n');
const zahl = (name) => BigInt(alles.match(new RegExp('^' + name + ' = (\\\\d+)$', 'm'))[1]);
`,
  potenz: `
// basis^exponent mod m durch Quadrieren und Multiplizieren.
function potenz(basis, exponent, m) {
  let ergebnis = 1n;
  basis %= m;
  for (; exponent > 0n; exponent >>= 1n) {
    if (exponent & 1n) ergebnis = (ergebnis * basis) % m;
    basis = (basis * basis) % m;
  }
  return ergebnis;
}
`,
  inverses: `
// Erweiterter Euklid: Zahl, die mal a den Rest 1 modulo m ergibt.
function inverses(a, m) {
  let [r0, r1, s0, s1] = [((a % m) + m) % m, m, 1n, 0n];
  while (r1 > 0n) {
    const q = r0 / r1;
    [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1];
  }
  if (r0 !== 1n) throw new Error('Kein Inverses');
  return ((s0 % m) + m) % m;
}
`,
  ggt: `
const ggt = (a, b) => (b === 0n ? a : ggt(b, a % b));
`,
  text: `
// Eine Zahl ist hier ein Text: je zwei Hex-Ziffern sind ein Zeichen.
function alsText(z) {
  let hex = z.toString(16);
  if (hex.length % 2) hex = '0' + hex;
  return hex.match(/../g).map((h) => String.fromCharCode(parseInt(h, 16))).join('');
}
`,
  wurzel: (k: 2 | 3) => `
// Ganzzahlige ${k === 2 ? 'Quadrat' : 'Kubik'}wurzel, abgerundet (Newton-Verfahren).
function wurzel(x) {
  let w = 1n << BigInt(Math.ceil((x.toString(2).length + 1) / ${k}));
  while (true) {
    const w2 = ${k === 2 ? '(w + x / w) / 2n' : '(2n * w + x / (w * w)) / 3n'};
    if (w2 >= w) return w;
    w = w2;
  }
}
`,
};

export const codeAus = (...teile: string[]) => teile.map((t) => t.trim()).join('\n\n');

/** So wird Text zur Zahl. Steht in jeder RSA-Aufgabe unter dem Ziel. */
export const TEXT_ALS_ZAHL =
  'Der Text wurde als eine große Zahl verschlüsselt: Seine Bytes hintereinander als Hex-Zahl gelesen, in Java `new BigInteger(1, bytes)`.';
