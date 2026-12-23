import { findeAufgabe } from '../aufgaben/register';
import { STUFEN } from '../aufgaben/typen';
import { seedPruefen } from '../zufall/seed';
import { orakelOeffnen } from './instanz';
import type { Orakel } from './instanz';

/**
 * Übersetzt HTTP-Anfragen für den lokalen Server in Fragen an ein Orakel.
 * Adresse: /aufgabe/stufe/seed/befehl, die Eingabe steht im Körper.
 */
export function anfragenBearbeiter(): (methode: string, pfad: string, koerper: string) => { status: number; text: string } {
  const offen = new Map<string, Orakel>();

  return (methode, pfad, koerper) => {
    const [id = '', stufeName, seedText, befehl = ''] = pfad.split('/').slice(1);
    const aufgabe = findeAufgabe(id);
    const stufe = STUFEN.find((s) => s === stufeName);
    const seed = seedPruefen(seedText ?? null);
    const befehle = (stufe && aufgabe?.orakel?.(stufe)) || [];
    if (!aufgabe || !stufe || !seed || !befehle.some((b) => b.name === befehl)) {
      return { status: 404, text: 'Unbekannte Adresse. Richtig ist /aufgabe/stufe/seed/befehl, sie steht auf der Seite der Aufgabe.' };
    }
    if (methode !== 'POST') return { status: 405, text: `Bitte POST benutzen. Eingabe im Körper: ${befehle.find((b) => b.name === befehl)?.eingabe}` };

    const name = [id, stufe, seed].join('/');
    const orakel = offen.get(name) ?? orakelOeffnen(aufgabe, stufe, seed);
    offen.set(name, orakel);
    try {
      return { status: 200, text: orakel(befehl, koerper) };
    } catch (e) {
      return { status: 400, text: e instanceof Error ? e.message : String(e) };
    }
  };
}
