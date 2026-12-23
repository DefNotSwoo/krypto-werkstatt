import { describe, expect, it } from 'vitest';
import transposition from '../../src/aufgaben/klassisch/transposition';
import { jederNte, koinzidenzindex } from '../../src/crypto/statistik';
import { ALPHABET, schluesselalphabet, substitutionEntschluesseln, substitutionVerschluesseln } from '../../src/crypto/substitution';
import { transponiere, transponiereZurueck } from '../../src/crypto/transposition';
import { vigenereEntschluesseln, vigenereVerschluesseln } from '../../src/crypto/vigenere';
import { saetze } from '../../src/zufall/texte';
import { Zufall } from '../../src/zufall/zufall';

describe('Klassische Chiffren', () => {
  it('Substitution: Schlüsselalphabet, Umkehrung, Groß- und Kleinschreibung', () => {
    expect(schluesselalphabet('HAMMER')).toBe('HAMERBCDFGIJKLNOPQSTUVWXYZ');
    expect(substitutionVerschluesseln('Abc, 1!', schluesselalphabet('HAMMER'))).toBe('Ham, 1!');
    const z = new Zufall('s');
    for (let i = 0; i < 50; i++) {
      const schluessel = z.mische([...ALPHABET]).join('');
      const text = saetze(z, 2);
      expect(substitutionEntschluesseln(substitutionVerschluesseln(text, schluessel), schluessel)).toBe(text);
    }
  });

  it('Vigenère: bekanntes Lehrbuchbeispiel, Leerzeichen verbrauchen keinen Schlüssel', () => {
    expect(vigenereVerschluesseln('ATTACKATDAWN', 'LEMON')).toBe('LXFOPVEFRNHR');
    expect(vigenereVerschluesseln('attack at dawn', 'LEMON')).toBe('lxfopv ef rnhr');
    expect(vigenereEntschluesseln('lxfopv ef rnhr', 'LEMON')).toBe('attack at dawn');
  });

  it('Transposition: von Hand gerechnetes Beispiel und Umkehrung bei jeder Restlänge', () => {
    // A B C      Spalten in der Reihenfolge 3, 1, 2 lesen: C, AD, BE
    // D E
    expect(transponiere('ABCDE', [2, 0, 1])).toBe('CADBE');
    const z = new Zufall('t');
    for (let laenge = 0; laenge < 40; laenge++) {
      for (let breite = 1; breite <= 10; breite++) {
        const text = Array.from({ length: laenge }, () => z.wahl([...ALPHABET])).join('');
        const reihenfolge = z.mische(Array.from({ length: breite }, (_, i) => i));
        expect(transponiereZurueck(transponiere(text, reihenfolge), reihenfolge)).toBe(text);
      }
    }
  });

  it('Koinzidenzindex und Spaltenauswahl', () => {
    expect(koinzidenzindex('AAAA')).toBe(1);
    expect(koinzidenzindex(ALPHABET)).toBe(0);
    expect(koinzidenzindex('')).toBe(0);
    expect(jederNte('AB CD-EF', 3, 1)).toBe('BE');
  });
});

it('Spaltentransposition: Regal voll bei "leicht", sonst nie, wie in der Geschichte', () => {
  for (const stufe of ['leicht', 'mittel', 'schwer'] as const) {
    for (let i = 0; i < 200; i++) {
      const w = transposition.erzeuge(new Zufall(`regal-${i}`), stufe) as { klar: string; reihenfolge: number[] };
      expect(w.klar.length % w.reihenfolge.length === 0).toBe(stufe === 'leicht');
    }
  }
});
