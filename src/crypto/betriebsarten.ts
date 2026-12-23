import { BLOCK } from './aes';
import type { Aes } from './aes';

/** PKCS#7: Es fehlen n Bytes, also n-mal das Byte n. Volle Blöcke bekommen einen ganzen dazu. */
export function auffuellen(daten: Uint8Array): Uint8Array {
  const n = BLOCK - (daten.length % BLOCK);
  const ergebnis = new Uint8Array(daten.length + n).fill(n);
  ergebnis.set(daten);
  return ergebnis;
}

/** null, wenn das Padding nicht stimmt. */
export function paddingEntfernen(daten: Uint8Array): Uint8Array | null {
  const n = daten[daten.length - 1];
  if (daten.length === 0 || daten.length % BLOCK !== 0 || n < 1 || n > BLOCK) return null;
  for (let i = daten.length - n; i < daten.length; i++) if (daten[i] !== n) return null;
  return daten.slice(0, daten.length - n);
}

/** Zerlegt Daten in Blöcke zu 16 Bytes. */
export function bloecke(daten: Uint8Array): Uint8Array[] {
  if (daten.length % BLOCK !== 0) throw new Error('Die Länge muss ein Vielfaches von 16 Bytes sein.');
  return Array.from({ length: daten.length / BLOCK }, (_, i) => daten.slice(i * BLOCK, (i + 1) * BLOCK));
}

export function verbinden(...teile: Uint8Array[]): Uint8Array {
  const ergebnis = new Uint8Array(teile.reduce((n, t) => n + t.length, 0));
  let ab = 0;
  for (const t of teile) {
    ergebnis.set(t, ab);
    ab += t.length;
  }
  return ergebnis;
}

const xorBlock = (a: Uint8Array, b: Uint8Array) => a.map((x, i) => x ^ b[i]);

/** ECB: Jeder Block für sich. Gleiche Blöcke ergeben gleichen Geheimtext. */
export function ecbVerschluesseln(aes: Aes, daten: Uint8Array): Uint8Array {
  return verbinden(...bloecke(daten).map((b) => aes.verschluesseln(b)));
}

export function ecbEntschluesseln(aes: Aes, geheim: Uint8Array): Uint8Array {
  return verbinden(...bloecke(geheim).map((b) => aes.entschluesseln(b)));
}

/** CBC: Jeder Block wird vorher mit dem vorigen Geheimtextblock verknüpft. */
export function cbcVerschluesseln(aes: Aes, iv: Uint8Array, daten: Uint8Array): Uint8Array {
  let vorher = iv;
  return verbinden(...bloecke(daten).map((b) => (vorher = aes.verschluesseln(xorBlock(b, vorher)))));
}

export function cbcEntschluesseln(aes: Aes, iv: Uint8Array, geheim: Uint8Array): Uint8Array {
  let vorher = iv;
  return verbinden(
    ...bloecke(geheim).map((b) => {
      const klar = xorBlock(aes.entschluesseln(b), vorher);
      vorher = b;
      return klar;
    }),
  );
}

/** Kommt ein Block mehrfach vor? Bei Zufall praktisch nie, bei ECB oft. */
export function hatDoppelteBloecke(geheim: Uint8Array): boolean {
  const alle = bloecke(geheim).map(String);
  return new Set(alle).size < alle.length;
}
