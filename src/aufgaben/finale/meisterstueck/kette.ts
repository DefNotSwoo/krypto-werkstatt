import type { Block, Material, OrakelBefehl } from '../../typen';

/** Eine Schwachstelle in der Kette. Ihr Ergebnis öffnet die nächste Station. */
export interface Station {
  /** Neutral, denn der Titel ist schon vor dem Lösen in den Hinweisen zu sehen. */
  titel: string;
  denkanstoss: Block[];
  ansatz: Block[];
  schritt: Block[];
  /** Was die Station ergibt, für den vierten Hinweis. */
  ergebnis: Block[];
  schwachstelle: Block[];
  mathematik: Block[];
  angriff: Block[];
  absicherung: string;
}

/** Alles, was eine Schwierigkeit des Finales ausmacht, samt Geheimnissen. */
export interface Kette {
  flag: string;
  material: Material[];
  stationen: Station[];
  /** Die Stationen des Orakels nach Befehl. */
  antworten: Record<string, (eingabe: string) => string>;
  code: string;
}

/** Beschreibung eines Befehls. Die Antwort kommt aus der Kette. */
export const befehl = (name: string, beschreibung: string, eingabe: string, beispiel: string): OrakelBefehl<Kette> => ({
  name, beschreibung, eingabe, beispiel,
  antworte: (kette, text) => kette.antworten[name](text.trim()),
});

/** Bausteine der Lösungscodes. */
export const JS_GRUND = String.raw`
const zuBytes = (hex) => hex.match(/../g).map((h) => parseInt(h, 16));
const zuHex = (bytes) => bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
const text = (bytes) => bytes.map((b) => String.fromCharCode(b)).join('');
// Liest eine Zeile "name = wert" aus einer Antwort.
const feld = (t, name) => t.match(new RegExp('^' + name + ' = (.+)$', 'm'))[1];
const zahl = (t, name) => BigInt(feld(t, name));
`;

export const JS_ZAHL_TEXT = String.raw`
const zahlAlsText = (z) => {
  const hex = z.toString(16);
  return text(zuBytes(hex.length % 2 ? '0' + hex : hex));
};
`;
