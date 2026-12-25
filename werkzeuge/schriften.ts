import type { Plugin } from 'vite';

/**
 * Die Schriftpakete sind nach Schriftsystemen geteilt. Diese Teile kommen in den
 * Build. Griechisch gehört dazu, weil π, φ und λ auch außerhalb von Formeln stehen,
 * „extra“ wegen Zeichen wie →, ≡ und ₁.
 */
export const SCHRIFTTEILE = ['latin', 'latin-ext', 'greek', 'extra'];

/** Zerlegt die CSS-Datei eines Schriftpakets in ihre Teile mit Namen und Zeichenbereich. */
export function schriftTeile(css: string): { teil: string; block: string; bereiche: [number, number][] }[] {
  return Array.from(css.matchAll(/(?:\/\*[^*]*\*\/\s*)?@font-face\s*\{[^}]*\}/g), ([block]) => {
    const teil = block.match(/-((?:cyrillic|greek|latin)(?:-ext)?|vietnamese|extra)-wght/)?.[1];
    const bereich = block.match(/unicode-range:\s*([^;]+)/)?.[1];
    if (!teil || !bereich) throw new Error(`Unbekannter Aufbau im Schriftpaket:\n${block}`);
    const bereiche = bereich.split(',').map((b): [number, number] => {
      const [von, bis = von] = b.trim().slice(2).split('-').map((h) => parseInt(h, 16));
      return [von, bis];
    });
    return { teil, block, bereiche };
  });
}

/** Lässt Schriftteile weg, die kein Text der Seite braucht. tests/schriften.test.ts prüft das. */
export const schriften: Plugin = {
  name: 'schriften',
  enforce: 'pre',
  transform(css, id) {
    if (!/@fontsource-variable\/[^/]+\/wght\.css$/.test(id)) return;
    const code = schriftTeile(css).filter((t) => SCHRIFTTEILE.includes(t.teil)).map((t) => t.block).join('\n');
    return { code, map: null };
  },
};
