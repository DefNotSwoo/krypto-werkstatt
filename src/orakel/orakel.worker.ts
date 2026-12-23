import { findeAufgabe } from '../aufgaben/register';
import type { Stufe } from '../aufgaben/typen';
import { orakelOeffnen } from './instanz';

/** Welche Variante das Orakel spielt. */
export interface OrakelOrt {
  aufgabe: string;
  stufe: Stufe;
  seed: string;
}
export interface Anfrage {
  nr: number;
  befehl: string;
  eingabe: string;
}
export type Antwort = { nr: number; antwort: string } | { nr: number; fehler: string };

// Läuft getrennt vom Code aus dem Editor. Beide sprechen nur über einen Kanal,
// so wie ein Angreifer nur über das Netz mit einem Server spricht.
self.onmessage = ({ data, ports: [kanal] }: MessageEvent<OrakelOrt>) => {
  const aufgabe = findeAufgabe(data.aufgabe);
  if (!aufgabe) throw new Error('Unbekannte Aufgabe.');
  const orakel = orakelOeffnen(aufgabe, data.stufe, data.seed);
  kanal.onmessage = ({ data: { nr, befehl, eingabe } }: MessageEvent<Anfrage>) => {
    let antwort: Antwort;
    try {
      antwort = { nr, antwort: orakel(befehl, eingabe) };
    } catch (e) {
      antwort = { nr, fehler: e instanceof Error ? e.message : String(e) };
    }
    kanal.postMessage(antwort);
  };
};
