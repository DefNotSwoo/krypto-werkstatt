/** Rest, der auch bei negativen Zahlen im Bereich 0 … m-1 liegt. */
export function mod(a: number, m: number): number {
  return ((a % m) + m) % m;
}

/**
 * Verschiebt jeden Buchstaben um k Stellen im Alphabet.
 * Alle anderen Zeichen bleiben stehen. Entschlüsselt wird mit -k.
 */
export function caesar(text: string, k: number): string {
  return text.replace(/[A-Za-z]/g, (zeichen) => {
    const basis = zeichen <= 'Z' ? 65 : 97;
    return String.fromCharCode(basis + mod(zeichen.charCodeAt(0) - basis + k, 26));
  });
}

/** Zeile i wird um (start + i * schritt) verschoben. */
export function caesarJeZeile(zeilen: string[], start: number, schritt: number): string[] {
  return zeilen.map((zeile, i) => caesar(zeile, start + i * schritt));
}
