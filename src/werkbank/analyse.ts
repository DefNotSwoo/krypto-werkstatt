import { buchstabenZaehlen, DEUTSCH_PROZENT } from '../crypto/statistik';

export interface Buchstabe {
  zeichen: string;
  anzahl: number;
  prozent: number;
  deutsch: number;
}

export function buchstabenAnalyse(text: string): Buchstabe[] {
  const anzahl = buchstabenZaehlen(text);
  const summe = anzahl.reduce((a, b) => a + b, 0);
  return anzahl.map((n, i) => ({
    zeichen: String.fromCharCode(65 + i),
    anzahl: n,
    prozent: summe === 0 ? 0 : (100 * n) / summe,
    deutsch: DEUTSCH_PROZENT[i],
  }));
}

/** Häufigste Gruppen aus `laenge` Buchstaben, überlappend gezählt. */
export function haeufigsteGruppen(text: string, laenge: number, hoechstens: number): [string, number][] {
  const t = text.toUpperCase().replace(/[^A-Z]/g, '');
  const anzahl = new Map<string, number>();
  for (let i = 0; i + laenge <= t.length; i++) {
    const gruppe = t.slice(i, i + laenge);
    anzahl.set(gruppe, (anzahl.get(gruppe) ?? 0) + 1);
  }
  return [...anzahl].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, hoechstens);
}

export function haeufigsteBytes(bytes: Uint8Array, hoechstens: number): [number, number][] {
  const anzahl = new Map<number, number>();
  for (const b of bytes) anzahl.set(b, (anzahl.get(b) ?? 0) + 1);
  return [...anzahl].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, hoechstens);
}

/**
 * Zerlegt Hex in Blöcke zu 16 Bytes. Bei mehreren Zeilen bleibt die Einteilung,
 * sonst stehen `breite` Blöcke in einer Zeile. Ein kurzer Rest wird gemeldet.
 */
export function blockZeilen(text: string, breite: number): { zeilen: string[][]; fehler: string } {
  const roh = text.trim().toLowerCase().split('\n').map((z) => z.replace(/\s+/g, ''));
  if (roh.some((z) => !/^[0-9a-f]*$/.test(z))) return { zeilen: [], fehler: 'Hex erlaubt nur 0-9 und a-f.' };
  const alle = roh.map((z) => z.match(/.{1,32}/g) ?? []);
  const rest = alle.some((z) => z.some((b) => b.length < 32));
  if (rest) return { zeilen: [], fehler: 'Die Länge ist kein Vielfaches von 16 Bytes (32 Hex-Zeichen).' };
  if (alle.length > 1) return { zeilen: alle, fehler: '' };
  const zeilen: string[][] = [];
  for (let i = 0; i < alle[0].length; i += breite) zeilen.push(alle[0].slice(i, i + breite));
  return { zeilen, fehler: '' };
}

/** Alle Stellen eines Blocks, gezählt ab 1. Bei mehreren Zeilen als „Zeile.Block“. */
export function blockStellen(zeilen: string[][], block: string, mitZeile: boolean): string[] {
  let nr = 0;
  return zeilen.flatMap((zeile, z) =>
    zeile.flatMap((b, i) => {
      nr++;
      return b === block ? [mitZeile ? `${z + 1}.${i + 1}` : String(nr)] : [];
    }),
  );
}

/** Jeder Block mit seiner Anzahl, häufigste zuerst. */
export function bloeckeZaehlen(bloecke: string[]): [string, number][] {
  const anzahl = new Map<string, number>();
  for (const b of bloecke) anzahl.set(b, (anzahl.get(b) ?? 0) + 1);
  return [...anzahl].sort((a, b) => b[1] - a[1]);
}
