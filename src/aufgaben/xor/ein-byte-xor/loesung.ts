import { bytesZuText, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { klartextWert } from '../../../crypto/statistik';
import { xorEinByte } from '../../../crypto/xor';
import type { Loesung } from '../../typen';

const FLAG = /KW\{\w+\}/;

/** Zeilenweise: Alle Schlüssel probieren und den lesbarsten Text behalten. */
function perStatistik(zeilen: string[]): string {
  let bester = { wert: -Infinity, klar: '' };
  for (const zeile of zeilen) {
    const geheim = hexZuBytes(zeile);
    for (let k = 0; k < 256; k++) {
      const klar = xorEinByte(geheim, k);
      const wert = klartextWert(klar);
      if (wert > bester.wert) bester = { wert, klar: bytesZuText(klar) };
    }
  }
  return bester.klar.match(FLAG)?.[0] ?? '';
}

/**
 * Speicherabzug: Die Differenzen von "KW{" suchen. Der Schlüssel fällt beim
 * XOR zweier Nachbarn weg, deshalb muss er dafür nicht bekannt sein.
 */
function perDifferenz(daten: Uint8Array): string {
  const [K, W, klammer] = textZuBytes('KW{');
  for (let i = 0; i + 2 < daten.length; i++) {
    if ((daten[i] ^ daten[i + 1]) !== (K ^ W)) continue;
    if ((daten[i + 1] ^ daten[i + 2]) !== (W ^ klammer)) continue;
    const treffer = bytesZuText(xorEinByte(daten.slice(i, i + 64), daten[i] ^ K)).match(FLAG);
    if (treffer?.index === 0) return treffer[0];
  }
  return '';
}

const loesung: Loesung = (material) => {
  if (material['speicher.txt']) return perDifferenz(hexZuBytes(material['speicher.txt']));
  return perStatistik((material['meldung.txt'] ?? material['meldungen.txt']).split('\n'));
};

export default loesung;
