import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { bytesZuText, textZuBytes } from '../../src/crypto/bytes';
import { JavaRandom, javaZustandFinden, Lcg, lcgParameter } from '../../src/crypto/lcg';
import { inversesModulo, mod } from '../../src/crypto/modular';
import { bitAbstand, periode, wiederholtenXorKnacken } from '../../src/crypto/wiederholterXor';
import { xor, xorPaar } from '../../src/crypto/xor';

const TEXT = `Wer abends die Halle verlaesst, schaltet zuerst die Maschinen und danach das Licht aus. Das Werkzeug
kommt gereinigt an seinen Platz zurueck, damit am naechsten Morgen niemand suchen muss. Offene Fenster werden
geschlossen, und der Schluessel wandert in den kleinen Kasten neben der Tuer. Wer etwas zerbricht, sagt es gleich.`;

describe('Wiederholter XOR-Schlüssel', () => {
  it('Bit-Abstand zählt verschiedene Bits', () => {
    expect(bitAbstand(Uint8Array.of(0, 0xff), 1)).toBe(8);
    expect(bitAbstand(Uint8Array.of(1, 2, 1, 2), 2)).toBe(0);
  });

  it('findet zufällige Schlüssel ohne Wissen über ihre Länge', () => {
    for (let laenge = 2; laenge <= 9; laenge++) {
      const schluessel = new Uint8Array(randomBytes(laenge));
      const klar = xor(xor(textZuBytes(TEXT), schluessel), wiederholtenXorKnacken(xor(textZuBytes(TEXT), schluessel)));
      expect(bytesZuText(klar)).toBe(TEXT);
    }
  });

  it('bestimmt die Periode', () => {
    expect(periode(textZuBytes('abcabcab'))).toBe(3);
    expect(periode(textZuBytes('aaaa'))).toBe(1);
    expect(periode(textZuBytes('abcd'))).toBe(4);
  });

  it('xorPaar endet mit der kürzeren Folge', () => {
    expect(xorPaar(Uint8Array.of(1, 2, 3), Uint8Array.of(1, 1))).toEqual(Uint8Array.of(0, 3));
  });
});

describe('Modulare Arithmetik', () => {
  it('Inverses mal Zahl ergibt 1', () => {
    for (const m of [2147483647n, 97n, 2n ** 61n - 1n]) {
      for (let i = 0; i < 200; i++) {
        const a = 1n + (randomBytes(16).readBigUInt64BE() % (m - 1n));
        expect(mod(a * inversesModulo(a, m), m)).toBe(1n);
      }
    }
    expect(inversesModulo(-3n, 7n)).toBe(2n);
  });

  it('meldet fehlende Inverse', () => {
    expect(() => inversesModulo(6n, 9n)).toThrow();
    expect(() => inversesModulo(0n, 7n)).toThrow();
  });
});

describe('Vorhersagbarer Zufall', () => {
  it('drei Ausgaben verraten a und c', () => {
    const m = 2147483647n;
    const g = new Lcg(1103515245n, 12345n, m, 42n);
    expect(lcgParameter(g.naechste(), g.naechste(), g.naechste(), m)).toEqual({ a: 1103515245n, c: 12345n });
  });

  it('rechnet wie java.util.Random (bekannte Werte für Seed 42)', () => {
    const r = JavaRandom.ausSeed(42n);
    expect([r.nextInt(), r.nextInt(), r.nextInt(), r.nextInt()]).toEqual([-1170105035, 234785527, -1360544799, 205897768]);
  });

  it('findet den versteckten Zustand und sagt die nächste Zahl voraus', () => {
    const r = JavaRandom.ausSeed(randomBytes(8).readBigUInt64BE());
    const ausgaben = [r.nextInt(), r.nextInt(), r.nextInt()];
    const kopie = JavaRandom.ausZustand(javaZustandFinden(ausgaben)!);
    expect([kopie.nextInt(), kopie.nextInt(), kopie.nextInt()]).toEqual([ausgaben[1], ausgaben[2], r.nextInt()]);
  });
});
