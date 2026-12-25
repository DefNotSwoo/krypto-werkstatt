import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SCHRIFTTEILE, schriftTeile } from '../werkzeuge/schriften';

const quellen = import.meta.glob<string>(['../src/**/*.{ts,tsx,js}', '../index.html'], { eager: true, query: '?raw', import: 'default' });
const zeichen = [...new Set(Object.values(quellen).join(''))].map((z) => z.codePointAt(0)!);

describe.each(['bitter', 'source-sans-3'])('Schrift %s', (schrift) => {
  const teile = schriftTeile(readFileSync(`node_modules/@fontsource-variable/${schrift}/wght.css`, 'utf8'));
  const kann = (t: (typeof teile)[number], z: number) => t.bereiche.some(([von, bis]) => z >= von && z <= bis);
  const behalten = teile.filter((t) => SCHRIFTTEILE.includes(t.teil));
  const entfernt = teile.filter((t) => !SCHRIFTTEILE.includes(t.teil));

  it('besteht aus behaltenen und entfernten Teilen', () => {
    expect(zeichen.length).toBeGreaterThan(100);
    expect(behalten.length).toBeGreaterThanOrEqual(2);
    expect(entfernt.length).toBeGreaterThanOrEqual(3);
  });

  // Schlägt dieser Test fehl, gehört der genannte Teil in SCHRIFTTEILE (werkzeuge/schriften.ts).
  it('kein Zeichen der Seite braucht einen entfernten Teil', () => {
    const fehlt = zeichen
      .filter((z) => !behalten.some((t) => kann(t, z)))
      .flatMap((z) => entfernt.filter((t) => kann(t, z)).map((t) => `${String.fromCodePoint(z)} steht im Teil ${t.teil}`));
    expect(fehlt).toEqual([]);
  });
});
