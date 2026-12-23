import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { Aes, gfMal } from '../../src/crypto/aes';
import {
  auffuellen, cbcEntschluesseln, cbcVerschluesseln, ecbEntschluesseln, ecbVerschluesseln, hatDoppelteBloecke,
  paddingEntfernen,
} from '../../src/crypto/betriebsarten';
import { bytesZuHex, hexZuBytes } from '../../src/crypto/bytes';

const zufall = (n: number) => new Uint8Array(randomBytes(n));

describe('AES', () => {
  it('Beispiel aus FIPS 197, Anhang C.1', () => {
    const aes = new Aes(hexZuBytes('000102030405060708090a0b0c0d0e0f'));
    const klar = hexZuBytes('00112233445566778899aabbccddeeff');
    expect(bytesZuHex(aes.verschluesseln(klar))).toBe('69c4e0d86a7b0430d8cdb78070b4c55a');
    expect(aes.entschluesseln(aes.verschluesseln(klar))).toEqual(klar);
    expect(gfMal(0x57, 0x83)).toBe(0xc1);
  });

  it.each([16, 24, 32])('ECB und CBC wie Node crypto, Schlüssel mit %i Bytes', (n) => {
    for (let i = 0; i < 100; i++) {
      const [schluessel, iv, daten] = [zufall(n), zufall(16), zufall(i)];
      const aes = new Aes(schluessel);
      for (const [art, geheim, zurueck] of [
        ['ecb', ecbVerschluesseln(aes, auffuellen(daten)), (g: Uint8Array) => ecbEntschluesseln(aes, g)],
        ['cbc', cbcVerschluesseln(aes, iv, auffuellen(daten)), (g: Uint8Array) => cbcEntschluesseln(aes, iv, g)],
      ] as const) {
        const node = createCipheriv(`aes-${n * 8}-${art}`, schluessel, art === 'ecb' ? null : iv);
        expect(bytesZuHex(geheim)).toBe(node.update(daten, undefined, 'hex') + node.final('hex'));
        expect(paddingEntfernen(zurueck(geheim))).toEqual(daten);
      }
    }
  });

  it('lehnt andere Schlüssellängen ab', () => {
    expect(() => new Aes(new Uint8Array(15))).toThrow();
  });
});

describe('Padding', () => {
  it('entscheidet wie Node, auch bei kaputtem Geheimtext', () => {
    const schluessel = zufall(16);
    const aes = new Aes(schluessel);
    const iv = new Uint8Array(16);
    const ende = zufall(16);
    let gueltig = 0;
    for (let i = 0; i < 512; i++) {
      const geheim = new Uint8Array(32);
      geheim.set(zufall(14));
      geheim[14] = i >> 8;
      geheim[15] = i & 0xff;
      geheim.set(ende, 16);
      const node = createDecipheriv('aes-128-cbc', schluessel, iv);
      let ok = true;
      try {
        node.update(geheim);
        node.final();
      } catch {
        ok = false;
      }
      expect(paddingEntfernen(cbcEntschluesseln(aes, iv, geheim)) !== null).toBe(ok);
      if (ok) gueltig++;
    }
    expect(gueltig).toBeGreaterThan(0);
  });

  it('Grenzfälle', () => {
    expect(auffuellen(new Uint8Array(16))).toHaveLength(32);
    expect(paddingEntfernen(new Uint8Array(0))).toBeNull();
    expect(paddingEntfernen(new Uint8Array(16))).toBeNull();
    expect(paddingEntfernen(new Uint8Array(16).fill(17))).toBeNull();
    expect(paddingEntfernen(new Uint8Array(16).fill(16))).toEqual(new Uint8Array(0));
  });

  it('doppelte Blöcke verraten ECB', () => {
    const aes = new Aes(zufall(16));
    expect(hatDoppelteBloecke(ecbVerschluesseln(aes, new Uint8Array(32)))).toBe(true);
    expect(hatDoppelteBloecke(cbcVerschluesseln(aes, zufall(16), new Uint8Array(32)))).toBe(false);
  });
});
