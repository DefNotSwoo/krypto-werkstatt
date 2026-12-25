import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

/** Ein Eintrag aus der Lizenzliste, die Vite beim Bauen erzeugt (build.license). */
export interface Paket {
  name: string;
  version: string;
  identifier?: string;
  text?: string;
}

/** Vite schreibt seine Liste hierhin, das Plugin macht daraus die lesbare Datei. */
export const VITE_LISTE = 'lizenzen.json';
const DATEI = 'lizenzen.txt';
const LINIE = '='.repeat(72);

/** Name des Pakets, aus dem eine Datei stammt, sonst null. */
export function paketName(pfad: string): string | null {
  const rest = pfad.replaceAll('\\', '/').split('node_modules/').slice(1).pop();
  return rest?.match(/^(?:@[^/]+\/)?[^/]+/)?.[0] ?? null;
}

/**
 * Baut die Textdatei mit allen Lizenzen. Wirft einen Fehler, wenn zu einem
 * Paket der Lizenztext fehlt, denn ohne ihn darf es nicht ausgeliefert werden.
 */
export function lizenzenText(eigene: string, pakete: Paket[], benutzt: Iterable<string>): string {
  const mitText = new Set(pakete.filter((p) => p.text?.trim()).map((p) => p.name));
  const ohne = [...new Set([...pakete.map((p) => p.name), ...benutzt])].filter((name) => !mitText.has(name));
  if (ohne.length > 0) throw new Error(`Kein Lizenztext gefunden für: ${ohne.join(', ')}`);

  const abschnitt = (titel: string, text: string) => `${LINIE}\n${titel}\n${LINIE}\n\n${text.trim()}\n`;
  return [
    'Lizenzen der Krypto-Werkstatt\n\nZuerst die Lizenz der Seite selbst, danach die der mitgelieferten Pakete und Schriften.\n',
    abschnitt('Krypto-Werkstatt', eigene),
    ...pakete.map((p) => abschnitt(`${p.name} ${p.version}${p.identifier ? ` (${p.identifier})` : ''}`, p.text!)),
  ].join('\n');
}

/** Legt lizenzen.txt neben die gebaute Seite. */
export const lizenzen: Plugin = {
  name: 'lizenzen',
  apply: 'build',
  generateBundle: {
    order: 'post', // erst nach Vite, das die Liste anlegt
    handler(_, bundle) {
      const liste = bundle[VITE_LISTE];
      if (liste?.type !== 'asset') throw new Error(`Vite hat ${VITE_LISTE} nicht erzeugt.`);
      const pakete: Paket[] = JSON.parse(String(liste.source));
      delete bundle[VITE_LISTE];

      // Vite geht nur Module durch. Schriften und Bilder prüfen wir selbst nach.
      const benutzt = Object.values(bundle)
        .flatMap((datei) => (datei.type === 'asset' ? datei.originalFileNames : []))
        .flatMap((pfad) => paketName(pfad) ?? []);
      this.emitFile({
        type: 'asset',
        fileName: DATEI,
        source: lizenzenText(readFileSync('LICENSE', 'utf8'), pakete, benutzt),
      });
    },
  },
};

/** Worker baut Vite getrennt, ihre Pakete stünden nicht in der Liste. Bisher brauchen sie keine. */
export const workerOhnePakete = (): Plugin => ({
  name: 'worker-ohne-pakete',
  generateBundle(_, bundle) {
    for (const datei of Object.values(bundle)) {
      const paket = datei.type === 'chunk' && datei.moduleIds.map(paketName).find(Boolean);
      if (paket) throw new Error(`Der Worker ${datei.fileName} enthält ${paket}, das in ${DATEI} fehlen würde.`);
    }
  },
});
