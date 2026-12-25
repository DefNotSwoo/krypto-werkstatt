import type { Block } from '../aufgaben/typen';

export interface Begriff {
  wort: string;
  englisch?: string;
  text: string;
}

export interface FormelEintrag {
  name: string;
  /** Schreibweise siehe formel.ts. Mehrere Zeilen stehen untereinander. */
  formel: string | string[];
  /** Jedes Zeichen der Formel mit Bedeutung. Die Tests prüfen, dass keins fehlt. */
  zeichen: [string, string][];
  /** Unter welcher Bedingung die Formel gilt. */
  gilt?: string;
}

/**
 * Ein Thema mit festem Aufbau. Es steht nur einmal im Code und kann in einer
 * Kategorie und in mehreren Wochen vorkommen, siehe plan.ts. In allen Texten
 * sind `Code`, **fett** und $Formeln$ erlaubt.
 */
export interface Thema {
  worum: Block[];
  begriffe: Begriff[];
  formeln: FormelEintrag[];
  beispiel: { titel: string; bloecke: Block[] };
  /** Zusätzliche Abschnitte, zum Beispiel eine Klappe, die einen Angriff verrät. */
  mehr?: { titel: string; bloecke: Block[] }[];
  fehler: string[];
  fragen: { frage: string; antwort: string }[];
}
