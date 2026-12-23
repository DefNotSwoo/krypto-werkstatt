import { useState } from 'react';
import { materialMap } from '../aufgaben/variante';
import type { Material, MaterialMap } from '../aufgaben/typen';
import type { Format } from './formate';

/**
 * Was auf der Werkbank liegt, bleibt bis zum Schließen des Tabs. So geht beim
 * Wechsel zwischen Aufgabe und Werkbank nichts verloren.
 */
export interface Ablage {
  herkunft: { titel: string; link: string } | null;
  umwandeln: { format: Format; wert: string };
  xor: { daten: string; datenFormat: Format; schluessel: string; schluesselFormat: Format; ausgabe: Format };
  zaehlen: { text: string; art: 'buchstaben' | 'bytes'; schritt: number; start: number };
  /** Der Code selbst liegt je Aufgabe in codeSpeicher.ts. */
  skript: { aufgabe: string; material: MaterialMap; sekunden: number };
}

const NAME = 'krypto-werkstatt-werkbank';

const LEER: Ablage = {
  herkunft: null,
  umwandeln: { format: 'text', wert: 'Werkstatt' },
  xor: { daten: '', datenFormat: 'hex', schluessel: '', schluesselFormat: 'hex', ausgabe: 'text' },
  zaehlen: { text: '', art: 'buchstaben', schritt: 1, start: 1 },
  skript: { aufgabe: 'frei', material: {}, sekunden: 30 },
};

function laden(): Ablage {
  try {
    // Die Daten schreibt nur diese Datei selbst, fehlende Teile kommen aus LEER.
    return { ...LEER, ...JSON.parse(sessionStorage.getItem(NAME) ?? '{}') };
  } catch {
    return LEER;
  }
}

function sichern(ablage: Ablage): void {
  try {
    sessionStorage.setItem(NAME, JSON.stringify(ablage));
  } catch {
    // Dann bleibt der Inhalt nur, solange die Seite offen ist.
  }
}

interface Lieferung {
  /** Diese Datei kommt in Umwandeln, XOR und Häufigkeiten. */
  inhalt: string;
  /** Der Editor bekommt alle Dateien der Aufgabe. */
  alles: Material[];
  aufgabe: string;
  herkunft: Ablage['herkunft'];
}

/** Legt Material aus einer Aufgabe in alle Werkzeuge, zu denen es passt. */
export function aufDieWerkbank({ inhalt, alles, aufgabe, herkunft }: Lieferung): void {
  const alt = laden();
  const istHex = /^[0-9a-f\s]+$/i.test(inhalt) && inhalt.replace(/\s/g, '').length % 2 === 0;
  sichern({
    ...alt,
    herkunft,
    umwandeln: { format: istHex ? 'hex' : 'text', wert: inhalt },
    xor: { ...alt.xor, daten: inhalt, datenFormat: istHex ? 'hex' : 'text' },
    zaehlen: { text: inhalt, art: istHex ? 'bytes' : 'buchstaben', schritt: 1, start: 1 },
    skript: { ...alt.skript, aufgabe, material: materialMap(alles) },
  });
}

export function useAblage() {
  const [ablage, setAblage] = useState(laden);
  const setze = <K extends keyof Ablage>(teil: K, neu: Partial<Ablage[K]>) => {
    const naechste = { ...ablage, [teil]: { ...ablage[teil], ...neu } };
    sichern(naechste);
    setAblage(naechste);
  };
  return [ablage, setze] as const;
}
