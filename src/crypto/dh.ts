import { bytesZuHex, textZuBytes } from './bytes';
import { chinesischerRest, inversesModulo, potenzModulo, wurzel } from './modular';
import { sha256 } from './sha256';

/**
 * Schlüsselstrom für die Aufgaben: SHA-256 von "s:nr:0", "s:nr:1" und so weiter.
 * Die Nummer sorgt dafür, dass jede Nachricht einen eigenen Strom bekommt.
 */
function strom(s: bigint, nr: number, laenge: number): Uint8Array {
  const ergebnis = new Uint8Array(Math.ceil(laenge / 32) * 32);
  for (let i = 0; 32 * i < laenge; i++) ergebnis.set(sha256(textZuBytes(`${s}:${nr}:${i}`)), 32 * i);
  return ergebnis;
}

/** Ver- und Entschlüsseln mit dem gemeinsamen Geheimnis, beides ist dieselbe Rechnung. */
export function kanal(s: bigint, nr: number, daten: Uint8Array): Uint8Array {
  const schluessel = strom(s, nr, daten.length);
  return daten.map((b, i) => b ^ schluessel[i]);
}

/** Kurze Prüfzahl zum Vorlesen, die ersten drei Hex-Ziffern des Hashs. */
export const fingerabdruck = (zahl: bigint) => bytesZuHex(sha256(textZuBytes(String(zahl)))).slice(0, 3);

/**
 * Findet x mit g^x = h (mod p) und 0 <= x < ordnung mit Baby- und
 * Riesenschritten: x = i · k + j. Alle g^j kommen in eine Tabelle, dann springt
 * man von h aus in Schritten der Länge k zurück, bis ein Eintrag passt. Das
 * kostet nur Wurzel(ordnung) viele Schritte, aber auch so viel Speicher.
 */
export function diskreterLogarithmus(g: bigint, h: bigint, p: bigint, ordnung: bigint): bigint | null {
  const k = wurzel(ordnung, 2) + 1n;
  const tabelle = new Map<bigint, bigint>();
  let wert = 1n;
  for (let j = 0n; j < k; j++) {
    if (!tabelle.has(wert)) tabelle.set(wert, j);
    wert = (wert * g) % p;
  }
  const zurueck = inversesModulo(wert, p); // wert ist jetzt g^k
  let y = h % p;
  for (let i = 0n; i < k; i++) {
    const j = tabelle.get(y);
    if (j !== undefined) return i * k + j;
    y = (y * zurueck) % p;
  }
  return null;
}

/** Primteiler unterhalb der Grenze. `rest` ist 1, wenn n ganz zerlegt wurde. */
export function kleineTeiler(n: bigint, grenze: bigint): { teiler: bigint[]; rest: bigint } {
  const teiler: bigint[] = [];
  let rest = n;
  for (let t = 2n; t < grenze && rest > 1n; t++) {
    while (rest % t === 0n) {
      teiler.push(t);
      rest /= t;
    }
  }
  return { teiler, rest };
}

/**
 * Pohlig-Hellman: Zerfällt p - 1 in lauter verschiedene kleine Primzahlen q,
 * reicht es, x modulo jedem q zu bestimmen. Der chinesische Restsatz setzt die
 * Teile zusammen.
 */
export function pohligHellman(g: bigint, h: bigint, p: bigint, teiler: bigint[]): bigint | null {
  const reste: bigint[] = [];
  for (const q of teiler) {
    const hoch = (p - 1n) / q;
    const x = diskreterLogarithmus(potenzModulo(g, hoch, p), potenzModulo(h, hoch, p), p, q);
    if (x === null) return null;
    reste.push(x % q);
  }
  return chinesischerRest(reste, teiler);
}
