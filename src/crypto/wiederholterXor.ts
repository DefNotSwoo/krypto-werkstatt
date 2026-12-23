import { klartextWert } from './statistik';
import { xor, xorEinByte } from './xor';

/** Anzahl verschiedener Bits in einem Byte-Unterschied. */
function einsen(byte: number): number {
  let n = 0;
  for (let b = byte; b > 0; b >>= 1) n += b & 1;
  return n;
}

/**
 * Hamming-Abstand der Daten zu sich selbst, um `versatz` Bytes verschoben, in
 * Bits je Byte. Ist der Versatz ein Vielfaches der Schlüssellänge, fällt der
 * Schlüssel weg. Übrig bleibt Text gegen Text, und der ist sich ähnlicher.
 */
export function bitAbstand(daten: Uint8Array, versatz: number): number {
  const paare = daten.length - versatz;
  let summe = 0;
  for (let i = 0; i < paare; i++) summe += einsen(daten[i] ^ daten[i + versatz]);
  return summe / paare;
}

/** Bester Schlüssel fester Länge: Jede Spalte ist ein eigenes Ein-Byte-XOR. */
export function xorSchluesselRaten(geheim: Uint8Array, laenge: number): Uint8Array {
  return Uint8Array.from({ length: laenge }, (_, spalte) => {
    const inhalt = geheim.filter((_, i) => i % laenge === spalte);
    let bester = { k: 0, wert: -Infinity };
    for (let k = 0; k < 256; k++) {
      const wert = klartextWert(xorEinByte(inhalt, k));
      if (wert > bester.wert) bester = { k, wert };
    }
    return bester.k;
  });
}

/**
 * Erst die Länge, dann den Schlüssel. Der Bit-Abstand ist auch bei Vielfachen
 * der Länge klein, deshalb werden mehrere Kandidaten ausgerechnet. Jedes Byte
 * Schlüssel kostet Strafpunkte, damit der kürzeste passende gewinnt.
 */
export function wiederholtenXorKnacken(geheim: Uint8Array, maxLaenge = 40): Uint8Array {
  const laengen = Array.from({ length: maxLaenge }, (_, i) => i + 1)
    .map((n) => ({ n, abstand: bitAbstand(geheim, n) }))
    .sort((a, b) => a.abstand - b.abstand)
    .slice(0, 8);
  let bester: { schluessel: Uint8Array; wert: number } = { schluessel: Uint8Array.of(0), wert: -Infinity };
  for (const { n } of laengen) {
    const schluessel = xorSchluesselRaten(geheim, n);
    const wert = klartextWert(xor(geheim, schluessel)) - 8 * n;
    if (wert > bester.wert) bester = { schluessel, wert };
  }
  return bester.schluessel;
}

/** Kürzeste Periode einer Folge, zum Beispiel 3 für abcabcab. */
export function periode(folge: Uint8Array): number {
  let p = 1;
  while (p < folge.length && folge.some((b, i) => i >= p && b !== folge[i - p])) p++;
  return p;
}
