import { STUFEN } from '../aufgaben/typen';
import type { Stufe } from '../aufgaben/typen';
import { seedPruefen } from '../zufall/seed';

/** Welche Sammlung von Themen: eine Woche, die Vorschau oder eine Kategorie. */
export type Ort = { woche: number | 'vorschau' } | { kategorie: string };

export type Route =
  | { seite: 'karte' }
  | { seite: 'fortschritt' }
  | { seite: 'werkbank' }
  | { seite: 'studium' }
  | { seite: 'theorie'; ort: Ort; thema: string | null }
  | { seite: 'aufgabe'; id: string; stufe: Stufe | null; seed: string | null; version: number | null }
  | { seite: 'unbekannt' };

/** Die Adresse steht hinter dem #, weil GitHub Pages keine Umleitungen kennt. */
export function routeLesen(hash: string): Route {
  const [pfad, frage = ''] = hash.replace(/^#\/?/, '').split('?');
  if (pfad === '') return { seite: 'karte' };
  if (pfad === 'fortschritt') return { seite: 'fortschritt' };
  if (pfad === 'werkbank') return { seite: 'werkbank' };
  if (pfad === 'studium') return { seite: 'studium' };
  const theorie = pfad.match(/^(?:studium\/(\d{1,2}|vorschau)|theorie\/([a-z]+))(?:\/([a-z0-9-]+))?$/);
  if (theorie) {
    const [, woche, kategorie, thema = null] = theorie;
    return { seite: 'theorie', ort: woche ? { woche: woche === 'vorschau' ? woche : Number(woche) } : { kategorie }, thema };
  }
  const id = pfad.match(/^aufgabe\/([a-z0-9-]+)$/)?.[1];
  if (!id) return { seite: 'unbekannt' };
  const werte = new URLSearchParams(frage);
  const version = Number(werte.get('v'));
  return {
    seite: 'aufgabe',
    id,
    stufe: STUFEN.find((s) => s === werte.get('stufe')) ?? null,
    seed: seedPruefen(werte.get('seed')),
    version: Number.isInteger(version) && version > 0 ? version : null,
  };
}

export function aufgabenLink(id: string, stufe: Stufe, seed: string, version: number): string {
  return `#/aufgabe/${id}?${new URLSearchParams({ stufe, seed, v: String(version) })}`;
}
