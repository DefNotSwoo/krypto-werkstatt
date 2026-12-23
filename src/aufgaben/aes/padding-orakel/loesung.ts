import { bloecke, paddingEntfernen, verbinden } from '../../../crypto/betriebsarten';
import { bytesZuHex, bytesZuText, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import type { Loesung } from '../../typen';

/** Hat eine Nachricht aus Vorblock und Block gültiges Padding? */
type Pruefung = (davor: Uint8Array, block: Uint8Array) => Promise<boolean>;

/**
 * Findet D_k(block), also den Block nach AES, aber vor dem XOR mit dem vorigen
 * Geheimtextblock. Von hinten nach vorn: Für das Padding n müssen die letzten n
 * Bytes alle n ergeben. Die schon bekannten lassen sich passend einstellen,
 * für das nächste werden alle 256 Werte probiert.
 */
export async function zwischenwert(block: Uint8Array, gueltig: Pruefung): Promise<Uint8Array> {
  const z = new Uint8Array(16);
  for (let stelle = 15; stelle >= 0; stelle--) {
    const n = 16 - stelle;
    const davor = z.map((b, i) => (i > stelle ? b ^ n : 0));
    for (let versuch = 0; versuch < 256; versuch++) {
      davor[stelle] = versuch;
      if (!(await gueltig(davor, block))) continue;
      if (stelle === 15) {
        // Vielleicht endet der Text zufällig auf 02 02. Dann stört eine
        // Änderung am vorletzten Byte, bei 01 dagegen nicht.
        davor[14] ^= 1;
        const sicher = await gueltig(davor, block);
        davor[14] ^= 1;
        if (!sicher) continue;
      }
      z[stelle] = versuch ^ n;
      break;
    }
  }
  return z;
}

const xor = (a: Uint8Array, b: Uint8Array) => a.map((x, i) => x ^ b[i]);

const loesung: Loesung = async (material, orakel) => {
  const frage = orakel.pruefen ?? orakel.senden;
  const roh = (davor: Uint8Array, block: Uint8Array) => frage(bytesZuHex(verbinden(davor, block)));

  // Fast jede zufällige Nachricht hat falsches Padding. Die häufigste Antwort
  // auf beliebige Eingaben ist deshalb die Fehlermeldung, die uns interessiert.
  const anzahl = new Map<string, number>();
  for (let i = 0; i < 16; i++) {
    const antwort = await roh(new Uint8Array(16).fill(i), new Uint8Array(16));
    anzahl.set(antwort, (anzahl.get(antwort) ?? 0) + 1);
  }
  const falsch = [...anzahl].sort((a, b) => b[1] - a[1])[0][0];
  const gueltig: Pruefung = async (davor, block) => (await roh(davor, block)) !== falsch;

  if (material['nachricht.txt']) {
    const [iv, ...rest] = bloecke(hexZuBytes(material['nachricht.txt']));
    let vorher = iv;
    let klar = new Uint8Array(0);
    for (const block of rest) {
      klar = new Uint8Array(verbinden(klar, xor(await zwischenwert(block, gueltig), vorher)));
      vorher = block;
    }
    return bytesZuText(paddingEntfernen(klar) ?? klar).match(/KW\{\w+\}/)?.[0] ?? '';
  }

  // Rückwärts verschlüsseln: Der letzte Block ist beliebig, jeder Vorgänger
  // wird so gewählt, dass der gewünschte Klartext herauskommt.
  const wunsch = material['befehle.txt'].match(/^tresor.*$/m)![0].trim();
  const fuellung = 16 - (wunsch.length % 16);
  const klar = bloecke(verbinden(textZuBytes(wunsch), new Uint8Array(fuellung).fill(fuellung)));
  let block: Uint8Array = new Uint8Array(16);
  let nachricht = block;
  for (const p of klar.reverse()) {
    block = xor(await zwischenwert(block, gueltig), p);
    nachricht = verbinden(block, nachricht);
  }
  return (await frage(bytesZuHex(nachricht))).match(/KW\{\w+\}/)?.[0] ?? '';
};

export default loesung;
