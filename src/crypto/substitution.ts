export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Ersetzt jeden Buchstaben durch den an gleicher Stelle im Schlüsselalphabet.
 * Groß- und Kleinschreibung sowie alle anderen Zeichen bleiben erhalten.
 */
export function ersetze(text: string, von: string, nach: string): string {
  return text.replace(/[A-Za-z]/g, (zeichen) => {
    const neu = nach[von.indexOf(zeichen.toUpperCase())];
    return zeichen <= 'Z' ? neu : neu.toLowerCase();
  });
}

export const substitutionVerschluesseln = (text: string, schluessel: string) => ersetze(text, ALPHABET, schluessel);
export const substitutionEntschluesseln = (text: string, schluessel: string) => ersetze(text, schluessel, ALPHABET);

/** Schlüsselalphabet aus einem Wort: erst dessen Buchstaben, dann der Rest von A bis Z. */
export function schluesselalphabet(wort: string): string {
  return [...new Set(wort + ALPHABET)].join('');
}
