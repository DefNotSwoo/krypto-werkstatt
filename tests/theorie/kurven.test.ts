import { describe, expect, it } from 'vitest';
import { addiere, allePunkte, ecdsaPruefen, ecdsaSignieren, gleich, liegtAuf, NEUTRAL, vielfaches } from '../../src/crypto/kurven';
import type { Kurve, Punkt, SignaturGruppe } from '../../src/crypto/kurven';
import { inversesModulo, mod } from '../../src/crypto/modular';
import { PUNKTE, VIELFACHE } from '../../src/theorie/themen/elliptische-kurven';
import uhr from '../../src/theorie/themen/uhr-gruppe';

const kreis = (p: bigint): Kurve => ({ p, a: 1n, d: 0n });
const KURVE: Kurve = { p: 19n, a: 1n, d: 8n };
const GRUPPE: SignaturGruppe = { kurve: KURVE, basis: [2n, 9n], q: 7n };
const gross = ([x, y]: [number, number]): Punkt => [BigInt(x), BigInt(y)];

describe('Uhr', () => {
  it('die Formel addiert Uhrzeiten', () => {
    const punkt = (stunde: number) => [Math.sin((stunde * Math.PI) / 6), Math.cos((stunde * Math.PI) / 6)];
    for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) {
      const [[x1, y1], [x2, y2], [x3, y3]] = [punkt(a), punkt(b), punkt(a + b)];
      expect(x1 * y2 + y1 * x2).toBeCloseTo(x3, 10);
      expect(y1 * y2 - x1 * x2).toBeCloseTo(y3, 10);
    }
  });

  it('Beispiel und Punktzahlen modulo p', () => {
    expect(addiere(kreis(11n), [3n, 5n], [3n, 5n])).toEqual([8n, 5n]);
    expect(addiere(kreis(11n), [3n, 5n], [8n, 5n])).toEqual(NEUTRAL);
    const tabelle = uhr.mehr![0].bloecke.find((b) => b.art === 'tabelle');
    if (tabelle?.art !== 'tabelle') throw new Error('Tabelle fehlt');
    for (const [p, anzahl] of tabelle.zeilen) expect(allePunkte(kreis(BigInt(p)))).toHaveLength(Number(anzahl));
  });
});

describe('Kurve modulo 19', () => {
  it('Punktbild und Vielfache sind vollständig und richtig', () => {
    expect(PUNKTE.map(gross)).toEqual(allePunkte(KURVE));
    expect(VIELFACHE.map(gross)).toEqual(VIELFACHE.map((_, i) => vielfaches(KURVE, BigInt(i + 1), GRUPPE.basis)));
    expect(VIELFACHE.at(-1)).toEqual([0, 1]);
  });

  it('8 ist kein Quadrat, deshalb gibt es keine Sonderfälle', () => {
    expect(Array.from({ length: 19 }, (_, x) => (x * x) % 19)).not.toContain(8);
  });

  it('mit vertauschten Vorzeichen verlässt man die Kurve, wie im Text gewarnt', () => {
    const { p, d } = KURVE;
    const vertauscht = ([x1, y1]: Punkt, [x2, y2]: Punkt): Punkt => {
      const t = mod(d * x1 * x2 * y1 * y2, p);
      return [mod((x1 * y2 + y1 * x2) * inversesModulo(1n - t, p), p), mod((y1 * y2 - x1 * x2) * inversesModulo(1n + t, p), p)];
    };
    const punkte = allePunkte(KURVE);
    const daneben = punkte.flatMap((a) => punkte.map((b) => vertauscht(a, b))).filter((q) => !liegtAuf(KURVE, q));
    expect(daneben.length).toBeGreaterThan(0);
  });

  it('der kleine Schlüsselaustausch', () => {
    const [A, B] = [2n, 3n].map((k) => vielfaches(KURVE, k, GRUPPE.basis));
    expect(gleich(vielfaches(KURVE, 2n, B), vielfaches(KURVE, 3n, A))).toBe(true);
    expect(vielfaches(KURVE, 2n, B)).toEqual([17n, 9n]);
  });
});

describe('ECDSA-Beispiel', () => {
  const vk = vielfaches(KURVE, 3n, GRUPPE.basis);

  it('Schlüssel, Signatur und Prüfung', () => {
    expect(vk).toEqual([3n, 14n]);
    expect(ecdsaSignieren(GRUPPE, 5n, 3n, 2n)).toEqual([4n, 5n]);
    expect(ecdsaPruefen(GRUPPE, 5n, [4n, 5n], vk)).toBe(true);
    expect(addiere(KURVE, vielfaches(KURVE, 1n, GRUPPE.basis), vielfaches(KURVE, 5n, vk))).toEqual([4n, 8n]);
  });

  it('zweimal dasselbe k verrät erst k, dann den Schlüssel', () => {
    const q = GRUPPE.q;
    const [r, s1] = ecdsaSignieren(GRUPPE, 5n, 3n, 2n)!;
    const [r2, s2] = ecdsaSignieren(GRUPPE, 1n, 3n, 2n)!;
    expect([r2, s2]).toEqual([4n, 3n]);
    const k = mod((5n - 1n) * inversesModulo(s1 - s2, q), q);
    expect(k).toBe(2n);
    expect(mod((s1 * k - 5n) * inversesModulo(r, q), q)).toBe(3n);
  });
});
