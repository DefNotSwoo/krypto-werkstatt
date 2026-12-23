import { describe, expect, it } from 'vitest';
import { neuerSeed, seedPruefen } from '../src/zufall/seed';
import { Zufall } from '../src/zufall/zufall';

describe('Zufall mit Seed', () => {
  it('gleicher Seed, gleiche Folge', () => {
    const folge = (seed: string) => Array.from({ length: 100 }, ((z) => () => z.naechste())(new Zufall(seed)));
    expect(folge('abc')).toEqual(folge('abc'));
    expect(folge('abc')).not.toEqual(folge('abd'));
  });

  it('bleibt in den Grenzen und trifft alle Werte etwa gleich oft', () => {
    const z = new Zufall('verteilung');
    const anzahl = new Array<number>(6).fill(0);
    for (let i = 0; i < 60_000; i++) anzahl[z.ganzzahl(1, 6) - 1]++;
    for (const n of anzahl) expect(Math.abs(n - 10_000)).toBeLessThan(500);
  });

  it('Mischen verliert nichts', () => {
    expect(new Zufall('m').mische([1, 2, 3, 4, 5]).sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('Seed', () => {
  it('hat die Form xxxx-xxxx und besteht die eigene Prüfung', () => {
    for (let i = 0; i < 200; i++) {
      const seed = neuerSeed();
      expect(seed).toMatch(/^[a-z2-9]{4}-[a-z2-9]{4}$/);
      expect(seedPruefen(seed)).toBe(seed);
    }
  });

  it('lehnt Unbrauchbares ab', () => {
    expect(seedPruefen('  K7M2-X9QD ')).toBe('k7m2-x9qd');
    for (const s of ['', 'a|b', '<x>', 'a'.repeat(33), null]) expect(seedPruefen(s)).toBeNull();
  });
});
