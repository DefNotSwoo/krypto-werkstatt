import { bytesZuText, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { xorPaar } from '../../../crypto/xor';
import type { Loesung } from '../../typen';

const FLAG = /KW\{\w+\}/;

/** Schiebt den bekannten Satz über die Differenz, bis darunter die Flag steht. */
function satzSchieben(differenz: Uint8Array, satz: string): string {
  const bytes = textZuBytes(satz);
  for (let i = 0; i + bytes.length <= differenz.length; i++) {
    const treffer = bytesZuText(xorPaar(differenz.slice(i), bytes)).match(FLAG);
    if (treffer) return treffer[0];
  }
  return '';
}

/** Alle Kennungen, die sich aus der Bestandsliste bilden lassen. */
const kennungen = (bestand: string[]) => bestand.flatMap((a) => bestand.map((b) => `KW{${a}_${b}}.`));

/**
 * Liest beide Nachrichten gleichzeitig. Jedes geratene Zeichen der einen legt
 * das Zeichen der anderen fest. Nur wenn beide danach noch der Anfang eines
 * bekannten Wortes sind, geht es weiter (Tiefensuche mit Zurücknehmen).
 */
function gemeinsamLesen(differenz: Uint8Array, frueher: string, bestand: string): string {
  const woerter = new Set([...frueher.split(/\s+/), ...kennungen(bestand.split('\n'))]);
  const anfaenge = new Set([...woerter].flatMap((w) => Array.from(w, (_, i) => w.slice(0, i + 1))));
  const weiter = (teil: string, z: string): string | null => {
    if (z === ' ') return woerter.has(teil) ? '' : null;
    return anfaenge.has(teil + z) ? teil + z : null;
  };

  const gesehen = new Set<string>();
  const stapel = [{ a: '', b: '', teilA: '', teilB: '' }];
  for (let s = stapel.pop(); s; s = stapel.pop()) {
    const i = s.a.length;
    if (i === differenz.length) {
      const treffer = `${s.a}\n${s.b}`.match(FLAG);
      if (treffer) return treffer[0];
      continue;
    }
    for (let c = 32; c < 126; c++) {
      const [zA, zB] = [String.fromCharCode(c), String.fromCharCode(c ^ differenz[i])];
      const [teilA, teilB] = [weiter(s.teilA, zA), weiter(s.teilB, zB)];
      if (teilA === null || teilB === null) continue;
      // Gleiche Stelle mit gleichen Wortanfängen führt zu denselben Enden.
      const lage = `${i}|${teilA}|${teilB}`;
      if (gesehen.has(lage)) continue;
      gesehen.add(lage);
      stapel.push({ a: s.a + zA, b: s.b + zB, teilA, teilB });
    }
  }
  return '';
}

const loesung: Loesung = (material) => {
  const differenz = xorPaar(hexZuBytes(material['funkspruch-1.txt']), hexZuBytes(material['funkspruch-2.txt']));
  if (material['aushang.txt']) return satzSchieben(differenz, material['aushang.txt'].slice(0, differenz.length));
  if (material['hausregel.txt']) return satzSchieben(differenz, material['hausregel.txt']);
  return gemeinsamLesen(differenz, material['fruehere.txt'], material['bestand.txt']);
};

export default loesung;
