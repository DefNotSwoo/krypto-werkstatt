import type { MaterialMap } from '../aufgaben/typen';
import LAUFZEIT from './laufzeit.worker.js?raw';

/** Eine Zeile aus console.log oder console.error. */
export interface Zeile {
  art: 'ausgabe' | 'fehler';
  text: string;
}

/** Genau eines davon beendet jeden Lauf. */
export type Ende =
  | { art: 'fertig'; wert: string | null }
  | { art: 'gescheitert'; text: string; zeile: number | null }
  | { art: 'zeitlimit' }
  | { art: 'abgebrochen' };

/**
 * Baut das Programm für den Worker. Der Code steht direkt darin und nicht in
 * eval, deshalb nennt der Browser bei Tippfehlern die richtige Zeile.
 */
export function programmBauen(code: string, material: MaterialMap): string {
  return `${LAUFZEIT}
werkstatt.starten(${JSON.stringify(material)}, async () => { 'use strict';
${code}
});`;
}

/** So viele Zeilen stehen im Programm vor der ersten Zeile des Nutzers. */
const ZEILEN_DAVOR = programmBauen('', {}).split('\n').length - 2;

/** Rechnet Zeilen des Programms in Zeilen des Editors um. */
export function editorZeile(stellen: number[], code: string): number | null {
  const letzte = code.split('\n').length;
  return stellen.map((z) => z - ZEILEN_DAVOR).find((z) => z >= 1 && z <= letzte) ?? null;
}

/**
 * Startet Code in einem eigenen Worker und gibt eine Funktion zum Abbrechen
 * zurück. Die Uhr läuft außerhalb des Workers: Eine Endlosschleife blockiert
 * nur ihren eigenen Thread und kann ihr Ende nicht verhindern.
 */
export function ausfuehren(
  code: string,
  material: MaterialMap,
  sekunden: number,
  beiZeile: (z: Zeile) => void,
  beiEnde: (e: Ende) => void,
): () => void {
  const adresse = URL.createObjectURL(new Blob([programmBauen(code, material)], { type: 'text/javascript' }));
  const worker = new Worker(adresse);
  let laeuft = true;

  const beenden = (e: Ende) => {
    if (!laeuft) return;
    laeuft = false;
    clearTimeout(uhr);
    worker.terminate();
    URL.revokeObjectURL(adresse);
    beiEnde(e);
  };
  const uhr = setTimeout(() => beenden({ art: 'zeitlimit' }), sekunden * 1000);

  worker.onmessage = ({ data }) => {
    if (!laeuft) return;
    // Der Nutzercode kann selbst postMessage aufrufen, Unbekanntes wird ignoriert.
    if (data?.art === 'ausgabe' || data?.art === 'fehler') beiZeile({ art: data.art, text: String(data.text) });
    else if (data?.art === 'fertig') beenden({ art: 'fertig', wert: data.wert === null ? null : String(data.wert) });
    else if (data?.art === 'gescheitert') {
      const stellen = Array.isArray(data.stellen) ? data.stellen : [];
      beenden({ art: 'gescheitert', text: String(data.text), zeile: editorZeile(stellen, code) });
    }
  };
  // Tippfehler verhindern schon das Laden und kommen deshalb hier an.
  worker.onerror = (e) => {
    e.preventDefault();
    const text = (e.message || 'Der Code konnte nicht gestartet werden.').replace(/^Uncaught /, '');
    beenden({ art: 'gescheitert', text, zeile: editorZeile([e.lineno], code) });
  };
  return () => beenden({ art: 'abgebrochen' });
}
