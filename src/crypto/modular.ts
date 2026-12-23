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

/**
 * basis^exponent mod m durch Quadrieren und Multiplizieren. Ein Exponent mit
 * 2000 Bit braucht so nur rund 3000 Schritte statt 2^2000.
 */
export function potenzModulo(basis: bigint, exponent: bigint, m: bigint): bigint {
  if (exponent < 0n) return potenzModulo(inversesModulo(basis, m), -exponent, m);
  let ergebnis = mod(1n, m);
  let b = mod(basis, m);
  for (let e = exponent; e > 0n; e >>= 1n) {
    if (e & 1n) ergebnis = (ergebnis * b) % m;
    b = (b * b) % m;
  }
  return ergebnis;
}

export function ggT(a: bigint, b: bigint): bigint {
  let [x, y] = [a < 0n ? -a : a, b < 0n ? -b : b];
  while (y !== 0n) [x, y] = [y, x % y];
  return x;
}

/** Findet s und t mit a · s + b · t = ggT(a, b). */
export function bezout(a: bigint, b: bigint): { g: bigint; s: bigint; t: bigint } {
  let [r0, r1] = [a, b];
  let [s0, s1] = [1n, 0n];
  while (r1 !== 0n) {
    const q = r0 / r1;
    [r0, r1] = [r1, r0 - q * r1];
    [s0, s1] = [s1, s0 - q * s1];
  }
  return { g: r0, s: s0, t: b === 0n ? 0n : (r0 - a * s0) / b };
}

/**
 * Ganzzahlige k-te Wurzel, abgerundet. Newton-Verfahren: Der Startwert liegt
 * über der Wurzel, jeder Schritt führt näher heran, bis es nicht mehr kleiner wird.
 */
export function wurzel(x: bigint, k: number): bigint {
  if (x < 0n || k < 1) throw new Error('Wurzeln gibt es hier nur aus Zahlen ab 0 und mit einem Grad ab 1.');
  if (x < 2n) return x;
  const grad = BigInt(k);
  let w = 1n << BigInt(Math.ceil((x.toString(16).length * 4) / k));
  for (;;) {
    const naechste = ((grad - 1n) * w + x / w ** (grad - 1n)) / grad;
    if (naechste >= w) return w;
    w = naechste;
  }
}

/**
 * Chinesischer Restsatz: die eine Zahl unter m1 · m2 · …, die bei jeder
 * Teilung den passenden Rest lässt. Die Module dürfen keine Teiler teilen.
 */
export function chinesischerRest(reste: bigint[], module: bigint[]): bigint {
  const produkt = module.reduce((a, b) => a * b, 1n);
  const summe = reste.reduce((s, r, i) => {
    const andere = produkt / module[i];
    return s + r * andere * inversesModulo(andere, module[i]);
  }, 0n);
  return mod(summe, produkt);
}
