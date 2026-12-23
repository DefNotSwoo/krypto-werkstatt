import { ggT, potenzModulo, wurzel } from './modular';

const KLEINE = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n, 43n, 47n, 53n, 59n, 61n, 67n, 71n, 73n, 79n, 83n, 89n, 97n];

/**
 * Miller-Rabin. Für Primzahlen p gilt a^(p-1) = 1, und 1 hat modulo p nur die
 * Wurzeln 1 und -1. Wer dagegen verstößt, ist sicher zusammengesetzt. Zwölf
 * Basen sind bis 3,3 · 10^24 bewiesen genug, darüber bleibt ein winziger Rest
 * an Unsicherheit.
 */
export function istPrim(n: bigint, basen = 12): boolean {
  if (n < 2n) return false;
  for (const p of KLEINE) if (n % p === 0n) return n === p;
  let [r, ungerade] = [0, n - 1n];
  for (; (ungerade & 1n) === 0n; ungerade >>= 1n) r++;
  return KLEINE.slice(0, basen).every((a) => {
    let x = potenzModulo(a, ungerade, n);
    if (x === 1n || x === n - 1n) return true;
    for (let i = 1; i < r; i++) {
      x = (x * x) % n;
      if (x === n - 1n) return true;
    }
    return false;
  });
}

/** Ungerade Primzahlen bis 2000 als gewöhnliche Zahlen, für das Sieb. */
const SIEB = Array.from({ length: 999 }, (_, i) => 2 * i + 3).filter((n) => {
  for (let t = 3; t * t <= n; t += 2) if (n % t === 0) return false;
  return true;
});

/** Kleinste Primzahl ab x, die auch die Bedingung erfüllt. */
export function primzahlAb(x: bigint, passt: (p: bigint) => boolean = () => true): bigint {
  if (x < 5_000_000n) {
    let p = x <= 2n ? 2n : x | 1n;
    while (!passt(p) || !istPrim(p)) p += p === 2n ? 1n : 2n;
    return p;
  }
  // Die Reste des Startwerts werden nur einmal berechnet. Danach verrät eine
  // kleine Rechnung, welche Kandidaten durch eine kleine Primzahl teilbar sind.
  // Bei großen Zufallszahlen genügen wenige Basen, je größer, desto sicherer.
  const start = x | 1n;
  const reste = SIEB.map((s) => Number(start % BigInt(s)));
  const basen = start >> 200n === 0n ? 12 : 5;
  for (let plus = 0; ; plus += 2) {
    if (SIEB.some((s, i) => (reste[i] + plus) % s === 0)) continue;
    const p = start + BigInt(plus);
    if (passt(p) && istPrim(p, basen)) return p;
  }
}

/**
 * Pollards Rho: Die Folge x -> x² + c läuft modulo jedem Teiler p im Kreis,
 * und zwar schon nach etwa Wurzel(p) Schritten. Zwei Läufer mit verschiedenem
 * Tempo treffen sich dort, der größte gemeinsame Teiler verrät dann p.
 */
export function pollardRho(n: bigint): bigint {
  if (n % 2n === 0n) return 2n;
  for (let c = 1n; ; c++) {
    let [langsam, schnell, d] = [2n, 2n, 1n];
    const schritt = (x: bigint) => (x * x + c) % n;
    while (d === 1n) {
      // Unterschiede sammeln, denn der ggT ist viel teurer als ein Produkt.
      const [altLangsam, altSchnell] = [langsam, schnell];
      let produkt = 1n;
      for (let i = 0; i < 100; i++) {
        langsam = schritt(langsam);
        schnell = schritt(schritt(schnell));
        produkt = (produkt * (langsam - schnell)) % n;
      }
      d = ggT(produkt, n);
      if (d !== n) continue;
      // Über das Ziel hinaus: dieselbe Strecke noch einmal einzeln.
      [langsam, schnell, d] = [altLangsam, altSchnell, 1n];
      while (d === 1n) {
        langsam = schritt(langsam);
        schnell = schritt(schritt(schnell));
        d = ggT(langsam - schnell, n);
      }
    }
    if (d !== n) return d;
  }
}

/**
 * Fermat: Jedes n = p · q ist a² - b² mit a = (p + q) / 2. Liegen p und q nah
 * beieinander, ist a kaum größer als Wurzel(n) und schnell gefunden.
 */
export function fermatFaktoren(n: bigint, maxSchritte: number): { a: bigint; b: bigint; schritte: number } | null {
  let a = wurzel(n, 2);
  if (a * a < n) a++;
  for (let schritte = 0; schritte <= maxSchritte; schritte++, a++) {
    const rest = a * a - n;
    // Quadrate enden im Sechzehnersystem nur auf 0, 1, 4 oder 9.
    const ende = rest & 15n;
    if (ende !== 0n && ende !== 1n && ende !== 4n && ende !== 9n) continue;
    const b = wurzel(rest, 2);
    if (b * b === rest) return { a, b, schritte };
  }
  return null;
}
