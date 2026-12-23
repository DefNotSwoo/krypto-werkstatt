import { expect, it } from 'vitest';
import { AUFGABEN } from '../src/aufgaben/register';

const testdateien = Object.keys(import.meta.glob('./aufgaben/*.test.ts'));

it('das Register ist gefüllt und die Kennungen sind eindeutig', () => {
  expect(AUFGABEN.length).toBeGreaterThan(0);
  expect(new Set(AUFGABEN.map((a) => a.id)).size).toBe(AUFGABEN.length);
});

it('jede Kategorie mit Aufgaben hat eine Testdatei', () => {
  for (const { kategorie } of AUFGABEN) expect(testdateien).toContain(`./aufgaben/${kategorie}.test.ts`);
});
