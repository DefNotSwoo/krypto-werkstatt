import { textZuBytes } from '../crypto/bytes';
import { sha256 } from '../crypto/sha256';

/**
 * Zufall mit Startwert: Gleicher Seed ergibt immer dieselbe Folge.
 *
 * Der Seed-Text wird mit SHA-256 auf 128 Bit Zustand verteilt, danach rechnet
 * xoshiro128**. Das ist für Aufgaben gut genug, aber NICHT kryptografisch
 * sicher: Aus einigen Ausgaben lässt sich der Zustand zurückrechnen.
 */
export class Zufall {
  private s: Uint32Array;

  constructor(seed: string) {
    const hash = sha256(textZuBytes(seed));
    const sicht = new DataView(hash.buffer);
    this.s = Uint32Array.from([0, 4, 8, 12], (i) => sicht.getUint32(i));
  }

  /** Nächste ganze Zahl von 0 bis 2^32 - 1. */
  naechste(): number {
    const s = this.s;
    const rotl = (x: number, n: number) => (x << n) | (x >>> (32 - n));
    const ergebnis = Math.imul(rotl(Math.imul(s[1], 5), 7), 9) >>> 0;
    const t = s[1] << 9;
    s[2] ^= s[0];
    s[3] ^= s[1];
    s[1] ^= s[2];
    s[0] ^= s[3];
    s[2] ^= t;
    s[3] = rotl(s[3], 11);
    return ergebnis;
  }

  /**
   * Gleichverteilte ganze Zahl von min bis max, beide eingeschlossen.
   * Werte aus dem unvollständigen Rest werden verworfen, sonst kämen kleine
   * Zahlen etwas häufiger vor ("Modulo-Bias").
   */
  ganzzahl(min: number, max: number): number {
    const anzahl = max - min + 1;
    const grenze = 2 ** 32 - (2 ** 32 % anzahl);
    let wert = this.naechste();
    while (wert >= grenze) wert = this.naechste();
    return min + (wert % anzahl);
  }

  wahl<T>(liste: readonly T[]): T {
    return liste[this.ganzzahl(0, liste.length - 1)];
  }

  /** Neue Liste in zufälliger Reihenfolge (Fisher-Yates). */
  mische<T>(liste: readonly T[]): T[] {
    const kopie = [...liste];
    for (let i = kopie.length - 1; i > 0; i--) {
      const j = this.ganzzahl(0, i);
      [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
    }
    return kopie;
  }

  bytes(anzahl: number): Uint8Array {
    return Uint8Array.from({ length: anzahl }, () => this.ganzzahl(0, 255));
  }
}
