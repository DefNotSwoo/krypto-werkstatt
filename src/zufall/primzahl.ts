import { bytesZuZahl } from '../crypto/bytes';
import { istPrim, primzahlAb } from '../crypto/primzahlen';
import type { Zufall } from './zufall';

/** Zufällige Zahl von 0 bis 2^bits - 1. */
export function grosseZahl(zufall: Zufall, bits: number): bigint {
  const bytes = Math.ceil(bits / 8);
  return bytesZuZahl(zufall.bytes(bytes)) >> BigInt(8 * bytes - bits);
}

/** Primzahl mit genau `bits` Bits. Die oberen zwei sind 1, damit p · q genau doppelt so lang wird. */
export function primzahl(zufall: Zufall, bits: number, passt?: (p: bigint) => boolean): bigint {
  for (;;) {
    const p = primzahlAb((3n << BigInt(bits - 2)) | grosseZahl(zufall, bits - 2), passt);
    if (p >> BigInt(bits) === 0n) return p;
  }
}

const KLEINE_PRIMZAHLEN = Array.from({ length: 2000 }, (_, i) => BigInt(2 * i + 201)).filter((n) => istPrim(n));

/**
 * Primzahl p, bei der p - 1 nur aus verschiedenen kleinen Primzahlen besteht.
 * Absichtlich schwach, für Aufgaben zum diskreten Logarithmus.
 */
export function glattePrimzahl(zufall: Zufall, bits: number): bigint {
  for (;;) {
    let produkt = 2n;
    for (const q of zufall.mische(KLEINE_PRIMZAHLEN)) {
      produkt *= q;
      if (produkt.toString(2).length >= bits) break;
    }
    if (istPrim(produkt + 1n)) return produkt + 1n;
  }
}
