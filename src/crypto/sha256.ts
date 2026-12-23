/** SHA-256 nach FIPS 180-4. */

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

const START = [
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
];

const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

/**
 * Was SHA-256 an eine Nachricht mit `laenge` Bytes anhängt: 0x80, Nullen und
 * die Länge in Bit, bis ein Vielfaches von 64 Bytes erreicht ist. Es hängt nur
 * von der Länge ab, nicht vom Inhalt.
 */
export function sha256Padding(laenge: number): Uint8Array {
  const fuellung = new Uint8Array(Math.ceil((laenge + 9) / 64) * 64 - laenge);
  fuellung[0] = 0x80;
  new DataView(fuellung.buffer).setBigUint64(fuellung.length - 8, BigInt(laenge) * 8n);
  return fuellung;
}

/** Verarbeitet einen 64-Byte-Block und verändert dabei den Zustand. */
function verdichte(zustand: Uint32Array, block: DataView): void {
  const w = new Uint32Array(64);
  for (let i = 0; i < 16; i++) w[i] = block.getUint32(4 * i);
  for (let i = 16; i < 64; i++) {
    const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
    const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
    w[i] = w[i - 16] + s0 + w[i - 7] + s1;
  }

  let [a, b, c, d, e, f, g, h] = zustand;
  for (let i = 0; i < 64; i++) {
    const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
    const auswahl = (e & f) ^ (~e & g);
    const t1 = (h + S1 + auswahl + K[i] + w[i]) | 0;
    const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
    const mehrheit = (a & b) ^ (a & c) ^ (b & c);
    const t2 = (S0 + mehrheit) | 0;
    h = g;
    g = f;
    f = e;
    e = (d + t1) | 0;
    d = c;
    c = b;
    b = a;
    a = (t1 + t2) | 0;
  }
  [a, b, c, d, e, f, g, h].forEach((wert, i) => {
    zustand[i] += wert;
  });
}

export function sha256(nachricht: Uint8Array): Uint8Array {
  return weiterrechnen(new Uint32Array(START), 0, nachricht);
}

/**
 * Rechnet an einem fertigen Hash weiter, ohne den Anfang der Nachricht zu
 * kennen. Das geht, weil der Hash genau der innere Zustand nach dem letzten
 * Block ist. `bisher` zählt alle Bytes davor samt Padding.
 */
export function sha256Fortsetzen(hash: Uint8Array, bisher: number, mehr: Uint8Array): Uint8Array {
  const sicht = new DataView(hash.buffer, hash.byteOffset);
  return weiterrechnen(Uint32Array.from({ length: 8 }, (_, i) => sicht.getUint32(4 * i)), bisher, mehr);
}

function weiterrechnen(zustand: Uint32Array, bisher: number, nachricht: Uint8Array): Uint8Array {
  const fuellung = sha256Padding(bisher + nachricht.length);
  const voll = new Uint8Array(nachricht.length + fuellung.length);
  voll.set(nachricht);
  voll.set(fuellung, nachricht.length);
  for (let i = 0; i < voll.length; i += 64) {
    verdichte(zustand, new DataView(voll.buffer, i, 64));
  }
  const ergebnis = new Uint8Array(32);
  const sicht = new DataView(ergebnis.buffer);
  zustand.forEach((wort, i) => sicht.setUint32(4 * i, wort));
  return ergebnis;
}
