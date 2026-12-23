import { hatDoppelteBloecke } from '../../../crypto/betriebsarten';
import { hexZuBytes } from '../../../crypto/bytes';
import type { Loesung } from '../../typen';
import { ablesen } from '../pixelschrift';

/** Je fünf Bits sind eine Zahl von 1 bis 26 und damit ein Buchstabe. */
function buchstaben(bits: boolean[]): string {
  let text = '';
  for (let i = 0; i < bits.length; i += 5) {
    const zahl = bits.slice(i, i + 5).reduce((s, b) => 2 * s + Number(b), 0);
    text += String.fromCharCode(64 + zahl);
  }
  return text;
}

const loesung: Loesung = async (material, orakel) => {
  if (material['bild.txt']) {
    const bloecke = material['bild.txt'].split('\n').map((z) => z.match(/.{32}/g) ?? []);
    // Oben links ist Rand. Was anders aussieht, ist ein gesetzter Punkt.
    return ablesen(bloecke.map((z) => z.map((b) => b !== bloecke[0][0])));
  }
  if (material['meldungen.txt']) {
    return `KW{${buchstaben(material['meldungen.txt'].split('\n').map((z) => hatDoppelteBloecke(hexZuBytes(z))))}}`;
  }
  const anzahl = Number(material['Automat.java'].match(/FAECHER = (\d+)/)![1]);
  const bits: boolean[] = [];
  for (let fach = 1; fach <= anzahl; fach++) {
    // 64 gleiche Bytes: Egal wie viel davor steht, zwei volle Blöcke sind gleich.
    bits.push(hatDoppelteBloecke(hexZuBytes(await orakel.verschluesseln(`${fach} ${'41'.repeat(64)}`))));
  }
  return `KW{${buchstaben(bits)}}`;
};

export default loesung;
