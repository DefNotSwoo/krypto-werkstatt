import type { Zufall } from '../zufall/zufall';

export const STUFEN = ['leicht', 'mittel', 'schwer'] as const;
/** Schwierigkeit einer Aufgabe. */
export type Stufe = (typeof STUFEN)[number];

export type KategorieId = 'klassisch' | 'xor' | 'aes' | 'rsa' | 'protokolle' | 'finale';

/**
 * Baustein für alle Texte einer Aufgabe. Es sind reine Daten, damit Tests sie
 * ohne Oberfläche prüfen können. In Texten sind `Code`, **fett** und $Formeln$ erlaubt.
 */
export type Block =
  | { art: 'text'; text: string }
  | { art: 'liste'; punkte: string[] }
  | { art: 'formel'; text: string }
  /** Gesetzte Formel, Schreibweise siehe src/theorie/formel.ts. */
  | { art: 'mathe'; formel: string }
  | { art: 'code'; sprache: 'js' | 'text'; text: string }
  | { art: 'tabelle'; kopf: string[]; zeilen: string[][] }
  | Bild
  /** Eingeklappt, damit man bei mehreren Stationen nicht zu weit vorausliest. */
  | { art: 'klappe'; titel: string; bloecke: Block[] };

/**
 * Einfaches Schaubild als Daten. Die Oberfläche zeichnet daraus ein SVG, das auf
 * dem Handy mitschrumpft. Punkte sind [x, y], gemessen bis zur Mitte.
 */
export interface Bild {
  art: 'bild';
  /** Ersetzt das Bild für alle, die es nicht sehen. */
  beschreibung: string;
  breite: number;
  hoehe: number;
  kaesten: { ort: [number, number]; breite: number; text: string; betont?: boolean }[];
  xor?: [number, number][];
  punkte?: { ort: [number, number]; betont?: boolean }[];
  /** Freier Text ohne Kasten, etwa an Achsen. */
  texte?: { ort: [number, number]; text: string }[];
  /** Linienzüge für Funktionsverläufe. */
  kurven?: { punkte: [number, number][]; gestrichelt?: boolean }[];
  /** Verbindungen ohne Pfeilspitze, sie liegen unter den Kästen. */
  linien?: [[number, number], [number, number]][];
  /** Linienzüge, die Pfeilspitze sitzt am letzten Punkt. */
  pfeile: [number, number][][];
}

export const bild = (inhalt: Omit<Bild, 'art'>): Block => ({ art: 'bild', ...inhalt });

/** Text, der kein JavaScript ist, zum Beispiel Java oder Promela. */
export const quelltext = (inhalt: string): Block => ({ art: 'code', sprache: 'text', text: inhalt.replace(/^\n/, '').trimEnd() });
export const text = (inhalt: string): Block => ({ art: 'text', text: inhalt });
export const liste = (...punkte: string[]): Block => ({ art: 'liste', punkte });
export const formel = (inhalt: string): Block => ({ art: 'formel', text: inhalt });
export const mathe = (inhalt: string): Block => ({ art: 'mathe', formel: inhalt });
export const js = (inhalt: string): Block => ({ art: 'code', sprache: 'js', text: inhalt.trim() });
export const tabelle = (kopf: string[], zeilen: string[][]): Block => ({ art: 'tabelle', kopf, zeilen });

export const klappe = (titel: string, bloecke: Block[]): Block => ({ art: 'klappe', titel, bloecke });

/** Öffentliche Datei, die Spielende ansehen und herunterladen können. */
export interface Material {
  datei: string;
  beschreibung: string;
  inhalt: string;
}

/** Dateiname zu Inhalt. Mehr als das und das Orakel bekommt ein Angriff nicht zu sehen. */
export type MaterialMap = Record<string, string>;

/** Ein Befehl des simulierten Servers. Eingabe und Antwort sind Text, Bytes stehen als Hex darin. */
export interface OrakelBefehl<W> {
  /** Auch der Name der Funktion im Editor, zum Beispiel `orakel.pruefen`. */
  name: string;
  beschreibung: string;
  /** Beschriftung des Eingabefelds. */
  eingabe: string;
  /** Eine gültige Eingabe, für die Oberfläche und die Tests. */
  beispiel: string;
  /**
   * Wirft einen Fehler, wenn die Eingabe unlesbar ist. In `gedaechtnis` merkt sich
   * der Server etwas bis zur nächsten Anfrage, jede Verbindung beginnt leer.
   */
  antworte(w: W, eingabe: string, zufall: Zufall, gedaechtnis: Map<string, unknown>): string;
}

/** So sieht ein Angriff das Orakel: pro Befehl eine Funktion. */
export type OrakelZugang = Record<string, (eingabe: string) => Promise<string>>;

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
  /** Nur bei Aufgaben mit angreifbarem Server. Er läuft simuliert, nie im Netz. */
  orakel?(stufe: Stufe): OrakelBefehl<W>[];
  /**
   * Hinweis 4 enthält einen JS-Block. Er bekommt `material` und `orakel` und gibt
   * die Flag zurück. Die Tests führen ihn wirklich aus.
   */
  hinweise(w: W): Hinweise;
  erklaerung(w: W): Erklaerung;
}

/** Angriff in loesung.ts. Er sieht nur öffentliches Material und das Orakel, nie W. */
export type Loesung = (material: MaterialMap, orakel: OrakelZugang) => Promise<string> | string;
