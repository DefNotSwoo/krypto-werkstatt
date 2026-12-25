import { describe, expect, it } from 'vitest';
import type { Block } from '../../src/aufgaben/typen';
import entropieThema from '../../src/theorie/themen/entropie';
import perfectCode, { GEHEIM, KANTEN, KNOTEN, NACHRICHT } from '../../src/theorie/themen/perfect-code';
import transinformation from '../../src/theorie/themen/transinformation';
import zaehlen from '../../src/theorie/themen/zaehlen';

const tabellen = (bloecke: Block[]) => bloecke.flatMap((b) => (b.art === 'tabelle' ? [b] : []));
const komma = (s: string) => Number(s.replace(',', '.'));
const bruch = (s: string) => s.split('/').map(Number).reduce((a, b) => a / b);
const summe = (z: number[]) => z.reduce((a, b) => a + b, 0);
const entropie = (p: number[]) => summe(p.map((x) => (x > 0 ? x * Math.log2(1 / x) : 0)));

describe('Perfect Code', () => {
  const namen = Object.keys(KNOTEN);
  const nachbarn = (v: string) => namen.filter((w) => w === v || KANTEN.includes(v + w) || KANTEN.includes(w + v));

  it('jede Nachbarschaft enthält genau einen geheimen Knoten, und das Geheimnis ist eindeutig', () => {
    const istCode = (auswahl: string[]) => namen.every((v) => nachbarn(v).filter((w) => auswahl.includes(w)).length === 1);
    const alle = Array.from({ length: 2 ** namen.length }, (_, maske) => namen.filter((_, i) => (maske >> i) & 1));
    expect(alle.filter(istCode)).toEqual([GEHEIM]);
  });

  it('Anteile, Summen und Entschlüsseln stimmen', () => {
    expect(summe(namen.map((v) => KNOTEN[v].anteil))).toBe(NACHRICHT);
    for (const v of namen) expect(summe(nachbarn(v).map((w) => KNOTEN[w].anteil)), v).toBe(KNOTEN[v].summe);
    expect(summe(GEHEIM.map((v) => KNOTEN[v].summe))).toBe(NACHRICHT);
  });

  it('das Entschlüsseln klappt mit beliebigen Anteilen', () => {
    for (let versuch = 0; versuch < 100; versuch++) {
      const anteil = Object.fromEntries(namen.map((v, i) => [v, ((versuch * 31 + i * 17) % 41) - 20]));
      const t = (v: string) => summe(nachbarn(v).map((w) => anteil[w]));
      expect(summe(GEHEIM.map(t))).toBe(summe(Object.values(anteil)));
    }
  });

  it('das Gleichungssystem im Text ist richtig aufgeschrieben und eindeutig lösbar', () => {
    const zeilen = tabellen(perfectCode.mehr![1].bloecke)[0].zeilen;
    expect(zeilen).toEqual(namen.map((v) => [v, `${nachbarn(v).join(' + ')} = ${KNOTEN[v].summe}`]));
    // Gauß-Verfahren: Rang 7 heißt genau eine Lösung
    const m = namen.map((v) => namen.map((w) => Number(nachbarn(v).includes(w))));
    let rang = 0;
    for (let spalte = 0; spalte < 7; spalte++) {
      const p = m.findIndex((z, i) => i >= rang && Math.abs(z[spalte]) > 1e-9);
      if (p < 0) continue;
      [m[rang], m[p]] = [m[p], m[rang]];
      for (let i = rang + 1; i < 7; i++) {
        const faktor = m[i][spalte] / m[rang][spalte];
        m[i] = m[i].map((x, j) => x - faktor * m[rang][j]);
      }
      rang++;
    }
    expect(rang).toBe(7);
  });
});

it('Zählen: das Zahlenschloss, durch Aufzählen aller Codes', () => {
  const codes = Array.from({ length: 10_000 }, (_, i) => String(i).padStart(4, '0'));
  const verschieden = codes.filter((c) => new Set(c).size === 4);
  const ohneReihenfolge = new Set(verschieden.map((c) => [...c].sort().join('')));
  expect(tabellen(zaehlen.beispiel.bloecke)[0].zeilen.map((z) => Number(z[2]))).toEqual([codes.length, verschieden.length, ohneReihenfolge.size]);
});

it('Entropie: Kantine', () => {
  const zeilen = tabellen(entropieThema.beispiel.bloecke)[0].zeilen;
  const p = zeilen.map((z) => bruch(z[1]));
  expect(summe(p)).toBeCloseTo(1);
  zeilen.forEach((z, i) => expect(komma(z[2])).toBeCloseTo(Math.log2(1 / p[i]), 3));
  expect(entropie(p)).toBeCloseTo(1.79, 2);
});

it('Raten: PINs mit einem Favoriten', () => {
  const p = [0.1, ...Array<number>(9999).fill(0.9 / 9999)];
  expect(entropie(p)).toBeCloseTo(12.43, 2);
  expect(Math.log2(10_000)).toBeCloseTo(13.29, 2);
  expect(summe(p.map((x, i) => (i + 1) * x))).toBeCloseTo(4501, 6);
  // Die Faustregel 2^(H-1) läge hier weit daneben, wie im Text behauptet.
  expect(2 ** (entropie(p) - 1)).toBeLessThan(3000);
});

it('Raten: schiefe Bits, über alle Schlüssel gerechnet', () => {
  const n = 12; // klein genug zum Aufzählen, die Entropie wächst linear mit der Länge
  const p = Array.from({ length: 2 ** n }, (_, z) => {
    const einsen = z.toString(2).replaceAll('0', '').length;
    return 0.2 ** einsen * 0.8 ** (n - einsen);
  });
  expect(entropie(p) / n).toBeCloseTo(0.7219, 4);
  expect(Math.log2(1 / Math.max(...p)) / n).toBeCloseTo(Math.log2(1.25), 10);
});

it('Transinformation ist in beide Richtungen gleich', () => {
  const messen = (werte: number, hinweis: (x: number) => number) => {
    const gruppen = new Map<number, number>();
    for (let x = 0; x < werte; x++) gruppen.set(hinweis(x), (gruppen.get(hinweis(x)) ?? 0) + 1);
    const hy = entropie([...gruppen.values()].map((n) => n / werte));
    const hxy = summe([...gruppen.values()].map((n) => (n / werte) * Math.log2(n)));
    return { ausX: Math.log2(werte) - hxy, ausY: hy };
  };
  const tasten = messen(16, (x) => Math.floor(x / 4));
  const ziffer = messen(10, (x) => Number(x < 2));
  for (const { ausX, ausY } of [tasten, ziffer]) expect(ausX).toBeCloseTo(ausY, 10);
  expect(tasten.ausX).toBe(2);
  expect(ziffer.ausX).toBeCloseTo(0.72, 2);
  const zeilen = tabellen(transinformation.mehr![0].bloecke)[0].zeilen;
  for (const [, , uebrig, rest] of zeilen) expect(Math.log2(Number(uebrig))).toBe(Number(rest));
});

it('Komplexität: Zeiten der Tabelle', () => {
  expect(2 ** 50 / 1e9 / 86_400).toBeCloseTo(13, 0);
  expect(2 ** 100 / 1e9 / 3.156e7 / 1e12).toBeCloseTo(40, 0);
  expect(2 ** 20 / 365.25).toBeGreaterThan(2850);
});
