import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, randomBytes, sign, verify } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  addiere, allePunkte, ecdsaPruefen, ecdsaSignieren, ED25519, ed25519Oeffentlich, ed25519Pruefen, ed25519Signieren, gleich, liegtAuf,
  NEUTRAL, vielfaches,
} from '../../src/crypto/kurven';
import type { Kurve, SignaturGruppe } from '../../src/crypto/kurven';

const KLEIN: Kurve = { p: 19n, a: 1n, d: 8n };
const GRUPPE: SignaturGruppe = { kurve: KLEIN, basis: [2n, 9n], q: 7n };

describe('kleine Edwards-Kurve', () => {
  const punkte = allePunkte(KLEIN);

  it('ist eine Gruppe: abgeschlossen, assoziativ, mit neutralem Element und Inversen', () => {
    expect(punkte).toHaveLength(28);
    for (const a of punkte) {
      expect(addiere(KLEIN, a, NEUTRAL)).toEqual(a);
      expect(addiere(KLEIN, a, [(19n - a[0]) % 19n, a[1]])).toEqual(NEUTRAL);
      for (const b of punkte) {
        const ab = addiere(KLEIN, a, b);
        expect(liegtAuf(KLEIN, ab)).toBe(true);
        for (const c of punkte) expect(gleich(addiere(KLEIN, ab, c), addiere(KLEIN, a, addiere(KLEIN, b, c)))).toBe(true);
      }
    }
  });

  it('schnelles Vervielfachen wie wiederholtes Addieren', () => {
    let summe = NEUTRAL;
    for (let k = 0n; k < 20n; k++) {
      expect(vielfaches(KLEIN, k, GRUPPE.basis)).toEqual(summe);
      summe = addiere(KLEIN, summe, GRUPPE.basis);
    }
    expect(vielfaches(KLEIN, 7n, GRUPPE.basis)).toEqual(NEUTRAL);
  });

  it('ECDSA: jede Signatur wird angenommen, mit dem falschen Schlüssel nur zufällig', () => {
    let fremd = 0;
    let anzahl = 0;
    for (let sk = 1n; sk < 7n; sk++) for (let k = 1n; k < 7n; k++) for (let h = 0n; h < 7n; h++) {
      const signatur = ecdsaSignieren(GRUPPE, h, sk, k);
      if (!signatur) continue;
      anzahl++;
      expect(ecdsaPruefen(GRUPPE, h, signatur, vielfaches(KLEIN, sk, GRUPPE.basis))).toBe(true);
      if (ecdsaPruefen(GRUPPE, h, signatur, vielfaches(KLEIN, (sk % 6n) + 1n, GRUPPE.basis))) fremd++;
    }
    expect(anzahl).toBeGreaterThan(100);
    expect(fremd).toBeLessThan(anzahl / 2);
  });
});

describe('ECDSA auf einer großen Kurve', () => {
  it('lehnt falsche Nachrichten, Schlüssel und Signaturen ab', () => {
    const zahl = () => (BigInt(`0x${randomBytes(40).toString('hex')}`) % (ED25519.q - 1n)) + 1n;
    const [sk, k, h] = [zahl(), zahl(), zahl()];
    const vk = vielfaches(ED25519.kurve, sk, ED25519.basis);
    const [r, s] = ecdsaSignieren(ED25519, h, sk, k)!;
    expect(ecdsaPruefen(ED25519, h, [r, s], vk)).toBe(true);
    expect(ecdsaPruefen(ED25519, h + 1n, [r, s], vk)).toBe(false);
    expect(ecdsaPruefen(ED25519, h, [r, s + 1n], vk)).toBe(false);
    expect(ecdsaPruefen(ED25519, h, [0n, s], vk)).toBe(false);
    expect(ecdsaPruefen(ED25519, h, [r, s], vielfaches(ED25519.kurve, sk + 1n, ED25519.basis))).toBe(false);
  });
});

describe('Ed25519 im Vergleich mit Node', () => {
  const sha512 = (b: Uint8Array) => new Uint8Array(createHash('sha512').update(b).digest());
  const VORSPANN = Buffer.from('302e020100300506032b657004220420', 'hex');

  it('der Basispunkt liegt auf der Kurve und erzeugt q Punkte', () => {
    expect(liegtAuf(ED25519.kurve, ED25519.basis)).toBe(true);
    expect(vielfaches(ED25519.kurve, ED25519.q, ED25519.basis)).toEqual(NEUTRAL);
  });

  it('gleiche Schlüssel, gleiche Signaturen, gegenseitig gültig', () => {
    for (const laenge of [0, 1, 64, 200]) {
      const startwert = new Uint8Array(randomBytes(32));
      const nachricht = new Uint8Array(randomBytes(laenge));
      const privat = createPrivateKey({ key: Buffer.concat([VORSPANN, startwert]), format: 'der', type: 'pkcs8' });
      const oeffentlich = new Uint8Array(createPublicKey(privat).export({ format: 'der', type: 'spki' }).subarray(-32));
      const signatur = new Uint8Array(sign(null, nachricht, privat));
      expect(ed25519Oeffentlich(startwert, sha512)).toEqual(oeffentlich);
      expect(ed25519Signieren(startwert, nachricht, sha512)).toEqual(signatur);
      expect(ed25519Pruefen(oeffentlich, nachricht, signatur, sha512)).toBe(true);
      expect(verify(null, nachricht, createPublicKey(privat), ed25519Signieren(startwert, nachricht, sha512))).toBe(true);
    }
  });

  it('lehnt veränderte Nachrichten und Signaturen ab', () => {
    const { privateKey, publicKey } = generateKeyPairSync('ed25519');
    const oeffentlich = new Uint8Array(publicKey.export({ format: 'der', type: 'spki' }).subarray(-32));
    const signatur = new Uint8Array(sign(null, Buffer.from('Tor auf'), privateKey));
    const text = (t: string) => new TextEncoder().encode(t);
    expect(ed25519Pruefen(oeffentlich, text('Tor auf'), signatur, sha512)).toBe(true);
    expect(ed25519Pruefen(oeffentlich, text('Tor zu'), signatur, sha512)).toBe(false);
    for (const i of [0, 31, 32, 63]) {
      expect(ed25519Pruefen(oeffentlich, text('Tor auf'), signatur.map((b, j) => (j === i ? b ^ 1 : b)), sha512)).toBe(false);
    }
    expect(ed25519Pruefen(oeffentlich, text('Tor auf'), signatur.slice(1), sha512)).toBe(false);
  });
});
