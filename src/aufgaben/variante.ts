import { Zufall } from '../zufall/zufall';
import type { Aufgabe, Block, Erklaerung, Hinweise, Material, MaterialMap, Stufe } from './typen';

/** Eine fertig erzeugte Aufgabe mit allen Texten. */
export interface Variante {
  schluessel: string;
  stufe: Stufe;
  seed: string;
  flag: string;
  geschichte: Block[];
  ziel: Block[];
  material: Material[];
  hinweise: Hinweise;
  erklaerung: Erklaerung;
}

/** Eindeutiger Name einer Variante, auch für den gespeicherten Fortschritt. */
export function variantenSchluessel(aufgabe: Aufgabe, stufe: Stufe, seed: string): string {
  return [aufgabe.id, `v${aufgabe.version}`, stufe, seed].join('|');
}

export function baueVariante(aufgabe: Aufgabe, stufe: Stufe, seed: string): Variante {
  const schluessel = variantenSchluessel(aufgabe, stufe, seed);
  // Der ganze Schlüssel ist der Startwert. So ergibt derselbe Seed bei zwei
  // Aufgaben oder Stufen keine zusammenhängenden Zufallszahlen.
  const w = aufgabe.erzeuge(new Zufall(schluessel), stufe);
  return {
    schluessel,
    stufe,
    seed,
    flag: aufgabe.flag(w),
    geschichte: aufgabe.geschichte(w),
    ziel: aufgabe.ziel(w),
    material: aufgabe.material(w),
    hinweise: aufgabe.hinweise(w),
    erklaerung: aufgabe.erklaerung(w),
  };
}

export function materialMap(material: Material[]): MaterialMap {
  return Object.fromEntries(material.map((m) => [m.datei, m.inhalt]));
}

export type FlagErgebnis = 'richtig' | 'falsch' | 'format';

/** Falsches Format zählt nicht als Fehlversuch, deshalb ein eigenes Ergebnis. */
export function pruefeFlag(eingabe: string, flag: string): FlagErgebnis {
  const sauber = eingabe.trim().toUpperCase();
  if (!/^KW\{[^{}\s]+\}$/.test(sauber)) return 'format';
  return sauber === flag.toUpperCase() ? 'richtig' : 'falsch';
}
