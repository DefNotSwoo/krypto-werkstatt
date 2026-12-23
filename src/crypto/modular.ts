/** Rest, der auch bei negativen Zahlen zwischen 0 und m - 1 liegt. */
export function mod(a: bigint, m: bigint): bigint {
  const r = a % m;
  return r < 0n ? r + m : r;
}

/**
 * Inverses modulo m mit dem erweiterten euklidischen Algorithmus. In jeder
 * Runde gilt: r ≡ a · s (mod m). Am Ende ist r der größte gemeinsame Teiler.
 */
export function inversesModulo(a: bigint, m: bigint): bigint {
  let [r0, r1] = [mod(a, m), m];
  let [s0, s1] = [1n, 0n];
  while (r1 !== 0n) {
    const q = r0 / r1;
    [r0, r1] = [r1, r0 - q * r1];
    [s0, s1] = [s1, s0 - q * s1];
  }
  if (r0 !== 1n) throw new Error('Kein Inverses: a und m haben einen gemeinsamen Teiler.');
  return mod(s0, m);
}
