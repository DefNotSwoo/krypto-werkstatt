import { createHash, getDiffieHellman, randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { bytesZuHex, bytesZuText, bytesZuZahl, textZuBytes, zahlZuBytes } from '../../src/crypto/bytes';
import { diskreterLogarithmus, fingerabdruck, kanal, kleineTeiler, pohligHellman } from '../../src/crypto/dh';
import { potenzModulo } from '../../src/crypto/modular';
import { sha256, sha256Fortsetzen, sha256Padding } from '../../src/crypto/sha256';

describe('SHA-256 fortsetzen', () => {
  it('ergibt den Hash der verlängerten Nachricht, ohne den Anfang zu kennen', () => {
    for (let laenge = 0; laenge < 140; laenge++) {
      const [anfang, mehr] = [new Uint8Array(randomBytes(laenge)), new Uint8Array(randomBytes(laenge % 70))];
      const padding = sha256Padding(laenge);
      expect((laenge + padding.length) % 64).toBe(0);
      const node = createHash('sha256').update(anfang).update(padding).update(mehr).digest('hex');
      expect(bytesZuHex(sha256Fortsetzen(sha256(anfang), laenge + padding.length, mehr))).toBe(node);
    }
  });
});

describe('Diffie-Hellman', () => {
  it('rechnet wie Node', () => {
    const node = getDiffieHellman('modp14');
    const p = bytesZuZahl(new Uint8Array(node.getPrime()));
    const B = bytesZuZahl(new Uint8Array(node.generateKeys()));
    const a = bytesZuZahl(new Uint8Array(randomBytes(31)));
    const geheim = node.computeSecret(Buffer.from(zahlZuBytes(potenzModulo(2n, a, p))));
    expect(potenzModulo(B, a, p)).toBe(bytesZuZahl(new Uint8Array(geheim)));
  });

  it('Baby- und Riesenschritte finden jeden Exponenten', () => {
    for (let x = 0n; x < 100n; x++) {
      const y = diskreterLogarithmus(2n, potenzModulo(2n, x, 101n), 101n, 100n)!;
      expect(potenzModulo(2n, y, 101n)).toBe(potenzModulo(2n, x, 101n));
    }
    // 4 erzeugt modulo 7 nur 1, 2, 4
    expect(diskreterLogarithmus(4n, 3n, 7n, 3n)).toBeNull();
  });

  it('Pohlig-Hellman bei glattem p - 1', () => {
    const p = 2n * 3n * 5n * 7n * 11n * 13n + 1n; // 30031 = 59 · 509, also keine Primzahl
    expect(kleineTeiler(p, 1000n)).toEqual({ teiler: [59n, 509n], rest: 1n });
    const q = 2n * 3n * 5n * 7n + 1n; // 211 ist prim, 2 erzeugt alles
    const { teiler } = kleineTeiler(q - 1n, 100n);
    for (let x = 0n; x < 210n; x++) expect(pohligHellman(2n, potenzModulo(2n, x, q), q, teiler)).toBe(x);
  });

  it('der Kanal hebt sich auf und hängt von Nummer und Geheimnis ab', () => {
    const text = 'Ein Text, der länger als ein einzelner Hash mit 32 Bytes ist.';
    const geheim = kanal(5n, 1, textZuBytes(text));
    expect(bytesZuText(kanal(5n, 1, geheim))).toBe(text);
    expect(kanal(5n, 2, textZuBytes(text))).not.toEqual(geheim);
    const ersterBlock = createHash('sha256').update('5:1:0').digest('hex');
    expect(bytesZuHex(kanal(5n, 1, new Uint8Array(32)))).toBe(ersterBlock);
    expect(fingerabdruck(5n)).toBe(createHash('sha256').update('5').digest('hex').slice(0, 3));
  });
});
