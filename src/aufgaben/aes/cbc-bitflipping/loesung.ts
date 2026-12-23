import { bytesZuHex, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import type { Loesung } from '../../typen';

/**
 * Ändert den Klartext an `stelle` von `alt` zu `neu`. Dazu wird derselbe
 * Unterschied in den Block davor geschrieben, der beim Entschlüsseln per XOR
 * dazukommt. `stelle` zählt ab dem Anfang der übergebenen Bytes.
 */
function kippen(bytes: Uint8Array, stelle: number, alt: string, neu: string): Uint8Array {
  const [a, n] = [textZuBytes(alt), textZuBytes(neu)];
  return bytes.map((b, i) => {
    const j = i - (stelle - 16);
    return j >= 0 && j < a.length ? b ^ a[j] ^ n[j] : b;
  });
}

const loesung: Loesung = async (material, orakel) => {
  const quelltext = material['Pforte.java'];
  const zeigen = async (ticket: Uint8Array) => (await orakel.vorzeigen(bytesZuHex(ticket))).match(/KW\{\w+\}/)?.[0] ?? '';

  if (material['ticket.txt']) {
    // IV | rolle=gast;nr=...   Der IV ist hier der "Block davor".
    return zeigen(kippen(hexZuBytes(material['ticket.txt']), 16 + 'rolle='.length, 'gast', 'chef'));
  }
  if (quelltext.includes('"name="')) {
    // IV | name=11 Zeichen | ;rolle=gast;nr=   Der Block mit dem Namen wird unlesbar.
    const ticket = hexZuBytes(await orakel.ausstellen('A'.repeat(11)));
    return zeigen(kippen(ticket, 32 + ';rolle='.length, 'gast', 'chef'));
  }
  // rolle=gast;nr=12 | 34;name= und 8 Zeichen | 16 Zeichen Opfer | xrollexchefx
  const ticket = hexZuBytes(await orakel.ausstellen('A'.repeat(8 + 16) + 'xrollexchefx'));
  return zeigen(kippen(ticket, 48, 'xrollexchefx', ';rolle=chef;'));
};

export default loesung;
