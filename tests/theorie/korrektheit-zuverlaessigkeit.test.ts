import { describe, expect, it } from 'vitest';
import type { Block } from '../../src/aufgaben/typen';
import gefahren from '../../src/theorie/themen/gefahrenanalyse';
import diagnose from '../../src/theorie/themen/diagnose';
import modelChecking from '../../src/theorie/themen/model-checking';
import redundanz from '../../src/theorie/themen/redundanz';
import zusatz from '../../src/theorie/themen/redundanz-zusatz';
import temporallogik from '../../src/theorie/themen/temporallogik';
import testen from '../../src/theorie/themen/testen';
import { erfuellt, laufLesen } from './ltl';

const tabellen = (bloecke: Block[]) => bloecke.flatMap((b) => (b.art === 'tabelle' ? [b] : []));
const komma = (s: string) => Number(s.replace(',', '.'));
const quelltexte = (bloecke: Block[]) => bloecke.flatMap((b) => (b.art === 'code' ? [b.text] : []));

describe('LTL', () => {
  it.each([
    ['□a', '({a})ω', true],
    ['□a', '{a}{a}({a}{})ω', false],
    ['♢a', '{}{}{a}({})ω', true],
    ['♢a', '({})ω', false],
    ['aUb', '({a})ω', false],
    ['aUb', '{b}({})ω', true],
    ['aUb', '{a}{}{b}({})ω', false],
    ['Xa', '{}({a})ω', true],
    ['XXa', '({}{a})ω', false],
    ['□♢a→♢□a', '({a}{})ω', false],
  ] as const)('der Prüfer selbst: %s auf %s', (formel, lauf, soll) => {
    expect(erfuellt(formel, laufLesen(lauf))).toBe(soll);
  });

  it('alle Läufe der Tabelle sind richtig einsortiert', () => {
    const { zeilen } = tabellen(temporallogik.beispiel.bloecke)[0];
    expect(zeilen.length).toBeGreaterThan(5);
    for (const [formel, , ja, nein] of zeilen) {
      expect(erfuellt(formel, laufLesen(ja)), `${formel} auf ${ja}`).toBe(true);
      expect(erfuellt(formel, laufLesen(nein)), `${formel} auf ${nein}`).toBe(false);
    }
  });

  it('Übungsfrage, Umrechnen und Verneinen, über viele Läufe geprüft', () => {
    expect(erfuellt('♢(a∧b)', laufLesen('{a}{}({a, b})ω'))).toBe(true);
    const mengen = ['{}', '{a}', '{b}', '{a, b}'];
    for (const x of mengen) for (const y of mengen) for (const z of mengen) for (const w of mengen) {
      const lauf = laufLesen(`${x}${y}(${z}${w})ω`);
      expect(erfuellt('♢a', lauf)).toBe(erfuellt('(a∨¬a)Ua', lauf));
      expect(erfuellt('□a', lauf)).toBe(erfuellt('¬♢¬a', lauf));
      expect(erfuellt('¬□a', lauf)).toBe(erfuellt('♢¬a', lauf));
      // Ohne a ist □(a → ♢b) von selbst wahr
      if (erfuellt('□¬a', lauf)) expect(erfuellt('□(a→♢b)', lauf)).toBe(true);
    }
  });
});

describe('Aufzug', () => {
  /** Liest die Zeilen `:: Bedingung -> variable = wert` aus dem Promela-Text und sucht alle erreichbaren Zustände. */
  function erreichbar(quelle: string): { offen: boolean; faehrt: boolean }[] {
    const regeln = Array.from(
      quelle.matchAll(/::\s*(?:(!?)(\w+)\s*->\s*)?(\w+) = (true|false)/g),
      ([, nicht, bedingung, ziel, wert]) => ({ nicht: nicht === '!', bedingung, ziel, wert: wert === 'true' }),
    );
    expect(regeln).toHaveLength(4);
    const gesehen = new Map<string, Record<string, boolean>>();
    const offen: Record<string, boolean>[] = [{ offen: true, faehrt: false }];
    while (offen.length > 0) {
      const z = offen.pop()!;
      if (gesehen.has(JSON.stringify(z))) continue;
      gesehen.set(JSON.stringify(z), z);
      for (const r of regeln) if (!r.bedingung || z[r.bedingung] !== r.nicht) offen.push({ ...z, [r.ziel]: r.wert });
    }
    return [...gesehen.values()] as { offen: boolean; faehrt: boolean }[];
  }
  const [kaputt, repariert] = quelltexte(modelChecking.beispiel.bloecke);

  it('ohne Bedingungen gibt es ein Gegenbeispiel, mit Bedingungen nicht', () => {
    expect(erreichbar(kaputt).some((z) => z.offen && z.faehrt)).toBe(true);
    const zustaende = erreichbar(repariert);
    expect(zustaende).toHaveLength(3);
    expect(zustaende.some((z) => z.offen && z.faehrt)).toBe(false);
  });

  it('der Lauf, in dem nur die Tür auf- und zugeht, verletzt die Lebendigkeit', () => {
    const lauf = laufLesen('({o}{})ω');
    expect(erfuellt('□¬(o∧f)', lauf)).toBe(true);
    expect(erfuellt('□♢f', lauf)).toBe(false);
    expect(erfuellt('♢f', lauf)).toBe(false);
  });
});

it('Testen: die Tabelle passt zum Java-Quelltext', () => {
  // Der Rumpf ist zugleich gültiges JavaScript.
  const rumpf = quelltexte(testen.beispiel.bloecke)[0].match(/\{([\s\S]*)\}/)![1];
  const porto = new Function('gramm', rumpf) as (g: number) => number;
  const richtig = (g: number) => (g <= 0 || g > 500 ? -1 : g <= 100 ? 1 : 2);
  const { zeilen } = tabellen(testen.beispiel.bloecke)[0];
  for (const [eingabe, erwartet, geliefert] of zeilen) {
    expect(richtig(Number(eingabe))).toBe(Number(erwartet));
    expect(porto(Number(eingabe))).toBe(Number(geliefert));
  }
  expect(zeilen.filter((z) => z[1] !== z[2]).map((z) => z[0])).toEqual(['100']);
  for (const g of [50, 300, 900]) expect(porto(g)).toBe(richtig(g));
});

describe('Diagnose', () => {
  const TEILE = ['B', 'S', 'L₁', 'L₂'];
  const mengen = Array.from({ length: 16 }, (_, m) => TEILE.filter((_, i) => (m >> i) & 1));
  /** Gibt es Werte für p und q, sodass Beschreibung und Beobachtung zusammenpassen? */
  const erklaert = (defekt: string[], h1: boolean, h2: boolean, q?: boolean, ergaenzt = false) => {
    const heil = (t: string) => !defekt.includes(t);
    const folgt = (x: boolean, y: boolean) => !x || y;
    return [false, true].some((p) =>
      (q === undefined ? [false, true] : [q]).some(
        (strom) =>
          folgt(heil('B'), p) &&
          folgt(p && heil('S'), strom) &&
          folgt(strom && heil('L₁'), h1) &&
          folgt(strom && heil('L₂'), h2) &&
          (!ergaenzt || (folgt(h1, strom) && folgt(h2, strom) && folgt(strom, p))),
      ),
    );
  };
  const minimale = (...beobachtung: [boolean, boolean, boolean?, boolean?]) => {
    const alle = mengen.filter((m) => erklaert(m, ...beobachtung));
    return alle.filter((m) => !alle.some((k) => k.length < m.length && k.every((t) => m.includes(t))));
  };

  it('die minimalen Diagnosen, mit und ohne das ergänzte Wissen über Strom', () => {
    expect(minimale(false, false)).toEqual([['B'], ['S'], ['L₁', 'L₂']]);
    expect(minimale(false, true)).toEqual([['B'], ['S'], ['L₁']]);
    expect(minimale(false, true, undefined, true)).toEqual([['L₁']]);
    expect(minimale(false, false, true)).toEqual([['L₁', 'L₂']]);
  });

  it('die Tabelle stimmt Zeile für Zeile', () => {
    for (const [annahme, urteil, minimal] of tabellen(diagnose.beispiel.bloecke)[0].zeilen) {
      const menge = annahme === 'nichts defekt' ? [] : annahme.split(' und ');
      expect(erklaert(menge, false, false), annahme).toBe(urteil.startsWith('ja'));
      expect(minimale(false, false).some((m) => String(m) === String(menge)), annahme).toBe(minimal === 'ja');
    }
  });
});

describe('Zuverlässigkeit', () => {
  const e = (x: number) => Math.exp(-x);
  /** Systeme als Funktion von λ·t, bei perfektem Voter und Umschalter. */
  const systeme: Record<string, (x: number) => number> = {
    einzeln: e,
    TMR: (x) => 3 * e(x) ** 2 - 2 * e(x) ** 3,
    'Duplex-Simplex': (x) => 2 * e(x) - e(x) ** 2,
    Standby: (x) => e(x) * (1 + x),
  };
  /** Fläche unter der Kurve (Trapezregel). Mit λ = 1 ist das die MTTF in Vielfachen von 1/λ. */
  const flaeche = (r: (x: number) => number) => {
    const h = 0.001;
    let s = 0;
    for (let x = 0; x < 60; x += h) s += ((r(x) + r(x + h)) / 2) * h;
    return s;
  };

  it('Vergleichstabelle: Überleben und MTTF durch Integrieren', () => {
    for (const [name, , r, mttf] of tabellen(zusatz.beispiel.bloecke)[0].zeilen) {
      expect(systeme[name](0.1), name).toBeCloseTo(komma(r), 4);
      expect(flaeche(systeme[name]), name).toBeCloseTo(komma(mttf), 3);
    }
  });

  it('TMR kreuzt das einzelne Modul genau bei ln 2, Duplex-Simplex nie', () => {
    expect(systeme.TMR(Math.LN2)).toBeCloseTo(0.5, 10);
    for (let x = 0.01; x < 5; x += 0.01) {
      expect(systeme.TMR(x) > e(x)).toBe(x < Math.LN2);
      expect(systeme['Duplex-Simplex'](x)).toBeGreaterThan(e(x));
      const r = e(x);
      expect(r ** 2 + 2 * 0.49 * r * (1 - r)).toBeLessThan(r);
    }
  });

  it('TMR-Tabelle, und 2 aus 3 ist TMR', () => {
    const binom = (n: number, k: number): number => (k === 0 ? 1 : (binom(n - 1, k - 1) * n) / k);
    const kAusN = (k: number, n: number, r: number) =>
      Array.from({ length: n - k + 1 }, (_, j) => k + j).reduce((s, i) => s + binom(n, i) * r ** i * (1 - r) ** (n - i), 0);
    for (const [r, system] of tabellen(redundanz.mehr![1].bloecke)[0].zeilen) {
      expect(kAusN(2, 3, komma(r))).toBeCloseTo(komma(system), 4);
    }
    expect(kAusN(4, 5, 0.95)).toBeCloseTo(0.977, 3);
    expect(kAusN(3, 5, 0.9)).toBeGreaterThan(kAusN(2, 3, 0.9));
  });

  it('Standby: MTTF ist n/λ', () => {
    const standby = (n: number) => (x: number) => {
      let [summe, glied] = [0, 1];
      for (let i = 0; i < n; i++) {
        summe += glied;
        glied *= x / (i + 1);
      }
      return e(x) * summe;
    };
    for (const n of [1, 2, 3, 4]) expect(flaeche(standby(n))).toBeCloseTo(n, 3);
  });

  it('Fehlerbaum durch Aufzählen aller Fälle, auch mit gemeinsamem Stromnetz', () => {
    const p = { strom: 0.01, kompressor: 0.02, alarm: 0.05 };
    let [getrennt, gemeinsam] = [0, 0];
    for (const s of [true, false]) for (const k of [true, false]) for (const a of [true, false]) {
      const w = (s ? p.strom : 1 - p.strom) * (k ? p.kompressor : 1 - p.kompressor) * (a ? p.alarm : 1 - p.alarm);
      if ((s || k) && a) getrennt += w;
      if ((s || k) && (a || s)) gemeinsam += w;
    }
    expect(getrennt).toBeCloseTo(0.00149, 8);
    expect(gemeinsam / getrennt).toBeGreaterThan(6);
    expect(JSON.stringify(gefahren)).toContain('0,00149');
  });
});
