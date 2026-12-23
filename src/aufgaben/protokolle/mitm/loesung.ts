import { bytesZuHex, bytesZuText, hexZuBytes } from '../../../crypto/bytes';
import { fingerabdruck, kanal } from '../../../crypto/dh';
import { potenzModulo } from '../../../crypto/modular';
import type { Loesung } from '../../typen';
import { werteLesen } from '../../zahlen';

/** Exponent m, dessen öffentlicher Wert denselben kurzen Fingerabdruck wie das Original hat. */
function passenderExponent(g: bigint, p: bigint, original: bigint): bigint {
  const ziel = fingerabdruck(original);
  let m = 1000n;
  for (let M = potenzModulo(g, m, p); fingerabdruck(M) !== ziel; M = (M * g) % p) m++;
  return m;
}

const loesung: Loesung = async (material, orakel) => {
  const { p, g, A, B } = werteLesen({ d: material['gruppe.txt'] });
  const feld = (antwort: string, name: string) => antwort.match(new RegExp(`^${name} = (\\w+)$`, 'm'))?.[1] ?? '';
  const geprueft = material['Kanal.java'].includes('fingerabdruck');

  // Zwei eigene Exponenten: einer für die Seite von Anna, einer für die von Bob.
  const mAnna = geprueft ? passenderExponent(g, p, B) : 1000n;
  const mBob = geprueft ? passenderExponent(g, p, A) : 2000n;

  const start = await orakel.anna(String(potenzModulo(g, mAnna, p)));
  const sAnna = potenzModulo(BigInt(feld(start, 'A')), mAnna, p);
  const frage = kanal(sAnna, 1, hexZuBytes(feld(start, 'geheim')));

  let klar = bytesZuText(frage);
  if (orakel.bob) {
    // Annas Frage für Bob neu verschlüsseln, seine Antwort für Anna.
    const mBobOeffentlich = potenzModulo(g, mBob, p);
    const sBob = potenzModulo(B, mBob, p);
    const vonBob = await orakel.bob(`${mBobOeffentlich} ${bytesZuHex(kanal(sBob, 1, frage))}`);
    const antwort = kanal(sBob, 2, hexZuBytes(feld(vonBob, 'geheim')));
    const ende = await orakel.annaweiter(bytesZuHex(kanal(sAnna, 2, antwort)));
    klar = bytesZuText(kanal(sAnna, 3, hexZuBytes(feld(ende, 'geheim'))));
  }
  return klar.match(/KW\{\w+\}/)?.[0] ?? '';
};

export default loesung;
