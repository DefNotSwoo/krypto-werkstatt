import { bezout, inversesModulo, potenzModulo, wurzel } from '../../../crypto/modular';
import { faktorenAusSchluessel, zahlZuText } from '../../../crypto/rsa';
import type { Loesung } from '../../typen';
import { werteLesen } from '../../zahlen';

const loesung: Loesung = (material) => {
  const w = werteLesen(material);
  let m: bigint;
  if (w.d1 !== undefined) {
    // Das eigene Schlüsselpaar verrät p und q, damit auch jeden anderen Schlüssel.
    const [p, q] = faktorenAusSchluessel({ n: w.n, e: w.e1, d: w.d1 });
    m = potenzModulo(w.c2, inversesModulo(w.e2, (p - 1n) * (q - 1n)), w.n);
  } else {
    // c1^s · c2^t = m^(e1·s + e2·t) = m^g
    const { g, s, t } = bezout(w.e1, w.e2);
    const potenz = (potenzModulo(w.c1, s, w.n) * potenzModulo(w.c2, t, w.n)) % w.n;
    m = wurzel(potenz, Number(g));
  }
  return zahlZuText(m).match(/KW\{\w+\}/)?.[0] ?? '';
};

export default loesung;
