import { describe, expect, it } from 'vitest';
import { formelLesen, namenIn } from '../../src/theorie/formel';
import { nachrechnen } from './rechnen';

describe('Schreibweise für Formeln', () => {
  it('erkennt Zahlen, Variablen, Wörter und Indizes', () => {
    expect(formelLesen('c_i = 0,5')).toEqual({
      art: 'zeile',
      teile: [
        { art: 'index', basis: { art: 'name', text: 'c' }, unten: { art: 'name', text: 'i' } },
        { art: 'op', text: '=' },
        { art: 'zahl', text: '0,5' },
      ],
    });
    expect(namenIn(formelLesen('H(p) = sum_{i=1}^{n} p_i · log_2 frac{1}{sqrt{q}}'))).toEqual(
      ['H', 'p', 'i', 'n', 'p', 'i', 'log', 'q'],
    );
  });

  it.each(['(a', 'a)', 'frac{a}', 'x_', '{a}', 'a^2^3', 'sqrt{}'])('lehnt %s ab', (f) => {
    expect(() => formelLesen(f)).toThrow('Formel');
  });
});

describe('Nachrechnen', () => {
  it.each([
    '(22 + 5) mod 26 = 27 mod 26 = 1',
    '(1 - 5) mod 26 = 22',
    'E(22) = (22 + 5) mod 26 = 1',
    '2 + 3 · 4 - 1 = 13',
    '20 - 5 - 5 = 10',
    '100 / 5 / 2 = 10',
    '60^43 mod 77 = 4',
    '7 · 43 ≡ 1 mod 60',
    'log_2(26!) ≈ 88,4',
    'frac{30 · 29}{2} = 435',
    'sqrt{2} ≈ 1,41',
    '2^{-3} = 0,125',
    '⌈log_2(240)⌉ = 8',
    '1011_2 ⊕ 0110_2 = 1101_2',
    'ggT(84, 30) = 6',
    'binom{10}{3} = 120',
    'exp(-0,02) ≈ 0,9802',
    '"4B"_16 ⊕ "2A"_16 = "61"_16 = 97',
  ])('%s stimmt', (f) => {
    const { geprueft, falsch } = nachrechnen(f);
    expect(geprueft).toBeGreaterThan(0);
    expect(falsch).toEqual([]);
  });

  it.each(['(22 + 5) mod 26 = 2', 'x = 3 = 4', '7 · 43 ≡ 2 mod 60', 'log_2(26!) ≈ 88,3', '2^128 ≈ 3 · 10^38', '1 / 3 = 0,33', '1011_2 ⊕ 0110_2 = 1100_2'])(
    '%s fällt auf',
    (f) => expect(nachrechnen(f).falsch).toHaveLength(1),
  );

  it('lässt Formeln mit Variablen in Ruhe', () => {
    expect(nachrechnen('c = (m + k) mod 26')).toEqual({ geprueft: 0, falsch: [] });
  });
});
