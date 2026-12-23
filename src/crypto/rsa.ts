import { bytesZuText, bytesZuZahl, textZuBytes, zahlZuBytes } from './bytes';
import { ggT, inversesModulo, potenzModulo } from './modular';

/**
 * RSA wie im Lehrbuch, ohne Padding. Genau so darf man es nie benutzen, die
 * Aufgaben zeigen warum.
 */
export interface RsaSchluessel {
  n: bigint;
  e: bigint;
  d: bigint;
}

/** d kehrt e um: e · d = 1 modulo (p - 1)(q - 1). */
export function rsaSchluessel(p: bigint, q: bigint, e: bigint): RsaSchluessel {
  return { n: p * q, e, d: inversesModulo(e, (p - 1n) * (q - 1n)) };
}

/** Passt e zu dieser Primzahl? Sonst gäbe es kein d. */
export const passtZu = (e: bigint) => (p: bigint) => ggT(e, p - 1n) === 1n;

export const rsaVerschluesseln = (m: bigint, { n, e }: { n: bigint; e: bigint }): bigint => {
  if (m >= n) throw new Error('Die Nachricht muss kleiner als n sein.');
  return potenzModulo(m, e, n);
};
export const rsaEntschluesseln = (c: bigint, { n, d }: { n: bigint; d: bigint }): bigint => potenzModulo(c, d, n);

export const textZuZahl = (text: string) => bytesZuZahl(textZuBytes(text));
export const zahlZuText = (zahl: bigint) => bytesZuText(zahlZuBytes(zahl));

/**
 * Zerlegt n, wenn ein zusammengehöriges Paar e, d bekannt ist. Denn e · d - 1
 * ist ein Vielfaches von (p - 1)(q - 1). Damit findet man eine Wurzel aus 1,
 * die weder 1 noch -1 ist, und die verrät einen Teiler.
 */
export function faktorenAusSchluessel({ n, e, d }: RsaSchluessel): [bigint, bigint] {
  let ungerade = e * d - 1n;
  while ((ungerade & 1n) === 0n) ungerade >>= 1n;
  for (let a = 2n; ; a++) {
    let x = potenzModulo(a, ungerade, n);
    while (x !== 1n && x !== n - 1n) {
      const quadrat = (x * x) % n;
      if (quadrat === 1n) {
        const p = ggT(x - 1n, n);
        return [p, n / p];
      }
      if (quadrat === x) break;
      x = quadrat;
    }
  }
}
