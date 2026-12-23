import { caesarJeZeile } from '../../../crypto/caesar';
import { deutschWert } from '../../../crypto/statistik';
import type { Loesung } from '../../typen';

/**
 * Probiert alle 26 * 26 Kombinationen aus Start und Schritt und behält den
 * Text, der am ehesten deutsch ist. Schritt 0 deckt die einfachen Stufen ab.
 */
const loesung: Loesung = (material) => {
  const zeilen = material['geheimtext.txt'].split('\n');
  let bester = { wert: -Infinity, klar: '' };
  for (let schritt = 0; schritt < 26; schritt++) {
    for (let start = 0; start < 26; start++) {
      const klar = caesarJeZeile(zeilen, -start, -schritt).join('');
      const wert = deutschWert(klar);
      if (wert > bester.wert) bester = { wert, klar };
    }
  }
  const flag = bester.klar.match(/KW\{\w+\}/);
  if (flag) return flag[0];
  return `KW{${bester.klar.replace(/ /g, '').split('CODEWORTLAUTET')[1]}}`;
};

export default loesung;
