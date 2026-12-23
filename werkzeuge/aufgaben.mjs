// Werkzeug für neue Aufgaben, wird auch vom Skill /neue-aufgabe benutzt.
//   npm run aufgaben -- liste [kategorie]       Eckdaten und Schwachstellen (verrät Lösungen!)
//   npm run aufgaben -- pruefe <id> [sekunden]  Angriff mit vielen zusätzlichen Seeds je Stufe
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const [befehl, ziel, dauer] = process.argv.slice(2);
if (!(befehl === 'liste' || (befehl === 'pruefe' && ziel))) {
  console.error('Aufruf: liste [kategorie]  oder  pruefe <id> [sekunden je Stufe]');
  process.exit(1);
}

// Vite übersetzt hier nur TypeScript. Es öffnet keinen eigenen Port.
const vite = await createServer({
  configFile: false,
  root: fileURLToPath(new URL('..', import.meta.url)),
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  appType: 'custom',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
});
const { AUFGABEN, findeAufgabe } = await vite.ssrLoadModule('/src/aufgaben/register.ts');
const { STUFEN } = await vite.ssrLoadModule('/src/aufgaben/typen.ts');
const { baueVariante, materialMap } = await vite.ssrLoadModule('/src/aufgaben/variante.ts');
const { orakelOeffnen } = await vite.ssrLoadModule('/src/orakel/instanz.ts');

/** Nur der Fließtext, Code und Tabellen wären hier zu lang. */
const fliesstext = (bloecke) =>
  bloecke
    .map((b) => (b.art === 'text' ? b.text : b.art === 'liste' ? b.punkte.join(' / ') : b.art === 'klappe' ? `[${b.titel}] ${fliesstext(b.bloecke)}` : ''))
    .filter(Boolean)
    .join(' ');

function liste() {
  const treffer = AUFGABEN.filter((a) => !ziel || a.kategorie === ziel);
  for (const a of treffer) {
    const punkte = STUFEN.map((s) => a.punkte[s]).join('/');
    console.log(`\n## ${a.kategorie}/${a.id}: ${a.titel} (Reihenfolge ${a.reihenfolge}, Punkte ${punkte})`);
    console.log(a.kurz);
    for (const stufe of STUFEN) {
      console.log(`${stufe}: ${fliesstext(baueVariante(a, stufe, 'liste').erklaerung.schwachstelle)}`);
    }
  }
  return treffer.length > 0;
}

/** Steht die Flag als Hex, Base64 oder rückwärts im Material? Dann wäre die Aufgabe zu leicht. */
function abkuerzung(v) {
  const kern = v.flag.slice(3, -1);
  const varianten = (t) => [t, [...t].reverse().join('')];
  return v.material.some(({ inhalt }) =>
    [
      ...varianten(inhalt.toUpperCase()),
      ...(inhalt.match(/(?:[0-9a-f]{2}){8,}/gi) ?? []).flatMap((h) => varianten(Buffer.from(h, 'hex').toString('latin1'))),
      ...(inhalt.match(/[A-Za-z0-9+/]{12,}={0,2}/g) ?? []).flatMap((b) => varianten(Buffer.from(b, 'base64').toString('latin1'))),
    ].some((t) => t.includes(kern)),
  );
}

async function pruefe() {
  const aufgabe = findeAufgabe(ziel);
  if (!aufgabe) {
    console.error(`Die Aufgabe „${ziel}“ gibt es nicht.`);
    return false;
  }
  const { default: loesung } = await vite.ssrLoadModule(`/src/aufgaben/${aufgabe.kategorie}/${aufgabe.id}/loesung.ts`);
  const AsyncFunction = (async () => {}).constructor;
  let fehler = 0;

  for (const stufe of STUFEN) {
    let anfragen = 0;
    const zugang = (seed) => {
      if (!aufgabe.orakel) return {};
      const orakel = orakelOeffnen(aufgabe, stufe, seed);
      return Object.fromEntries(aufgabe.orakel(stufe).map((b) => [b.name, async (e) => (anfragen++, orakel(b.name, e))]));
    };
    const wege = {
      'Angriff   ': (v, seed) => loesung(materialMap(v.material), zugang(seed)),
      'Hinweis 4 ': (v, seed) => {
        const code = v.hinweise[3].find((b) => b.art === 'code' && b.sprache === 'js').text;
        return new AsyncFunction('material', 'orakel', `'use strict';\n${code}`)(materialMap(v.material), zugang(seed));
      },
    };
    const zeit = Object.fromEntries(Object.keys(wege).map((w) => [w, { summe: 0, max: 0, falsch: 0 }]));
    let seeds = 0;
    let offen = 0;
    const ende = performance.now() + 1000 * Number(dauer ?? 20);
    for (; seeds < 1000 && performance.now() < ende; seeds++) {
      const seed = `zusatz-${seeds}`;
      const v = baueVariante(aufgabe, stufe, seed);
      if (abkuerzung(v)) offen++;
      for (const [name, weg] of Object.entries(wege)) {
        const start = performance.now();
        const ergebnis = await Promise.resolve().then(() => weg(v, seed)).catch(String);
        const ms = performance.now() - start;
        zeit[name].summe += ms;
        zeit[name].max = Math.max(zeit[name].max, ms);
        if (ergebnis === v.flag) continue;
        if (zeit[name].falsch++ < 3) console.log(`  FEHLER ${name.trim()} ${stufe} ${seed}: ${ergebnis} statt ${v.flag}`);
      }
    }
    for (const [name, z] of Object.entries(zeit)) {
      console.log(`${stufe.padEnd(7)}${name} ${seeds} Seeds, ${z.falsch} falsch, im Mittel ${(z.summe / seeds).toFixed(1)} ms, höchstens ${z.max.toFixed(0)} ms`);
      fehler += z.falsch;
    }
    if (anfragen) console.log(`${stufe.padEnd(7)}Orakel     ${Math.round(anfragen / seeds / 2)} Anfragen je Lösung`);
    if (offen) console.log(`${stufe.padEnd(7)}FEHLER Bei ${offen} Seeds steht die Flag nur als Hex, Base64 oder rückwärts im Material.`);
    fehler += offen;
  }
  return fehler === 0;
}

const gut = befehl === 'liste' ? liste() : await pruefe();
await vite.close();
process.exit(gut ? 0 : 1);
