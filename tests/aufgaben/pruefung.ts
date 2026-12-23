import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { AUFGABEN } from '../../src/aufgaben/register';
import { STUFEN } from '../../src/aufgaben/typen';
import type { Aufgabe, Block, KategorieId, Loesung, MaterialMap, OrakelZugang, Stufe } from '../../src/aufgaben/typen';
import { baueVariante, materialMap, pruefeFlag } from '../../src/aufgaben/variante';
import { orakelOeffnen } from '../../src/orakel/instanz';

/**
 * Prüft jede Aufgabe einer Kategorie mit 50 Seeds je Schwierigkeit. Neue
 * Aufgaben sind automatisch dabei, sobald ihr Ordner existiert. Jede Kategorie
 * hat eine eigene Testdatei, weil Vitest Dateien parallel ausführt.
 */
const SEEDS = Array.from({ length: 50 }, (_, i) => `test-${i}`);

const loesungen = import.meta.glob<Loesung>('../../src/aufgaben/*/*/loesung.ts', { eager: true, import: 'default' });
const loesungFuer = (id: string) =>
  Object.entries(loesungen).find(([pfad]) => pfad.endsWith(`/${id}/loesung.ts`))?.[1];

const alsText = (bloecke: Block[]) => JSON.stringify(bloecke);

/** Führt den Lösungscode aus Hinweis 4 so aus, wie es später die Werkbank tut. */
function hinweisCodeAusfuehren(bloecke: Block[], material: MaterialMap, orakel: OrakelZugang): Promise<unknown> {
  const code = bloecke.find((b) => b.art === 'code' && b.sprache === 'js');
  if (code?.art !== 'code') throw new Error('Hinweis 4 enthält keinen JS-Block.');
  const AsyncFunction = (async () => {}).constructor as FunctionConstructor;
  return new AsyncFunction('material', 'orakel', `'use strict';\n${code.text}`)(material, orakel);
}

/** Das Orakel, wie es ein Angriff sieht: nur Fragen und Antworten. */
function zugang(aufgabe: Aufgabe, stufe: Stufe, seed: string): OrakelZugang {
  if (!aufgabe.orakel) return {};
  const orakel = orakelOeffnen(aufgabe, stufe, seed);
  return Object.fromEntries((aufgabe.orakel?.(stufe) ?? []).map((b) => [b.name, async (e: string) => orakel(b.name, e)]));
}

/** Was von außen sichtbar ist. Aufgaben mit Orakel antworten zusätzlich auf ihre Beispiele. */
function aeusseres(aufgabe: Aufgabe, stufe: Stufe, seed: string): unknown[] {
  const { material, flag } = baueVariante(aufgabe, stufe, seed);
  if (!aufgabe.orakel) return [material, flag];
  const orakel = orakelOeffnen(aufgabe, stufe, seed);
  return [material, flag, ...(aufgabe.orakel?.(stufe) ?? []).map((b) => orakel(b.name, b.beispiel))];
}

/** Mit `passt` lassen sich langsame Aufgaben in eine eigene, parallele Datei legen. */
export function pruefeKategorie(kategorie: KategorieId, passt: (id: string) => boolean = () => true): void {
  describe.each(AUFGABEN.filter((a) => a.kategorie === kategorie && passt(a.id)).map((a) => [a.id, a] as const))('%s', (id, aufgabe) => {
    it('hat einen Lösungsangriff im gleichnamigen Ordner', () => {
      expect(loesungFuer(id)).toBeTypeOf('function');
    });

    describe.each(STUFEN)('%s', (stufe) => {
      it('der Angriff findet bei 50 Seeds die Flag, nur mit Material und Orakel', async () => {
        for (const seed of SEEDS) {
          const v = baueVariante(aufgabe, stufe, seed);
          expect(v.flag, seed).toMatch(/^KW\{[A-Z0-9_]+\}$/);
          expect(await loesungFuer(id)!(materialMap(v.material), zugang(aufgabe, stufe, seed)), seed).toBe(v.flag);
          expect(pruefeFlag(v.flag, v.flag)).toBe('richtig');
        }
      });

      it('der Code aus Hinweis 4 findet bei 50 Seeds die Flag', async () => {
        for (const seed of SEEDS) {
          const v = baueVariante(aufgabe, stufe, seed);
          const orakel = zugang(aufgabe, stufe, seed);
          expect(await hinweisCodeAusfuehren(v.hinweise[3], materialMap(v.material), orakel), seed).toBe(v.flag);
        }
      });

      it('Hinweise und Erklärung passen zur Variante und verraten nichts zu früh', () => {
        for (const seed of SEEDS) {
          const v = baueVariante(aufgabe, stufe, seed);
          const kern = v.flag.slice(3, -1);
          const offen = [v.geschichte, v.ziel, v.hinweise[0], v.hinweise[1], v.hinweise[2]];
          for (const teil of offen) expect(alsText(teil), seed).not.toContain(kern);
          for (const m of v.material) expect(m.inhalt, seed).not.toContain(kern);
          expect(alsText(v.hinweise[3]), seed).toContain(v.flag);
          for (const teil of Object.values(v.erklaerung)) expect(teil.length).toBeGreaterThan(0);
          expect(alsText(v.erklaerung.angriff), seed).toContain(v.flag);
          expect(JSON.stringify(v), seed).not.toMatch(/undefined|NaN/);
        }
      });

      it('gleicher Seed ergibt dieselbe Aufgabe, andere Seeds andere', () => {
        for (const seed of SEEDS) {
          expect(baueVariante(aufgabe, stufe, seed)).toEqual(baueVariante(aufgabe, stufe, seed));
        }
        const alle = SEEDS.map((s) => JSON.stringify(aeusseres(aufgabe, stufe, s)));
        expect(new Set(alle).size).toBe(SEEDS.length);
      });

      // Schlägt dieser Test fehl, hat sich der Generator geändert und alte Links
      // zeigen eine andere Aufgabe. Dann `version` erhöhen und die Prüfsumme mit
      // `npx vitest run -u` erneuern.
      it('alte Links bleiben gültig', () => {
        const summe = createHash('sha256').update(JSON.stringify(aeusseres(aufgabe, stufe, 'k7m2-x9qd'))).digest('hex');
        expect(`v${aufgabe.version} ${summe}`).toMatchSnapshot();
      });
    });
  });
}
