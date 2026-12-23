import type { MaterialMap } from '../aufgaben/typen';

/**
 * Eigener Code bleibt je Aufgabe im Browser, auch wenn der Tab geschlossen wird.
 * Der Fortschritt liegt getrennt davon.
 */
const NAME = 'krypto-werkstatt-code';

function alle(): Record<string, unknown> {
  try {
    const wert: unknown = JSON.parse(localStorage.getItem(NAME) ?? '{}');
    return typeof wert === 'object' && wert !== null ? (wert as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function codeLaden(aufgabe: string): string | null {
  const code = alle()[aufgabe];
  return typeof code === 'string' ? code : null;
}

/** null löscht den Eintrag. */
export function codeSichern(aufgabe: string, code: string | null): void {
  const { [aufgabe]: _alt, ...rest } = alle();
  try {
    localStorage.setItem(NAME, JSON.stringify(code === null ? rest : { ...rest, [aufgabe]: code }));
  } catch {
    // Ohne Speicher bleibt der Code, solange die Werkbank offen ist.
  }
}

/** Startpunkt mit Dateien und Orakel der Aufgabe und zwei nützlichen Umwandlungen. */
export function vorlage(material: MaterialMap, befehle: { name: string; beispiel: string }[] = []): string {
  const dateien = Object.keys(material).map((d) => `//   material['${d}']`);
  const fragen =
    befehle.length === 0
      ? ''
      : `// So fragst du das Orakel, Eingabe und Antwort sind Text:\n${befehle.map((b) => `//   const antwort = await orakel.${b.name}('${b.beispiel}');`).join('\n')}\n`;
  return `${dateien.length > 0 ? `// Diese Dateien liegen als Text bereit:\n${dateien.join('\n')}` : '// Noch liegt kein Material auf der Werkbank.'}
${fragen}// console.log zeigt Zwischenergebnisse, return das Endergebnis.

const hexZuBytes = (hex) => (hex.match(/[0-9a-f]{2}/gi) ?? []).map((h) => parseInt(h, 16));
const bytesZuText = (bytes) => bytes.map((b) => String.fromCharCode(b)).join('');

console.log(bytesZuText(hexZuBytes('48 61 6c 6c 6f')));

return 'Hier steht dein Ergebnis';
`;
}
