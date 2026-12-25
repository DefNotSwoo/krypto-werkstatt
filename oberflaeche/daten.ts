import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

// Der Quelltext sammelt Aufgaben mit import.meta.glob ein, das kann nur Vite.
// Es übersetzt hier bloß TypeScript und öffnet keinen eigenen Port.
const vite = await createServer({
  configFile: false,
  root: fileURLToPath(new URL('..', import.meta.url)),
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  appType: 'custom',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
});
const laden = <T>(pfad: string) => vite.ssrLoadModule(pfad) as Promise<T>;

export const { AUFGABEN, findeAufgabe } = await laden<typeof import('../src/aufgaben/register')>('/src/aufgaben/register.ts');
export const { KATEGORIEN } = await laden<typeof import('../src/aufgaben/kategorien')>('/src/aufgaben/kategorien.ts');
export const { STUFEN } = await laden<typeof import('../src/aufgaben/typen')>('/src/aufgaben/typen.ts');
export const { baueVariante } = await laden<typeof import('../src/aufgaben/variante')>('/src/aufgaben/variante.ts');
export const { orakelOeffnen } = await laden<typeof import('../src/orakel/instanz')>('/src/orakel/instanz.ts');
export const { routeLesen } = await laden<typeof import('../src/ui/route')>('/src/ui/route.ts');
export const { findeThema, KATEGORIE_THEMEN, VORSCHAU, WOCHEN } = await laden<typeof import('../src/theorie/plan')>('/src/theorie/plan.ts');

await vite.close();
