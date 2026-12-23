import { bytesZuHex, bytesZuText, textZuBytes } from '../../crypto/bytes';

/** Steuerzeichen und Bytes außerhalb von ASCII als Punkt. */
export function sichtbar(bytes: Uint8Array): string {
  return bytesZuText(bytes.map((b) => (b >= 32 && b < 127 ? b : 46)));
}

export const hexByte = (b: number) => b.toString(16).padStart(2, '0');
export const textZuHex = (text: string) => bytesZuHex(textZuBytes(text));

/** Hex in Gruppen zu einem Block, damit man die Grenzen sieht. */
export const blockweise = (bytes: Uint8Array, trenner = ' ') =>
  (bytesZuHex(bytes).match(/.{1,32}/g) ?? []).join(trenner);

/** Umwandlungen, die jeder Lösungscode dieser Kategorie braucht. */
export const JS_HEX = `
const zuBytes = (hex) => hex.match(/../g).map((h) => parseInt(h, 16));
const zuHex = (bytes) => bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
const zuBloecken = (hex) => hex.match(/.{32}/g); // 16 Bytes sind 32 Hex-Zeichen
`.trim();
