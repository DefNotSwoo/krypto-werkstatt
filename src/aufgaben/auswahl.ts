import { STUFEN } from './typen';
import type { Aufgabe, KategorieId, Stufe } from './typen';

export interface Filter {
  kategorie: KategorieId | 'alle';
  stufe: Stufe | 'alle';
}

/**
 * Zieht eine Aufgabe passend zum Filter. `ziehe(n)` liefert eine Zahl von 0 bis
 * n - 1. Derselbe Aufgabentyp kommt nur dann zweimal nacheinander, wenn es
 * keinen anderen gibt.
 */
export function zufaelligeAufgabe(
  aufgaben: Aufgabe[],
  filter: Filter,
  zuletzt: string | null,
  ziehe: (n: number) => number,
): { aufgabe: Aufgabe; stufe: Stufe } | null {
  const passend = aufgaben.filter((a) => filter.kategorie === 'alle' || a.kategorie === filter.kategorie);
  if (passend.length === 0) return null;
  const andere = passend.filter((a) => a.id !== zuletzt);
  const auswahl = andere.length > 0 ? andere : passend;
  return {
    aufgabe: auswahl[ziehe(auswahl.length)],
    stufe: filter.stufe === 'alle' ? STUFEN[ziehe(STUFEN.length)] : filter.stufe,
  };
}
