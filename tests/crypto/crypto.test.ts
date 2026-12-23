import { createHash, randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  base64ZuBytes, binaerZuBytes, bytesZuBase64, bytesZuBinaer, bytesZuHex, bytesZuText, hexZuBytes, textZuBytes,
} from '../../src/crypto/bytes';
import { caesar, caesarJeZeile, mod } from '../../src/crypto/caesar';
import { sha256 } from '../../src/crypto/sha256';
import { DEUTSCH_PROZENT, deutschWert } from '../../src/crypto/statistik';
import { xor, xorEinByte } from '../../src/crypto/xor';

const LAENGEN = Array.from({ length: 200 }, (_, i) => i);

describe('Umwandlungen im Vergleich mit Node', () => {
  it.each(LAENGEN)('%i Bytes', (laenge) => {
    const daten = randomBytes(laenge);
    const bytes = new Uint8Array(daten);
    expect(bytesZuHex(bytes)).toBe(daten.toString('hex'));
    expect(bytesZuBase64(bytes)).toBe(daten.toString('base64'));
    expect(hexZuBytes(daten.toString('hex'))).toEqual(bytes);
    expect(base64ZuBytes(daten.toString('base64'))).toEqual(bytes);
    expect(binaerZuBytes(bytesZuBinaer(bytes))).toEqual(bytes);
  });

  it('Text mit Umlauten übersteht Hin- und Rückweg', () => {
    expect(bytesZuText(textZuBytes('Schlüssel für Öl 🔧'))).toBe('Schlüssel für Öl 🔧');
  });

  it('meldet ungültige Eingaben', () => {
    expect(() => hexZuBytes('abc')).toThrow();
    expect(() => hexZuBytes('zz')).toThrow();
    expect(() => base64ZuBytes('ab$=')).toThrow();
    expect(() => base64ZuBytes('abc')).toThrow();
    expect(() => binaerZuBytes('0101')).toThrow();
  });
});

describe('SHA-256', () => {
  // 0 bis 199 Bytes deckt alle Grenzfälle beim Auffüllen ab (55, 56, 64, …).
  it.each(LAENGEN)('stimmt bei %i Bytes mit Node überein', (laenge) => {
    const daten = randomBytes(laenge);
    expect(bytesZuHex(sha256(new Uint8Array(daten)))).toBe(createHash('sha256').update(daten).digest('hex'));
  });
});

describe('XOR und Caesar', () => {
  it('XOR hebt sich selbst auf', () => {
    const daten = new Uint8Array(randomBytes(50));
    const schluessel = new Uint8Array(randomBytes(7));
    expect(xor(xor(daten, schluessel), schluessel)).toEqual(daten);
    expect(xor(daten, Uint8Array.of(0x5a))).toEqual(xorEinByte(daten, 0x5a));
  });

  it('Caesar verschiebt nur Buchstaben und lässt sich umkehren', () => {
    expect(caesar('Xyz, 12!', 3)).toBe('Abc, 12!');
    for (let k = -30; k <= 30; k++) expect(caesar(caesar('Werkstatt XYZ', k), -k)).toBe('Werkstatt XYZ');
    expect(caesarJeZeile(['A', 'A', 'A'], 1, 2)).toEqual(['B', 'D', 'F']);
    expect(mod(-1, 26)).toBe(25);
  });

  it('die Statistik erkennt Deutsch', () => {
    expect(DEUTSCH_PROZENT.reduce((a, b) => a + b)).toBeCloseTo(100, 0);
    expect(deutschWert('DIE MEISTERIN REPARIERT')).toBeGreaterThan(deutschWert('GLH PHLVWHULQ UHSDULHUW'));
  });
});
