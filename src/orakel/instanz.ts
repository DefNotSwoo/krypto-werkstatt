import type { Aufgabe, Stufe } from '../aufgaben/typen';
import { variantenSchluessel } from '../aufgaben/variante';
import { Zufall } from '../zufall/zufall';

const MAX_EINGABE = 8192;

/** Beantwortet Anfragen an den simulierten Server einer Aufgabe. */
export type Orakel = (befehl: string, eingabe: string) => string;

/**
 * Baut den „Server“ zu einer Variante. Er erzeugt sie selbst aus dem Seed und
 * kennt deshalb die Geheimnisse, gibt aber nur Antworten heraus. Dieselbe
 * Funktion läuft im Web Worker, in den Tests und im lokalen Server für Java.
 */
export function orakelOeffnen(aufgabe: Aufgabe, stufe: Stufe, seed: string): Orakel {
  const schluessel = variantenSchluessel(aufgabe, stufe, seed);
  const w = aufgabe.erzeuge(new Zufall(schluessel), stufe);
  // Eigener Zufall für die Antworten, damit er die Variante nicht verändert.
  const zufall = new Zufall(`${schluessel}|orakel`);
  const befehle = aufgabe.orakel?.(stufe) ?? [];
  const gedaechtnis = new Map<string, unknown>();
  return (befehl, eingabe) => {
    const treffer = befehle.find((b) => b.name === befehl);
    if (!treffer) throw new Error(`Dieses Orakel kennt den Befehl „${befehl}“ nicht.`);
    if (eingabe.length > MAX_EINGABE) throw new Error(`Das Orakel nimmt höchstens ${MAX_EINGABE} Zeichen an.`);
    return treffer.antworte(w, eingabe, zufall, gedaechtnis);
  };
}
