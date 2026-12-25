import type { Thema } from './typen';

// Vite legt jedes Thema in eine eigene Datei. So bleibt die Startseite schnell,
// egal wie viel Theorie dazukommt.
const module = import.meta.glob<Thema>('./themen/*.ts', { import: 'default' });

const geladen = new Map<string, Promise<Thema>>();

/**
 * Lädt den Text eines Themas, jedes nur einmal. Auch ein Fehlschlag wird gemerkt,
 * sonst würde React nach jedem Fehler sofort neu laden, ohne Ende.
 */
export function themaLaden(id: string): Promise<Thema> {
  let versprechen = geladen.get(id);
  if (!versprechen) {
    const laden = module[`./themen/${id}.ts`];
    versprechen = laden ? laden() : Promise.reject(new Error(`Das Thema „${id}“ gibt es nicht.`));
    geladen.set(id, versprechen);
  }
  return versprechen;
}
