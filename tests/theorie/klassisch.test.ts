import { expect, it } from 'vitest';
import { caesar } from '../../src/crypto/caesar';
import { DEUTSCH_PROZENT, koinzidenzindex } from '../../src/crypto/statistik';
import { ALPHABET, schluesselalphabet, substitutionVerschluesseln } from '../../src/crypto/substitution';
import { transponiere, transponiereZurueck } from '../../src/crypto/transposition';
import { vigenereEntschluesseln, vigenereVerschluesseln } from '../../src/crypto/vigenere';
import caesarThema from '../../src/theorie/themen/caesar';
import substitution from '../../src/theorie/themen/substitution';
import transposition from '../../src/theorie/themen/transposition';
import vigenere from '../../src/theorie/themen/vigenere';

// Die Beispiele sind von Hand geschrieben. Hier rechnen die Krypto-Funktionen sie nach.
const text = (thema: object) => JSON.stringify(thema);

it('Caesar: Tabelle und Buchstabenfolge', () => {
  const tabelle = caesarThema.beispiel.bloecke.find((b) => b.art === 'tabelle');
  if (tabelle?.art !== 'tabelle') throw new Error('Tabelle fehlt');
  expect(tabelle.zeilen.map((z) => z[0]).join('')).toBe('ZANGE');
  for (const [klar, zahl, summe, rest, geheim] of tabelle.zeilen) {
    expect(ALPHABET[Number(zahl)]).toBe(klar);
    expect(Number(summe)).toBe(Number(zahl) + 5);
    expect(ALPHABET[Number(rest)]).toBe(geheim);
    expect(caesar(klar, 5)).toBe(geheim);
  }
  expect(caesar('K', 20)).toBe('E');
});

it('Substitution: Schlüsselwort HOBEL', () => {
  const schluessel = schluesselalphabet('HOBEL');
  expect(text(substitution)).toContain([...schluessel].join(' '));
  expect(substitutionVerschluesseln('BESEN', schluessel)).toBe('OLSLM');
  expect(text(substitution)).toContain('OLSLM');
  // „hier P bis Z“ bleibt unverändert
  expect([...ALPHABET].filter((z, i) => schluessel[i] === z).join('')).toBe('PQRSTUVWXYZ');
});

it('Substitution: die häufigsten Buchstaben', () => {
  const rang = [...ALPHABET].sort((a, b) => DEUTSCH_PROZENT[ALPHABET.indexOf(b)] - DEUTSCH_PROZENT[ALPHABET.indexOf(a)]);
  expect(rang.slice(0, 6).join('')).toBe('ENISRA');
  expect(rang.slice(0, 6).map((z) => Math.round(DEUTSCH_PROZENT[ALPHABET.indexOf(z)]))).toEqual([17, 10, 8, 7, 7, 7]);
});

it('Vigenère: LAMPE mit ROT und Koinzidenzindex', () => {
  expect(vigenereVerschluesseln('LAMPE', 'ROT')).toBe('COFGS');
  expect(vigenereEntschluesseln('COFGS', 'ROT')).toBe('LAMPE');
  expect(text(vigenere)).toContain('COFGS');
  expect(koinzidenzindex('ANANAS')).toBeCloseTo(8 / 30);
  // Erwartungswert für deutschen Text: Summe der quadrierten Anteile
  expect(DEUTSCH_PROZENT.reduce((s, p) => s + (p / 100) ** 2, 0)).toBeCloseTo(0.076, 3);
});

it('Transposition: HOBELBANK in drei Spalten', () => {
  const geheim = transponiere('HOBELBANK', [1, 2, 0]);
  expect(geheim).toBe('OLNBBKHEA');
  expect(text(transposition)).toContain(geheim);
  expect('HOBELBANK'[7]).toBe('N');
  expect(transponiereZurueck(geheim, [1, 2, 0])).toBe('HOBELBANK');
  // 23 Buchstaben in 5 Spalten
  expect([0, 1, 2, 3, 4].map((s) => Math.ceil((23 - s) / 5))).toEqual([5, 5, 5, 4, 4]);
});
