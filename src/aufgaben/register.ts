import { KATEGORIEN } from './kategorien';
import type { Aufgabe } from './typen';

// Vite sammelt alle Aufgabenordner beim Bauen ein. Eine neue Aufgabe braucht
// nur ihren Ordner, hier muss nichts eingetragen werden.
const module = import.meta.glob<Aufgabe>('./*/*/index.ts', { eager: true, import: 'default' });

const rang = (a: Aufgabe) => KATEGORIEN.findIndex((k) => k.id === a.kategorie) * 100 + a.reihenfolge;

/** Alle Aufgaben in empfohlener Reihenfolge. */
export const AUFGABEN: Aufgabe[] = Object.values(module).sort((a, b) => rang(a) - rang(b));

export function findeAufgabe(id: string): Aufgabe | undefined {
  return AUFGABEN.find((a) => a.id === id);
}
