import { checkPrimeSync, constants, createPrivateKey, createPublicKey, privateDecrypt, publicEncrypt, randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { bytesZuHex, bytesZuZahl, zahlZuBytes } from '../../src/crypto/bytes';
import { bezout, chinesischerRest, ggT, inversesModulo, potenzModulo, wurzel } from '../../src/crypto/modular';
import { fermatFaktoren, istPrim, pollardRho, primzahlAb } from '../../src/crypto/primzahlen';
import { faktorenAusSchluessel, passtZu, rsaEntschluesseln, rsaSchluessel, rsaVerschluesseln, textZuZahl, zahlZuText } from '../../src/crypto/rsa';
import { primzahl } from '../../src/zufall/primzahl';
import { Zufall } from '../../src/zufall/zufall';

const zahl = (bytes: number) => bytesZuZahl(new Uint8Array(randomBytes(bytes)));

describe('Zahlen und Bytes', () => {
  it('Text wird zur Zahl und zurück', () => {
    expect(textZuZahl('KW')).toBe(0x4b57n);
    expect(zahlZuText(textZuZahl('KW{A_1}'))).toBe('KW{A_1}');
    expect(zahlZuBytes(0n)).toHaveLength(0);
    expect(bytesZuHex(zahlZuBytes(0x123n))).toBe('0123');
  });
});

describe('Modulare Arithmetik mit großen Zahlen', () => {
  it('Potenzen stimmen mit dem einfachen Weg überein', () => {
    for (let b = 0n; b < 12n; b++) {
      for (let e = 0n; e < 12n; e++) expect(potenzModulo(b, e, 97n)).toBe(b ** e % 97n);
    }
    expect(potenzModulo(3n, -1n, 7n)).toBe(5n);
    expect(potenzModulo(5n, 0n, 1n)).toBe(0n);
  });

  it('Bezout, ggT und Restsatz', () => {
    for (let i = 0; i < 200; i++) {
      const [a, b] = [zahl(20) + 1n, zahl(17) + 1n];
      const { g, s, t } = bezout(a, b);
      expect(g).toBe(ggT(a, b));
      expect(a * s + b * t).toBe(g);
    }
    expect(chinesischerRest([2n, 3n, 2n], [3n, 5n, 7n])).toBe(23n);
  });

  it('Wurzeln sind exakt abgerundet', () => {
    for (let i = 0; i < 200; i++) {
      const x = zahl(1 + (i % 60));
      for (const k of [2, 3, 5]) {
        const w = wurzel(x, k);
        expect(w ** BigInt(k) <= x && (w + 1n) ** BigInt(k) > x).toBe(true);
      }
    }
    expect(() => wurzel(-1n, 2)).toThrow();
  });
});

describe('Primzahlen', () => {
  it('Test wie in Node, klein und groß', () => {
    for (let n = 0n; n < 3000n; n++) expect(istPrim(n), String(n)).toBe(checkPrimeSync(n));
    for (let i = 0; i < 300; i++) {
      const n = zahl(16) | 1n;
      expect(istPrim(n), String(n)).toBe(checkPrimeSync(n));
    }
    expect(istPrim(primzahlAb(zahl(32)))).toBe(true);
    // Pseudoprimzahl zu den Basen 2, 3, 5 und 7
    expect(istPrim(3215031751n)).toBe(false);
  });

  it('Primzahlen aus dem Seed haben die gewünschte Länge', () => {
    const z = new Zufall('prim');
    for (const bits of [16, 32, 100, 256]) {
      const p = primzahl(z, bits, passtZu(3n));
      expect(p.toString(2)).toHaveLength(bits);
      expect(checkPrimeSync(p)).toBe(true);
      expect(p % 3n).toBe(2n);
    }
  });
});

describe('Zerlegen', () => {
  const z = new Zufall('zerlegen');
  it('Pollards Rho', () => {
    expect(pollardRho(91n) * (91n / pollardRho(91n))).toBe(91n);
    for (let i = 0; i < 20; i++) {
      const [p, q] = [primzahl(z, 26), primzahl(z, 26)];
      if (p !== q) expect([p, q]).toContain(pollardRho(p * q));
    }
  });
  it('Fermat', () => {
    const p = primzahl(z, 200);
    const q = primzahlAb(p + (1n << 99n));
    const { a, b } = fermatFaktoren(p * q, 5000)!;
    expect([a - b, a + b]).toEqual([p, q]);
    expect(fermatFaktoren(3n * primzahl(z, 100), 50)).toBeNull();
  });
});

describe('RSA', () => {
  const z = new Zufall('rsa');
  const [p, q] = [primzahl(z, 512, passtZu(65537n)), primzahl(z, 512, passtZu(65537n))];
  const schluessel = rsaSchluessel(p, q, 65537n);
  const b64 = (x: bigint) => Buffer.from(zahlZuBytes(x)).toString('base64url');
  const oeffentlich = { kty: 'RSA', n: b64(schluessel.n), e: b64(schluessel.e) };

  it('rechnet wie Node ohne Padding', () => {
    const block = Buffer.concat([Buffer.alloc(1), randomBytes(127)]);
    const m = bytesZuZahl(new Uint8Array(block));
    const c = rsaVerschluesseln(m, schluessel);
    const node = publicEncrypt({ key: createPublicKey({ key: oeffentlich, format: 'jwk' }), padding: constants.RSA_NO_PADDING }, block);
    expect(c).toBe(bytesZuZahl(new Uint8Array(node)));
    const geheim = {
      ...oeffentlich, d: b64(schluessel.d), p: b64(p), q: b64(q),
      dp: b64(schluessel.d % (p - 1n)), dq: b64(schluessel.d % (q - 1n)), qi: b64(inversesModulo(q, p)),
    };
    const zurueck = privateDecrypt({ key: createPrivateKey({ key: geheim, format: 'jwk' }), padding: constants.RSA_NO_PADDING }, node);
    expect(rsaEntschluesseln(c, schluessel)).toBe(m);
    expect(Buffer.compare(zurueck, block)).toBe(0);
  });

  it('lehnt zu große Nachrichten ab', () => {
    expect(() => rsaVerschluesseln(schluessel.n, schluessel)).toThrow();
  });

  it('ein Schlüsselpaar verrät die Primzahlen', () => {
    expect(faktorenAusSchluessel(schluessel).sort()).toEqual([p, q].sort());
  });
});
