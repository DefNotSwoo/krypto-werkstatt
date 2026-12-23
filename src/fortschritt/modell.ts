import { STUFEN } from '../aufgaben/typen';
import type { Stufe } from '../aufgaben/typen';

/** Alles hier sind reine Funktionen, das Speichern liegt in speicher.ts. */

export const HINWEIS_NAMEN = ['Denkanstoß', 'Ansatz', 'Erster Schritt', 'Vollständige Lösung'];
/** Abzug in Prozent, wenn 0, 1, 2, 3 oder 4 Hinweise offen sind. */
export const ABZUG_PROZENT = [0, 10, 25, 50, 90];

export const HILFE_NACH_SEKUNDEN = 10 * 60;
export const HILFE_NACH_FEHLVERSUCHEN = 5;

/** So viele weitere Varianten je Aufgabentyp zählen, und zwar zu diesem Anteil. */
export const EXTRA_VARIANTEN = 5;
export const EXTRA_ANTEIL = 0.2;

export interface Stand {
  hinweise: number;
  fehlversuche: number;
  aktiveSekunden: number;
  /** Stand bei der letzten Hilfe. Ab hier wird für das nächste Angebot gezählt. */
  hilfeAb: { sekunden: number; fehlversuche: number };
  geloest?: { am: string; punkte: number };
}

export interface Fortschritt {
  schema: 1;
  /** Zuletzt gewählte Stufe und Seeds je Aufgabentyp. */
  aktuell: Record<string, { stufe: Stufe; seeds: Partial<Record<Stufe, string>> }>;
  /** Stand je Variante, der Schlüssel ist "id|version|stufe|seed". */
  varianten: Record<string, Stand>;
}

export const LEERER_STAND: Stand = {
  hinweise: 0,
  fehlversuche: 0,
  aktiveSekunden: 0,
  hilfeAb: { sekunden: 0, fehlversuche: 0 },
};

export const leererFortschritt = (): Fortschritt => ({ schema: 1, aktuell: {}, varianten: {} });

export const punkteNachHinweisen = (basis: number, hinweise: number) =>
  Math.round((basis * (100 - ABZUG_PROZENT[hinweise])) / 100);

/** Was der nächste Hinweis kostet, gerechnet vom jetzigen Stand. */
export const kostenNaechsterHinweis = (basis: number, hinweise: number) =>
  punkteNachHinweisen(basis, hinweise) - punkteNachHinweisen(basis, hinweise + 1);

function hilfeQuittiert(stand: Stand): Stand {
  return { ...stand, hilfeAb: { sekunden: stand.aktiveSekunden, fehlversuche: stand.fehlversuche } };
}

export function hinweisOeffnen(stand: Stand): Stand {
  if (stand.hinweise >= 4) return stand;
  return hilfeQuittiert({ ...stand, hinweise: stand.hinweise + 1 });
}

/** "Später": Das Angebot verschwindet und kommt frühestens nach der nächsten Schwelle. */
export const hilfeAblehnen = hilfeQuittiert;

export function hilfeAnbieten(stand: Stand): boolean {
  if (stand.geloest || stand.hinweise >= 4) return false;
  return (
    stand.aktiveSekunden - stand.hilfeAb.sekunden >= HILFE_NACH_SEKUNDEN ||
    stand.fehlversuche - stand.hilfeAb.fehlversuche >= HILFE_NACH_FEHLVERSUCHEN
  );
}

export function alsGeloest(stand: Stand, basis: number, am: string): Stand {
  if (stand.geloest) return stand;
  return { ...stand, geloest: { am, punkte: punkteNachHinweisen(basis, stand.hinweise) } };
}

export interface TypErgebnis {
  punkte: number;
  geloest: number;
}

/**
 * Punkte je Aufgabentyp: Die beste Variante zählt voll, bis zu fünf weitere
 * zählen zu 20 %. Die Reihenfolge des Lösens spielt keine Rolle.
 */
export function typErgebnis(fortschritt: Fortschritt, aufgabeId: string): TypErgebnis {
  const punkte = Object.entries(fortschritt.varianten)
    .filter(([schluessel]) => schluessel.split('|')[0] === aufgabeId)
    .flatMap(([, stand]) => (stand.geloest ? [stand.geloest.punkte] : []))
    .sort((a, b) => b - a);
  const [beste = 0, ...weitere] = punkte;
  const extra = weitere.slice(0, EXTRA_VARIANTEN).reduce((s, p) => s + Math.round(p * EXTRA_ANTEIL), 0);
  return { punkte: beste + extra, geloest: punkte.length };
}

const istObjekt = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);
const istZahl = (x: unknown, max = 1e9): x is number =>
  typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= max;

function istStand(x: unknown): x is Stand {
  if (!istObjekt(x) || !istObjekt(x.hilfeAb)) return false;
  if (!istZahl(x.hinweise, 4) || !istZahl(x.fehlversuche) || !istZahl(x.aktiveSekunden)) return false;
  if (!istZahl(x.hilfeAb.sekunden) || !istZahl(x.hilfeAb.fehlversuche)) return false;
  if (x.geloest === undefined) return true;
  return istObjekt(x.geloest) && typeof x.geloest.am === 'string' && istZahl(x.geloest.punkte, 10_000);
}

function istAktuell(x: unknown): boolean {
  if (!istObjekt(x) || !istObjekt(x.seeds)) return false;
  const istStufe = (s: unknown) => (STUFEN as readonly unknown[]).includes(s);
  return (
    istStufe(x.stufe) &&
    Object.entries(x.seeds).every(
      ([s, seed]) => istStufe(s) && typeof seed === 'string' && /^[a-z0-9-]{1,32}$/.test(seed),
    )
  );
}

/** Liest gespeicherte oder importierte Daten. Alles Unpassende ergibt null. */
export function fortschrittLesen(json: string): Fortschritt | null {
  let x: unknown;
  try {
    x = JSON.parse(json);
  } catch {
    return null;
  }
  if (!istObjekt(x) || x.schema !== 1 || !istObjekt(x.aktuell) || !istObjekt(x.varianten)) return null;
  if (!Object.values(x.aktuell).every(istAktuell)) return null;
  if (!Object.values(x.varianten).every(istStand)) return null;
  return { schema: 1, aktuell: x.aktuell, varianten: x.varianten } as Fortschritt;
}
