import { describe, expect, it } from 'vitest';
import { formelLesen, ketteTeilen, namenIn } from '../../src/theorie/formel';
import { formelVorlesen } from '../../src/theorie/vorlesen';
import { nachrechnen, umformungPruefen } from './rechnen';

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

describe('Umbruch langer Rechnungen', () => {
  const teile = (f: string) => ketteTeilen(formelLesen(f));

  it('teilt Ketten vor jedem Gleichheitszeichen und verliert nichts', () => {
    const kette = 'x_5 = (5 · 11 + 3) mod 16 = 58 mod 16 ≈ 10';
    expect(teile(kette)).toEqual(['x_5', '= (5 · 11 + 3) mod 16', '= 58 mod 16', '≈ 10'].map(formelLesen));
  });

  it('teilt auch eine einzelne lange Gleichung', () => {
    expect(teile('0,99 · (3 · 0,82 - 2 · 0,83) = 0,88704')).toEqual(['0,99 · (3 · 0,82 - 2 · 0,83)', '= 0,88704'].map(formelLesen));
  });

  it('lässt einfache Gleichungen und Gleichheitszeichen in Klammern ganz', () => {
    for (const f of ['a = b + c', 'a + b', 'f(a = b) = c']) expect(teile(f)).toEqual([formelLesen(f)]);
  });
});

describe('Vorlesen', () => {
  it.each([
    ['x^2', 'x hoch 2'],
    ['2^{-3} = 0,125', '2 hoch minus 3 gleich 0,125'],
    ['c_i = (m_i + k_{i mod n}) mod 26', 'c Index i gleich Klammer auf m Index i plus k Index i modulo n Ende Index Klammer zu modulo 26'],
    ['x_5^2', 'x Index 5 hoch 2'],
    ['2^{n+1}', '2 hoch n plus 1 Ende hoch'],
    ['frac{1}{2}', '1 durch 2'],
    ['frac{a + b}{2}', 'Bruch a plus b durch 2 Ende Bruch'],
    ['log_2(N)', 'Logarithmus zur Basis 2 Klammer auf groß N Klammer zu'],
    ['sum_{i=1}^{n} p_i', 'Summe für i gleich 1 bis n von p Index i'],
    ['prod_{v} x', 'Produkt über v von x'],
    ['sqrt{2}', 'Wurzel aus 2'],
    ['sqrt{a + b} - 1', 'Wurzel aus a plus b Ende Wurzel minus 1'],
    ['binom{n}{k}', 'n über k'],
    ['⌈x⌉', 'aufgerundet x Ende aufgerundet'],
    ['□ (a → ♢ b)', 'immer Klammer auf a daraus folgt irgendwann b Klammer zu'],
  ])('%s', (formel, satz) => {
    expect(formelVorlesen(formelLesen(formel))).toBe(satz);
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

describe('Umformungen durch Einsetzen', () => {
  it.each([
    '2^{n+1} = 2 · 2^n',
    'n = a^2 - b^2 = (a - b) · (a + b)',
    '((m + a) + b) mod 26 = (m + (a + b)) mod 26',
    'c_1 ⊕ c_2 = (m_1 ⊕ k) ⊕ (m_2 ⊕ k) ⊕ 0 = (m_1 ⊕ m_2) ⊕ k ⊕ k',
    '2 · R - R^2 - R = R · (1 - R) ≥ 0',
  ])('%s stimmt', (f) => {
    const { geprueft, falsch } = umformungPruefen(f);
    expect(geprueft).toBe(1);
    expect(falsch).toEqual([]);
  });

  it.each(['2^{n+1} = 2^n + 1', '(a + b)^2 = a^2 + b^2', '2 · R - R^2 = R^2 + 2 · R'])('%s fällt auf', (f) => {
    expect(umformungPruefen(f).falsch).toHaveLength(1);
  });

  it('eine Festlegung ist keine Umformung', () => {
    expect(umformungPruefen('c = m + k').geprueft).toBe(0);
  });
});
