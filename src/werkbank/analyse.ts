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
