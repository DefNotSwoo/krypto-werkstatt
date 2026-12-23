/** Ohne i, l, o, 0 und 1, damit sich beim Abtippen nichts verwechseln lässt. */
const ZEICHEN = 'abcdefghjkmnpqrstuvwxyz23456789';

/** Frischer Seed aus dem sicheren Zufall des Browsers, z. B. "k7m2-x9qd". */
export function neuerSeed(): string {
  let seed = '';
  while (seed.length < 8) {
    const [byte] = crypto.getRandomValues(new Uint8Array(1));
    if (byte < 248) seed += ZEICHEN[byte % ZEICHEN.length]; // 248 = 8 * 31
  }
  return `${seed.slice(0, 4)}-${seed.slice(4)}`;
}

/** Bringt einen Seed aus einem Link in Form. Unbrauchbares ergibt null. */
export function seedPruefen(eingabe: string | null | undefined): string | null {
  const seed = (eingabe ?? '').trim().toLowerCase();
  return /^[a-z0-9-]{1,32}$/.test(seed) ? seed : null;
}
