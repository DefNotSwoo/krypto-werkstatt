import { chinesischerRest, wurzel } from '../../../crypto/modular';
import { zahlZuText } from '../../../crypto/rsa';
import type { Loesung } from '../../typen';
import { werteLesen } from '../../zahlen';

const loesung: Loesung = (material) => {
  const w = werteLesen(material);
  // Bei drei Empfängern setzt der Restsatz m³ aus den drei Resten zusammen.
  const [c, n] = w.n1
    ? [chinesischerRest([w.c1, w.c2, w.c3], [w.n1, w.n2, w.n3]), w.n1 * w.n2 * w.n3]
    : [w.c, w.n];
  // Sonst ist m³ = c + k · n mit kleinem k. Bei k = 0 wurde nie reduziert.
  for (let k = 0n; k < 20_000n; k++) {
    const wuerfel = c + k * n;
    const m = wurzel(wuerfel, 3);
    if (m ** 3n === wuerfel) return zahlZuText(m).match(/KW\{\w+\}/)?.[0] ?? '';
  }
  return '';
};

export default loesung;
