/**
 * AES nach FIPS 197, selbst gebaut zum Lernen. Nicht für echte Geheimnisse:
 * Tabellenzugriffe verraten über ihre Laufzeit etwas über den Schlüssel.
 */

/** Mal x im Körper GF(2^8), mit dem Polynom x^8 + x^4 + x^3 + x + 1. */
const malX = (a: number) => ((a << 1) ^ (a & 0x80 ? 0x11b : 0)) & 0xff;

/** Multiplikation in GF(2^8): schriftlich, nur dass Addieren hier XOR ist. */
export function gfMal(a: number, b: number): number {
  let summe = 0;
  for (let faktor = a, rest = b; rest > 0; rest >>= 1, faktor = malX(faktor)) {
    if (rest & 1) summe ^= faktor;
  }
  return summe;
}

const SBOX = new Uint8Array(256);
const SBOX_ZURUECK = new Uint8Array(256);

// S-Box: erst das Inverse in GF(2^8), dann eine feste Vermischung der Bits.
// 3 erzeugt alle Zahlen außer 0. Läuft p durch die Potenzen von 3 und q durch
// die von 1/3 = 0xf6, dann sind p und q immer zueinander invers.
for (let i = 0, p = 1, q = 1; i < 255; i++, p = gfMal(p, 3), q = gfMal(q, 0xf6)) {
  const dreh = (n: number) => ((q << n) | (q >> (8 - n))) & 0xff;
  SBOX[p] = q ^ dreh(1) ^ dreh(2) ^ dreh(3) ^ dreh(4) ^ 0x63;
}
SBOX[0] = 0x63;
SBOX.forEach((s, i) => (SBOX_ZURUECK[s] = i));

const tafel = (faktor: number) => Uint8Array.from({ length: 256 }, (_, i) => gfMal(i, faktor));
const [MAL2, MAL3, MAL9, MAL11, MAL13, MAL14] = [2, 3, 9, 11, 13, 14].map(tafel);

export const BLOCK = 16;

export class Aes {
  /** Alle Rundenschlüssel hintereinander, je 16 Bytes. */
  private readonly runden: Uint8Array;

  constructor(schluessel: Uint8Array) {
    const n = schluessel.length;
    if (n !== 16 && n !== 24 && n !== 32) throw new Error('AES braucht einen Schlüssel mit 16, 24 oder 32 Bytes.');
    const w = new Uint8Array(BLOCK * (n / 4 + 7));
    w.set(schluessel);
    for (let i = n, rundenwert = 1; i < w.length; i += 4) {
      let wort = [w[i - 4], w[i - 3], w[i - 2], w[i - 1]];
      if (i % n === 0) {
        wort = [wort[1], wort[2], wort[3], wort[0]].map((b) => SBOX[b]);
        wort[0] ^= rundenwert;
        rundenwert = malX(rundenwert);
      } else if (n === 32 && i % n === 16) wort = wort.map((b) => SBOX[b]);
      for (let j = 0; j < 4; j++) w[i + j] = w[i + j - n] ^ wort[j];
    }
    this.runden = w;
  }

  /** Der Zustand liegt spaltenweise: Byte i steht in Zeile i % 4, Spalte i / 4. */
  verschluesseln(block: Uint8Array): Uint8Array {
    const letzte = this.runden.length - BLOCK;
    let s = this.mitSchluessel(block, 0);
    for (let r = BLOCK; r <= letzte; r += BLOCK) {
      // SubBytes und ShiftRows: Zeile z rückt um z Spalten nach links.
      const t = new Uint8Array(BLOCK);
      for (let i = 0; i < BLOCK; i++) t[i] = SBOX[s[(i + 4 * (i % 4)) % BLOCK]];
      // MixColumns, nur nicht in der letzten Runde
      if (r < letzte) {
        for (let c = 0; c < BLOCK; c += 4) {
          const [a, b, d, e] = [t[c], t[c + 1], t[c + 2], t[c + 3]];
          t[c] = MAL2[a] ^ MAL3[b] ^ d ^ e;
          t[c + 1] = a ^ MAL2[b] ^ MAL3[d] ^ e;
          t[c + 2] = a ^ b ^ MAL2[d] ^ MAL3[e];
          t[c + 3] = MAL3[a] ^ b ^ d ^ MAL2[e];
        }
      }
      s = this.mitSchluessel(t, r);
    }
    return s;
  }

  /** Dieselben Schritte rückwärts, jeder durch seine Umkehrung ersetzt. */
  entschluesseln(block: Uint8Array): Uint8Array {
    const letzte = this.runden.length - BLOCK;
    let s = block;
    for (let r = letzte; r > 0; r -= BLOCK) {
      const t = this.mitSchluessel(s, r);
      if (r < letzte) {
        for (let c = 0; c < BLOCK; c += 4) {
          const [a, b, d, e] = [t[c], t[c + 1], t[c + 2], t[c + 3]];
          t[c] = MAL14[a] ^ MAL11[b] ^ MAL13[d] ^ MAL9[e];
          t[c + 1] = MAL9[a] ^ MAL14[b] ^ MAL11[d] ^ MAL13[e];
          t[c + 2] = MAL13[a] ^ MAL9[b] ^ MAL14[d] ^ MAL11[e];
          t[c + 3] = MAL11[a] ^ MAL13[b] ^ MAL9[d] ^ MAL14[e];
        }
      }
      s = new Uint8Array(BLOCK);
      for (let i = 0; i < BLOCK; i++) s[(i + 4 * (i % 4)) % BLOCK] = SBOX_ZURUECK[t[i]];
    }
    return this.mitSchluessel(s, 0);
  }

  private mitSchluessel(block: Uint8Array, ab: number): Uint8Array {
    const ergebnis = new Uint8Array(BLOCK);
    for (let i = 0; i < BLOCK; i++) ergebnis[i] = block[i] ^ this.runden[ab + i];
    return ergebnis;
  }
}
