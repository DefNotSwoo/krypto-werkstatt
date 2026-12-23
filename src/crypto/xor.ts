/** Verknüpft Daten Byte für Byte mit einem Schlüssel, der sich wiederholt. */
export function xor(daten: Uint8Array, schluessel: Uint8Array): Uint8Array {
  if (schluessel.length === 0) throw new Error('Der Schlüssel darf nicht leer sein.');
  return daten.map((b, i) => b ^ schluessel[i % schluessel.length]);
}

/** Sonderfall: Der Schlüssel ist ein einziges Byte. */
export function xorEinByte(daten: Uint8Array, schluessel: number): Uint8Array {
  return daten.map((b) => b ^ schluessel);
}

/** Verknüpft zwei Folgen Stelle für Stelle, so weit beide reichen. */
export function xorPaar(a: Uint8Array, b: Uint8Array): Uint8Array {
  return Uint8Array.from({ length: Math.min(a.length, b.length) }, (_, i) => a[i] ^ b[i]);
}
