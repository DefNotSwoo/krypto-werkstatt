import { verbinden } from './betriebsarten';
import { inversesModulo, mod, potenzModulo } from './modular';

/** Edwards-Kurve a·x² + y² = 1 + d·x²·y² modulo p. In der Grundform ist a = 1. */
export interface Kurve {
  p: bigint;
  a: bigint;
  d: bigint;
}
export type Punkt = readonly [x: bigint, y: bigint];

/** Neutrales Element, auf der Uhr steht es ganz oben. */
export const NEUTRAL: Punkt = [0n, 1n];

export const gleich = (s: Punkt, t: Punkt) => s[0] === t[0] && s[1] === t[1];

export function liegtAuf({ p, a, d }: Kurve, [x, y]: Punkt): boolean {
  return mod(a * x * x + y * y - 1n - d * x * x * y * y, p) === 0n;
}

/**
 * Addition zweier Punkte. Ist a ein Quadrat und d keins, wird kein Nenner je 0.
 * Es gibt dann keine Sonderfälle, auch nicht für gleiche Punkte.
 */
export function addiere({ p, a, d }: Kurve, [x1, y1]: Punkt, [x2, y2]: Punkt): Punkt {
  const t = mod(d * x1 * x2 * y1 * y2, p);
  return [
    mod((x1 * y2 + y1 * x2) * inversesModulo(1n + t, p), p),
    mod((y1 * y2 - a * x1 * x2) * inversesModulo(1n - t, p), p),
  ];
}

/** [k] ⋆ P durch Verdoppeln und Addieren, wie beim schnellen Potenzieren. */
export function vielfaches(kurve: Kurve, k: bigint, punkt: Punkt): Punkt {
  let ergebnis = NEUTRAL;
  for (let q = punkt; k > 0n; k >>= 1n) {
    if (k & 1n) ergebnis = addiere(kurve, ergebnis, q);
    q = addiere(kurve, q, q);
  }
  return ergebnis;
}

/** Alle Punkte durch Probieren, nur für winzige p. */
export function allePunkte(kurve: Kurve): Punkt[] {
  const zahlen = Array.from({ length: Number(kurve.p) }, (_, i) => BigInt(i));
  return zahlen.flatMap((x) => zahlen.map((y): Punkt => [x, y])).filter((q) => liegtAuf(kurve, q));
}

/** Kurve mit Basispunkt, der q Punkte erzeugt. q ist prim. */
export interface SignaturGruppe {
  kurve: Kurve;
  basis: Punkt;
  q: bigint;
}

/** ECDSA. Das k muss für jede Signatur neu, geheim und zufällig sein. null heißt: anderes k nehmen. */
export function ecdsaSignieren({ kurve, basis, q }: SignaturGruppe, h: bigint, sk: bigint, k: bigint): [bigint, bigint] | null {
  const r = mod(vielfaches(kurve, k, basis)[0], q);
  const s = mod(inversesModulo(k, q) * (h + r * sk), q);
  return r === 0n || s === 0n ? null : [r, s];
}

export function ecdsaPruefen({ kurve, basis, q }: SignaturGruppe, h: bigint, [r, s]: [bigint, bigint], vk: Punkt): boolean {
  if (r <= 0n || r >= q || s <= 0n || s >= q) return false;
  const w = inversesModulo(s, q);
  const summe = addiere(kurve, vielfaches(kurve, mod(h * w, q), basis), vielfaches(kurve, mod(r * w, q), vk));
  return mod(summe[0], q) === r;
}

// Ed25519 nach RFC 8032. SHA-512 kommt von außen, damit hier nur die Kurve steht.
type Hash = (daten: Uint8Array) => Uint8Array;

const P = 2n ** 255n - 19n;
const bruch = (oben: bigint, unten: bigint) => mod(oben * inversesModulo(unten, P), P);
const ED: Kurve = { p: P, a: P - 1n, d: bruch(-121665n, 121666n) };
const L = 2n ** 252n + 27742317777372353535851937790883648493n;
export const ED25519: SignaturGruppe = { kurve: ED, basis: [xZu(bruch(4n, 5n), 0n)!, bruch(4n, 5n)], q: L };

/** Zu y gibt es höchstens zwei x. Welches gemeint ist, sagt das niedrigste Bit. */
function xZu(y: bigint, ungerade: bigint): bigint | null {
  const quadrat = bruch(y * y - 1n, ED.d * y * y + 1n);
  let x = potenzModulo(quadrat, (P + 3n) / 8n, P);
  if (mod(x * x - quadrat, P) !== 0n) x = mod(x * potenzModulo(2n, (P - 1n) / 4n, P), P);
  if (mod(x * x - quadrat, P) !== 0n || (x === 0n && ungerade === 1n)) return null;
  return (x & 1n) === ungerade ? x : P - x;
}

/** Bytes als Zahl, das niedrigste Byte zuerst. */
const alsZahl = (b: Uint8Array) => b.reduceRight((z, byte) => (z << 8n) | BigInt(byte), 0n);
const alsBytes = (z: bigint) => Uint8Array.from({ length: 32 }, (_, i) => Number((z >> BigInt(8 * i)) & 255n));
const kodieren = ([x, y]: Punkt) => alsBytes(y | ((x & 1n) << 255n));

function dekodieren(b: Uint8Array): Punkt | null {
  const z = alsZahl(b);
  const y = z & (2n ** 255n - 1n);
  if (y >= P) return null;
  const x = xZu(y, z >> 255n);
  return x === null ? null : [x, y];
}

/** Aus 32 zufälligen Bytes werden zwei Geheimnisse: k0 für die Kurve, k1 für die Zufallszahl r. */
function geheimnisse(startwert: Uint8Array, hash: Hash) {
  const h = hash(startwert);
  const k0 = (alsZahl(h.slice(0, 32)) & (2n ** 254n - 8n)) | 2n ** 254n;
  return { k0, k1: h.slice(32) };
}

export const ed25519Oeffentlich = (startwert: Uint8Array, hash: Hash): Uint8Array =>
  kodieren(vielfaches(ED, geheimnisse(startwert, hash).k0, ED25519.basis));

export function ed25519Signieren(startwert: Uint8Array, nachricht: Uint8Array, hash: Hash): Uint8Array {
  const { k0, k1 } = geheimnisse(startwert, hash);
  const A = ed25519Oeffentlich(startwert, hash);
  const r = alsZahl(hash(verbinden(k1, nachricht))) % L;
  const R = kodieren(vielfaches(ED, r, ED25519.basis));
  return verbinden(R, alsBytes((r + alsZahl(hash(verbinden(R, A, nachricht))) * k0) % L));
}

export function ed25519Pruefen(oeffentlich: Uint8Array, nachricht: Uint8Array, signatur: Uint8Array, hash: Hash): boolean {
  if (signatur.length !== 64) return false;
  const [A, R] = [dekodieren(oeffentlich), dekodieren(signatur.slice(0, 32))];
  const S = alsZahl(signatur.slice(32));
  if (!A || !R || S >= L) return false;
  const h = alsZahl(hash(verbinden(signatur.slice(0, 32), oeffentlich, nachricht))) % L;
  const links = vielfaches(ED, 8n * S, ED25519.basis);
  return gleich(links, addiere(ED, vielfaches(ED, 8n, R), vielfaches(ED, 8n * h, A)));
}
