import { describe, expect, it } from 'vitest';
import type { Block } from '../../src/aufgaben/typen';
import gmw from '../../src/theorie/themen/gmw';
import kAnonymitaet from '../../src/theorie/themen/k-anonymitaet';

const BITS = [0, 1];
const tabellen = (bloecke: Block[]) => bloecke.flatMap((b) => (b.art === 'tabelle' ? [b] : []));

/** Die vier Nachrichten von Xenia, Index ist [x2][y2]. So steht es in der Formel. */
const nachrichten = (x1: number, y1: number, r: number) => BITS.map((u) => BITS.map((v) => ((x1 ^ u) & (y1 ^ v)) ^ r));

describe('GMW', () => {
  it('UND stimmt für alle Eingaben, Anteile und Zufallsbits', () => {
    for (const x of BITS) for (const y of BITS) for (const x1 of BITS) for (const y1 of BITS) for (const r of BITS) {
      const [x2, y2] = [x ^ x1, y ^ y1];
      expect(r ^ nachrichten(x1, y1, r)[x2][y2]).toBe(x & y);
    }
  });

  it('Yusuf sieht für jede Eingabe von Xenia dasselbe: eine faire Münze', () => {
    for (const x of BITS) for (const x2 of BITS) for (const y1 of BITS) for (const y2 of BITS) {
      const gesehen = BITS.map((r) => nachrichten(x ^ x2, y1, r)[x2][y2]);
      expect(gesehen.sort()).toEqual([0, 1]);
    }
  });

  it('die Tabelle im Beispiel stimmt', () => {
    const erwartet = nachrichten(1, 1, 1);
    for (const [x2, y2, rechnung, nachricht] of tabellen(gmw.beispiel.bloecke)[0].zeilen) {
      expect(rechnung).toBe(`(${1 ^ Number(x2)} ⊙ ${1 ^ Number(y2)}) ⊕ 1`);
      expect(Number(nachricht)).toBe(erwartet[Number(x2)][Number(y2)]);
    }
  });

  it('XOR rechnet jede Seite allein, ODER und NICHT aus XOR und UND', () => {
    for (const x of BITS) for (const y of BITS) {
      expect(x ^ y ^ (x & y)).toBe(x | y);
      expect(1 ^ x).toBe(x ? 0 : 1);
      for (const x1 of BITS) for (const y1 of BITS) expect((x1 ^ y1) ^ ((x ^ x1) ^ (y ^ y1))).toBe(x ^ y);
    }
  });
});

it('Summe mit Maske: Bens Zahl ist unabhängig von Annas Betrag gleichverteilt', () => {
  for (const betrag of [0, 40, 999]) {
    expect(new Set(Array.from({ length: 1000 }, (_, r) => (r + betrag) % 1000)).size).toBe(1000);
  }
});

it('k und l der Umfrage sind richtig gezählt', () => {
  const messen = (zeilen: string[][]) => {
    const gruppen = new Map<string, string[][]>();
    for (const z of zeilen) {
      const merkmale = z.slice(0, -1).join('|');
      gruppen.set(merkmale, [...(gruppen.get(merkmale) ?? []), z]);
    }
    return {
      k: Math.min(...[...gruppen.values()].map((g) => g.length)),
      l: Math.min(...[...gruppen.values()].map((g) => new Set(g.map((z) => z.at(-1))).size)),
    };
  };
  const [vorher, nachher] = tabellen(kAnonymitaet.beispiel.bloecke);
  expect(messen(vorher.zeilen)).toEqual({ k: 1, l: 1 });
  expect(messen(nachher.zeilen)).toEqual({ k: 3, l: 1 });
  // Verallgemeinert wurde richtig, Zeile für Zeile
  vorher.zeilen.forEach(([alter, plz, antwort], i) => {
    const [bereich, gebiet, a] = nachher.zeilen[i];
    const [von, bis] = bereich.split(' bis ').map(Number);
    expect(Number(alter) >= von && Number(alter) <= bis && plz.startsWith(gebiet.replaceAll('x', '')) && a === antwort).toBe(true);
  });
});

it('Münzwurf-Umfrage: 3/4 und 1/4, der wahre Anteil lässt sich zurückrechnen', () => {
  const ja = (wahrheit: number) => 0.5 * wahrheit + 0.5 * 0.5;
  expect([ja(1), ja(0)]).toEqual([0.75, 0.25]);
  expect(0.3 * ja(1) + 0.7 * ja(0)).toBeCloseTo(0.4);
  expect(Math.log(3)).toBeCloseTo(1.1, 1);
});
