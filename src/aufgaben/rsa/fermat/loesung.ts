import { ggT } from '../../../crypto/modular';
import { fermatFaktoren } from '../../../crypto/primzahlen';
import { rsaEntschluesseln, rsaSchluessel, zahlZuText } from '../../../crypto/rsa';
import type { Loesung } from '../../typen';
import { werteLesen } from '../../zahlen';

/**
 * Fermat findet Faktoren nahe beieinander. Stehen sie im Verhältnis u : v,
 * liegen v · p und u · q nahe beieinander, also hilft 4 · u · v · n statt n.
 */
function zerlegen(n: bigint): bigint | null {
  const direkt = fermatFaktoren(n, 20_000);
  if (direkt) return direkt.a - direkt.b;
  for (let u = 1n; u <= 12n; u++) {
    for (let v = 1n; v <= 12n; v++) {
      if (u === v || ggT(u, v) !== 1n) continue;
      const treffer = fermatFaktoren(4n * u * v * n, 10);
      const p = treffer && ggT(treffer.a + treffer.b, n);
      if (p && p !== 1n && p !== n) return p;
    }
  }
  return null;
}

const loesung: Loesung = (material) => {
  const { n, e, c } = werteLesen(material);
  const p = zerlegen(n);
  if (!p) return '';
  return zahlZuText(rsaEntschluesseln(c, rsaSchluessel(p, n / p, e))).match(/KW\{\w+\}/)?.[0] ?? '';
};

export default loesung;
