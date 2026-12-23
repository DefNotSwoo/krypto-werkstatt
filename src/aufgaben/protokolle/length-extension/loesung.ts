import { bytesZuHex, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { verbinden } from '../../../crypto/betriebsarten';
import { sha256Fortsetzen, sha256Padding } from '../../../crypto/sha256';
import type { Loesung } from '../../typen';

const ANHANG = textZuBytes(';artikel=tresor');

const loesung: Loesung = async (material, orakel) => {
  const [, daten, signatur] = material['lieferschein.txt'].match(/daten = (.+)\nsignatur = ([0-9a-f]+)/)!;
  const bekannt = material['Kasse.java'].match(/geheimnis = new byte\[(\d+)\]/)?.[1];
  const laengen = bekannt ? [Number(bekannt)] : Array.from({ length: 33 }, (_, i) => 8 + i);

  // Fehlt das letzte Byte der Signatur, kommen dafür 256 Werte infrage.
  const fehlt = 32 - signatur.length / 2;
  const enden = fehlt === 0 ? [''] : Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'));

  for (const laenge of laengen) {
    const alt = laenge + daten.length;
    const padding = sha256Padding(alt);
    const gefaelscht = bytesZuHex(verbinden(textZuBytes(daten), padding, ANHANG));
    for (const ende of enden) {
      const neu = bytesZuHex(sha256Fortsetzen(hexZuBytes(signatur + ende), alt + padding.length, ANHANG));
      const antwort = await orakel.einloesen(`${gefaelscht} ${neu.slice(0, signatur.length)}`);
      const flag = antwort.match(/KW\{\w+\}/);
      if (flag) return flag[0];
    }
  }
  return '';
};

export default loesung;
