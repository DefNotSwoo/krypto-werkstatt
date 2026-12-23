import type { Zufall } from '../zufall/zufall';

export const STUFEN = ['leicht', 'mittel', 'schwer'] as const;
/** Schwierigkeit einer Aufgabe. */
export type Stufe = (typeof STUFEN)[number];

export type KategorieId = 'klassisch' | 'xor' | 'aes' | 'rsa' | 'protokolle' | 'finale';

/**
 * Baustein für alle Texte einer Aufgabe. Es sind reine Daten, damit Tests sie
 * ohne Oberfläche prüfen können. In Texten sind `Code` und **fett** erlaubt.
 */
export type Block =
  | { art: 'text'; text: string }
  | { art: 'liste'; punkte: string[] }
  | { art: 'formel'; text: string }
  | { art: 'code'; sprache: 'js' | 'text'; text: string }
  | { art: 'tabelle'; kopf: string[]; zeilen: string[][] };

export const text = (inhalt: string): Block => ({ art: 'text', text: inhalt });
export const liste = (...punkte: string[]): Block => ({ art: 'liste', punkte });
export const formel = (inhalt: string): Block => ({ art: 'formel', text: inhalt });
export const js = (inhalt: string): Block => ({ art: 'code', sprache: 'js', text: inhalt.trim() });
export const tabelle = (kopf: string[], zeilen: string[][]): Block => ({ art: 'tabelle', kopf, zeilen });

/** Öffentliche Datei, die Spielende ansehen und herunterladen können. */
export interface Material {
  datei: string;
  beschreibung: string;
  inhalt: string;
}

/** Dateiname zu Inhalt. Mehr bekommt ein Angriff nicht zu sehen. */
export type MaterialMap = Record<string, string>;

/** Denkanstoß, Ansatz, erster Schritt, vollständige Lösung. */
export type Hinweise = [Block[], Block[], Block[], Block[]];

export interface Erklaerung {
  schwachstelle: Block[];
  mathematik: Block[];
  angriff: Block[];
  absicherung: Block[];
}

/**
 * Eine Aufgabe ist ein Generator. `erzeuge` ist die einzige Stelle mit Zufall
 * und liefert W, also alle Werte einer Variante samt Geheimnissen. Alles
 * andere wird aus W abgeleitet und passt deshalb immer zur Variante.
 */
export interface Aufgabe<W = unknown> {
  id: string;
  /** Erhöhen, sobald derselbe Seed eine andere Aufgabe ergeben würde. */
  version: number;
  titel: string;
  /** Ein Satz für die Aufgabenkarte, ohne die Lösung zu verraten. */
  kurz: string;
  kategorie: KategorieId;
  /** Empfohlene Reihenfolge innerhalb der Kategorie. */
  reihenfolge: number;
  vorwissen: string[];
  punkte: Record<Stufe, number>;
  /** SVG-Pfad in einem Feld von 48 x 48 für das Werkzeug an der Wand. */
  symbol: string;

  erzeuge(zufall: Zufall, stufe: Stufe): W;
  flag(w: W): string;
  geschichte(w: W): Block[];
  ziel(w: W): Block[];
  material(w: W): Material[];
  /**
   * Hinweis 4 enthält einen JS-Block. Er bekommt `material` und gibt die Flag
   * zurück. Die Tests führen ihn wirklich aus.
   */
  hinweise(w: W): Hinweise;
  erklaerung(w: W): Erklaerung;
}

/** Angriff in loesung.ts. Er sieht nur öffentliches Material, nie W. */
export type Loesung = (material: MaterialMap) => Promise<string> | string;
