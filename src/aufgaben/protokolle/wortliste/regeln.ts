import { textZuBytes } from '../../../crypto/bytes';
import { sha256 } from '../../../crypto/sha256';
import type { Stufe } from '../../typen';

export const RUNDEN = 20;

/** Ersetzungen aus dem Merkblatt der Stufe "schwer". */
export const TAUSCH: [string, string][] = [['a', '4'], ['e', '3'], ['i', '1'], ['o', '0'], ['s', '5']];

/** Alle Passwörter, die nach den Regeln der Stufe aus einem Wort entstehen können. */
export function kandidaten(wort: string, stufe: Stufe): string[] {
  if (stufe === 'leicht') return [wort];
  if (stufe === 'mittel') return Array.from({ length: 90 }, (_, i) => wort + (i + 10));
  let formen = [wort, wort[0].toUpperCase() + wort.slice(1)];
  for (const [alt, neu] of TAUSCH) {
    if (wort.includes(alt)) formen = formen.flatMap((f) => [f, f.replaceAll(alt, neu)]);
  }
  return [...new Set(formen)];
}

/** Hash, wie ihn die Anmeldung der jeweiligen Stufe speichert. */
export function passwortHash(passwort: string, salt: string, stufe: Stufe): Uint8Array {
  let h = sha256(textZuBytes(salt + passwort));
  if (stufe === 'schwer') for (let i = 1; i < RUNDEN; i++) h = sha256(h);
  return h;
}
