import { bytesZuText, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { periode, wiederholtenXorKnacken } from '../../../crypto/wiederholterXor';
import { xor, xorPaar } from '../../../crypto/xor';
import type { Loesung } from '../../typen';

/** Der Kopf bis zum senkrechten Strich steht am Anfang jedes Protokolls. */
function perBekanntemKopf(geheim: Uint8Array, muster: string): Uint8Array {
  const kopf = textZuBytes(muster.slice(0, muster.indexOf('|') + 1));
  const folge = xorPaar(geheim, kopf);
  return folge.slice(0, periode(folge));
}

const loesung: Loesung = (material) => {
  const geheim = hexZuBytes(material['protokoll.txt']);
  const muster = material['muster.txt'];
  const schluessel = muster ? perBekanntemKopf(geheim, muster) : wiederholtenXorKnacken(geheim);
  return bytesZuText(xor(geheim, schluessel)).match(/KW\{\w+\}/)?.[0] ?? '';
};

export default loesung;
