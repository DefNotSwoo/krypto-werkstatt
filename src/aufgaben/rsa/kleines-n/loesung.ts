import { ggT } from '../../../crypto/modular';
import { pollardRho } from '../../../crypto/primzahlen';
import { rsaEntschluesseln, rsaSchluessel, zahlZuText } from '../../../crypto/rsa';
import type { Loesung } from '../../typen';
import { werteLesen } from '../../zahlen';

const loesung: Loesung = (material) => {
  const w = werteLesen(material);
  let klar: string;
  if (w.n !== undefined) {
    // Kleines n: zerlegen, Schlüssel nachbauen, alle Blöcke entschlüsseln.
    const p = pollardRho(w.n);
    const schluessel = rsaSchluessel(p, w.n / p, w.e);
    const bloecke = material['nachricht.txt'].split('\n').map(BigInt);
    klar = bloecke.map((c) => zahlZuText(rsaEntschluesseln(c, schluessel))).join('');
  } else {
    // Viele große n: Zwei mit gemeinsamer Primzahl verraten sich über den ggT.
    const n = w[`n${w.empfaenger}`];
    const p = Object.entries(w)
      .filter(([name, wert]) => /^n\d+$/.test(name) && wert !== n)
      .map(([, wert]) => ggT(wert, n))
      .find((g) => g > 1n);
    if (!p) return '';
    klar = zahlZuText(rsaEntschluesseln(w.c, rsaSchluessel(p, n / p, w.e)));
  }
  return klar.match(/KW\{\w+\}/)?.[0] ?? '';
};

export default loesung;
