/** Relative Häufigkeit der Buchstaben A bis Z in deutschen Texten, in Prozent. */
export const DEUTSCH_PROZENT = [
  6.51, 1.89, 3.06, 5.08, 17.4, 1.66, 3.01, 4.76, 7.55, 0.27, 1.21, 3.44, 2.53,
  9.78, 2.51, 0.79, 0.02, 7.0, 7.27, 6.15, 4.35, 0.67, 1.89, 0.03, 0.04, 1.13,
];

const LOG_BUCHSTABE = DEUTSCH_PROZENT.map((p) => Math.log(p / 100));

/** Zählt A bis Z ohne Rücksicht auf Groß- und Kleinschreibung. */
export function buchstabenZaehlen(text: string): number[] {
  const anzahl = new Array<number>(26).fill(0);
  for (const zeichen of text.toUpperCase()) {
    const i = zeichen.charCodeAt(0) - 65;
    if (i >= 0 && i < 26) anzahl[i]++;
  }
  return anzahl;
}

/**
 * Wie deutsch wirkt ein Text? Je näher der Wert an 0 liegt, desto besser.
 *
 * Log-Likelihood: Für jeden Buchstaben wird der Logarithmus seiner
 * Wahrscheinlichkeit addiert. Das entspricht dem Produkt aller
 * Wahrscheinlichkeiten, läuft aber nicht gegen null.
 */
export function deutschWert(text: string): number {
  return buchstabenZaehlen(text).reduce((summe, n, i) => summe + n * LOG_BUCHSTABE[i], 0);
}

/** Wie deutschWert, aber für rohe Bytes mit Leer- und Satzzeichen. */
export function klartextWert(bytes: Uint8Array): number {
  let summe = 0;
  for (const b of bytes) {
    const klein = b | 0x20;
    if (klein >= 97 && klein <= 122) {
      // Kleinbuchstaben sind in normalem Text viel häufiger als große.
      summe += LOG_BUCHSTABE[klein - 97] + (b === klein ? Math.log(0.76) : Math.log(0.06));
    } else if (b === 32) summe += Math.log(0.14);
    else if (b > 32 && b < 127) summe += Math.log(0.001);
    else summe += Math.log(0.00001);
  }
  return summe;
}

/**
 * Koinzidenzindex: Wahrscheinlichkeit, dass zwei zufällig gezogene Buchstaben
 * eines Textes gleich sind. Deutsch liegt bei etwa 0,076, Zufall bei 0,038.
 */
export function koinzidenzindex(text: string): number {
  const anzahl = buchstabenZaehlen(text);
  const n = anzahl.reduce((a, b) => a + b, 0);
  return n < 2 ? 0 : anzahl.reduce((s, a) => s + a * (a - 1), 0) / (n * (n - 1));
}

/** Nur jeder n-te Buchstabe ab einer Startstelle (ab 0 gezählt). */
export function jederNte(text: string, n: number, start: number): string {
  return [...text.replace(/[^A-Za-z]/g, '')].filter((_, i) => i % n === start).join('');
}
