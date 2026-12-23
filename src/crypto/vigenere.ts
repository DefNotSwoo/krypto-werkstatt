import { caesar } from './caesar';
import { deutschWert, jederNte } from './statistik';

/**
 * Jeder Buchstabe bekommt eine eigene Caesar-Verschiebung aus dem Schlüsselwort.
 * Der Schlüssel rückt nur bei Buchstaben weiter, nicht bei Leerzeichen.
 */
function vigenere(text: string, schluessel: string, richtung: 1 | -1): string {
  let i = 0;
  return text.replace(/[A-Za-z]/g, (zeichen) => {
    const verschiebung = schluessel.charCodeAt(i++ % schluessel.length) - 65;
    return caesar(zeichen, richtung * verschiebung);
  });
}

export const vigenereVerschluesseln = (text: string, schluessel: string) => vigenere(text, schluessel, 1);
export const vigenereEntschluesseln = (text: string, schluessel: string) => vigenere(text, schluessel, -1);

/** Bester Schlüssel, wenn er genau `laenge` Buchstaben hat: jede Spalte ist ein eigener Caesar. */
export function schluesselRaten(geheim: string, laenge: number): { schluessel: string; wert: number } {
  let schluessel = '';
  let wert = 0;
  for (let spalte = 0; spalte < laenge; spalte++) {
    const inhalt = jederNte(geheim, laenge, spalte);
    let bester = { k: 0, wert: -Infinity };
    for (let k = 0; k < 26; k++) {
      const w = deutschWert(caesar(inhalt, -k));
      if (w > bester.wert) bester = { k, wert: w };
    }
    schluessel += String.fromCharCode(65 + bester.k);
    wert += bester.wert;
  }
  return { schluessel, wert };
}

/**
 * Probiert alle Schlüssellängen. Längere Schlüssel passen sich jedem Text ein
 * wenig besser an, auch falschem. Jeder weitere Buchstabe kostet deshalb
 * Strafpunkte, sonst gewänne oft das Doppelte der wahren Länge.
 */
export function vigenereKnacken(geheim: string, maxLaenge = 16): string {
  let bester = { schluessel: 'A', wert: -Infinity };
  for (let laenge = 1; laenge <= maxLaenge; laenge++) {
    const { schluessel, wert } = schluesselRaten(geheim, laenge);
    if (wert - 8 * laenge > bester.wert) bester = { schluessel, wert: wert - 8 * laenge };
  }
  return bester.schluessel;
}
