import { bytesZuZahl } from '../crypto/bytes';
import { primzahlAb } from '../crypto/primzahlen';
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
