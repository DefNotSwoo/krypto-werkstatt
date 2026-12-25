import { createHash, createHmac } from 'node:crypto';
import { expect, it } from 'vitest';
import type { Block } from '../../src/aufgaben/typen';
import { bytesZuHex, hexZuBytes, textZuBytes } from '../../src/crypto/bytes';
import { bezout, chinesischerRest, ggT, inversesModulo, potenzModulo } from '../../src/crypto/modular';
import { fermatFaktoren, istPrim } from '../../src/crypto/primzahlen';
import { rsaEntschluesseln, rsaSchluessel, rsaVerschluesseln } from '../../src/crypto/rsa';
import { sha256 } from '../../src/crypto/sha256';
import { xor } from '../../src/crypto/xor';
import gruppen from '../../src/theorie/themen/gruppen';
import hashfunktionen from '../../src/theorie/themen/hashfunktionen';
import mac from '../../src/theorie/themen/mac';
import modulo from '../../src/theorie/themen/modulo';
import passwoerter from '../../src/theorie/themen/passwoerter';

// Die Beispiele sind von Hand geschrieben. Hier rechnen die Krypto-Funktionen sie nach.
function tabelleIn(bloecke: Block[]) {
  const t = bloecke.find((b) => b.art === 'tabelle');
  if (t?.art !== 'tabelle') throw new Error('Tabelle fehlt');
  return t;
}
const ohneLeer = (s: string) => s.replaceAll(' ', '');

it('Modulo: Inverses, Euklid und Potenzen', () => {
  expect(inversesModulo(7n, 40n)).toBe(23n);
  expect(bezout(40n, 7n)).toEqual({ g: 1n, s: 3n, t: -17n });
  for (const [potenz, , rest] of tabelleIn(modulo.mehr![0].bloecke).zeilen) {
    const [basis, exponent] = potenz.split(' hoch ').map(BigInt);
    expect(potenzModulo(basis, exponent, 23n)).toBe(BigInt(rest));
  }
  expect(potenzModulo(5n, 13n, 23n)).toBe(21n);
});

it('RSA: p = 11, q = 17, e = 7', () => {
  const schluessel = rsaSchluessel(11n, 17n, 7n);
  expect(schluessel).toMatchObject({ n: 187n, d: 23n });
  expect(rsaVerschluesseln(42n, schluessel)).toBe(15n);
  expect(rsaEntschluesseln(15n, schluessel)).toBe(42n);
  expect(inversesModulo(5n, 48n)).toBe(29n);
});

it('Primzahlen: 2491 zerlegen, gemeinsamer Faktor, Dichte', () => {
  const { a, b, schritte } = fermatFaktoren(2491n, 10)!;
  expect([a, b, a - b, a + b]).toEqual([50n, 3n, 47n, 53n]);
  expect(schritte).toBeLessThanOrEqual(1);
  expect(ggT(2491n, 3149n)).toBe(47n);
  expect([47n, 53n, 67n].every((p) => istPrim(p))).toBe(true);
  expect(1024 * Math.LN2).toBeCloseTo(710, 0);
});

it('Chinesischer Restsatz', () => {
  expect(chinesischerRest([4n, 6n], [7n, 11n])).toBe(39n);
  expect(chinesischerRest([2n, 3n], [3n, 5n])).toBe(8n);
});

it('Hash: Tabelle, Bitunterschied und Geburtstage', () => {
  const hashes = ['KISTE 1', 'KISTE 0'].map((t) => bytesZuHex(sha256(textZuBytes(t))));
  tabelleIn(hashfunktionen.beispiel.bloecke).zeilen.forEach(([eingabe, anfang], i) => {
    expect(hashes[i]).toBe(createHash('sha256').update(eingabe).digest('hex'));
    expect(hashes[i].slice(0, 32)).toBe(ohneLeer(anfang));
  });
  const einsen = [...xor(hexZuBytes(hashes[0]), hexZuBytes(hashes[1]))].map((b) => b.toString(2).replaceAll('0', '').length);
  expect(einsen.reduce((a, b) => a + b)).toBe(128);
  const treffer = (k: number) => 1 - Array.from({ length: k }, (_, i) => 1 - i / 365).reduce((a, b) => a * b);
  expect(treffer(22)).toBeLessThan(0.5);
  expect(treffer(23)).toBeCloseTo(0.507, 3);
});

it('Passwörter: Zahlen der Tabelle', () => {
  const werte = tabelleIn(passwoerter.beispiel.bloecke).zeilen.map((z) => Number(ohneLeer(z[1])));
  expect(werte).toEqual([50_000, 50_000 * 300, 50_000 * 300 * 100_000]);
});

it('HMAC: Formel mit ipad und opad ergibt dasselbe wie Node', () => {
  const [k, m] = ['WERKSTATT', 'Tor auf'].map(textZuBytes);
  const K = new Uint8Array(64);
  K.set(k);
  const h = (...teile: Uint8Array[]) => sha256(Uint8Array.from(teile.flatMap((t) => [...t])));
  const pad = (byte: number) => K.map((b) => b ^ byte);
  const t = bytesZuHex(h(pad(0x5c), h(pad(0x36), m)));
  expect(t).toBe(createHmac('sha256', 'WERKSTATT').update('Tor auf').digest('hex'));
  const [nachricht, anfang] = tabelleIn(mac.beispiel.bloecke).zeilen[0];
  expect(nachricht).toBe('Tor auf');
  expect(t.slice(0, 16)).toBe(ohneLeer(anfang));
});

it('Gruppen: Potenzen modulo 11 und die Tabelle „Gruppe oder nicht?“', () => {
  for (const zeile of tabelleIn(gruppen.beispiel.bloecke).zeilen) {
    const basis = BigInt(zeile[0].replace('Potenz von ', ''));
    expect(zeile.slice(1).map(BigInt)).toEqual(Array.from({ length: 10 }, (_, i) => potenzModulo(basis, BigInt(i + 1), 11n)));
  }
  const istGruppe = (menge: number[], rechne: (a: number, b: number) => number) => {
    const neutral = menge.find((n) => menge.every((a) => rechne(a, n) === a && rechne(n, a) === a));
    return (
      menge.every((a) => menge.every((b) => menge.includes(rechne(a, b)))) &&
      neutral !== undefined &&
      menge.every((a) => menge.some((b) => rechne(a, b) === neutral))
    );
  };
  const bis = (von: number, n: number) => Array.from({ length: n - von + 1 }, (_, i) => von + i);
  expect(istGruppe(bis(0, 25), (a, b) => (a + b) % 26)).toBe(true);
  expect(istGruppe(bis(1, 5), (a, b) => (a * b) % 6)).toBe(false);
  expect(istGruppe([1, 5], (a, b) => (a * b) % 6)).toBe(true);
});

it('Diffie-Hellman: 2 erzeugt modulo 29 alles', () => {
  const potenzen = new Set(Array.from({ length: 28 }, (_, i) => potenzModulo(2n, BigInt(i), 29n)));
  expect(potenzen.size).toBe(28);
});
