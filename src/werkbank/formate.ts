import {
  base64ZuBytes, binaerZuBytes, bytesZuBase64, bytesZuBinaer, bytesZuHex, bytesZuText, hexZuBytes, textZuBytes,
} from '../crypto/bytes';

export const FORMATE = ['text', 'hex', 'base64', 'binaer'] as const;
export type Format = (typeof FORMATE)[number];

export const FORMAT_NAME: Record<Format, string> = { text: 'Text', hex: 'Hex', base64: 'Base64', binaer: 'Binär' };

const LESEN: Record<Format, (eingabe: string) => Uint8Array> = {
  text: textZuBytes,
  hex: hexZuBytes,
  base64: base64ZuBytes,
  binaer: binaerZuBytes,
};
const SCHREIBEN: Record<Format, (bytes: Uint8Array) => string> = {
  text: bytesZuText,
  hex: bytesZuHex,
  base64: bytesZuBase64,
  binaer: bytesZuBinaer,
};

export type Gelesen = { bytes: Uint8Array; fehler: null } | { bytes: null; fehler: string };

/** Alle Formate treffen sich bei Bytes. So reichen vier Leser und vier Schreiber. */
export function lies(format: Format, eingabe: string): Gelesen {
  try {
    return { bytes: LESEN[format](eingabe), fehler: null };
  } catch (e) {
    return { bytes: null, fehler: e instanceof Error ? e.message : 'Unlesbare Eingabe.' };
  }
}

export const schreibe = (format: Format, bytes: Uint8Array): string => SCHREIBEN[format](bytes);

/** Ergibt die Umwandlung in Text und zurück wieder dieselben Bytes? */
export function istText(bytes: Uint8Array): boolean {
  const zurueck = textZuBytes(bytesZuText(bytes));
  return zurueck.length === bytes.length && zurueck.every((b, i) => b === bytes[i]);
}
