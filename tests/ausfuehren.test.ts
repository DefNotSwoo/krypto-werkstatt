import { MessageChannel, Worker } from 'node:worker_threads';
import { describe, expect, it } from 'vitest';
import { editorZeile, programmBauen } from '../src/werkbank/ausfuehren';
import { vorlage } from '../src/werkbank/codeSpeicher';

/** Bildet die wenigen Teile eines Web Workers nach, die das Programm benutzt. */
const BROWSER = `
const { parentPort } = require('node:worker_threads');
globalThis.self = globalThis;
self.postMessage = (m) => parentPort.postMessage(m);
self.addEventListener = (art, f) => art === 'message'
  ? parentPort.once('message', (kanal) => f({ ports: [kanal] }))
  : process.on('unhandledRejection', (reason) => f({ reason }));
`.replaceAll('\n', ' ');

/** Führt Code in einem echten Thread aus und sammelt alle Nachrichten. */
function laufen(code: string, material = {}, orakel?: (befehl: string, eingabe: string) => object): Promise<Record<string, unknown>[]> {
  return new Promise((fertig, fehler) => {
    const nachrichten: Record<string, unknown>[] = [];
    const befehle = orakel ? ['pruefen'] : [];
    const worker = new Worker(BROWSER + programmBauen(code, material, befehle), { eval: true });
    if (orakel) {
      const { port1, port2 } = new MessageChannel();
      port1.on('message', ({ nr, befehl, eingabe }) => port1.postMessage({ nr, ...orakel(befehl, eingabe) }));
      worker.postMessage(port2, [port2]);
    }
    worker.on('message', (m) => {
      nachrichten.push(m);
      if (m.art !== 'fertig' && m.art !== 'gescheitert') return;
      void worker.terminate();
      fertig(nachrichten);
    });
    worker.on('error', fehler);
  });
}

describe('Code aus dem Editor', () => {
  it('bekommt das Material und liefert Ausgaben und Ergebnis', async () => {
    const code = "console.log('a', 2n, [1, 3n]); console.error(new Uint8Array([7])); return material['x.txt'];";
    expect(await laufen(code, { 'x.txt': "Zeile 1\nmit ' und ` und ${}" })).toEqual([
      { art: 'ausgabe', text: 'a 2n [1,"3n"]' },
      { art: 'fehler', text: 'Uint8Array [7]' },
      { art: 'fertig', wert: "Zeile 1\nmit ' und ` und ${}", anfragen: 0 },
    ]);
  });

  it('darf await benutzen und ohne return enden', async () => {
    expect(await laufen('await null;')).toEqual([{ art: 'fertig', wert: null, anfragen: 0 }]);
  });

  it('nennt bei Fehlern die Zeile im Editor', async () => {
    const code = 'const a = 1;\n\nfunction kaputt() {\n  return a.b.c;\n}\nkaputt();';
    const [ende] = await laufen(code);
    expect(ende.art).toBe('gescheitert');
    expect(editorZeile(ende.stellen as number[], code)).toBe(4);
  });

  it('meldet auch Fehler aus vergessenen Promises', async () => {
    const [ende] = await laufen("Promise.reject(new Error('vergessen')); await new Promise(() => setInterval(() => {}, 50));");
    expect(ende).toMatchObject({ art: 'gescheitert', text: 'Error: vergessen' });
  });

  it('begrenzt die Zahl der Ausgaben', async () => {
    const nachrichten = await laufen('for (let i = 0; i < 5000; i++) console.log(i); return 1;');
    expect(nachrichten).toHaveLength(1002);
    expect(nachrichten[1000].text).toContain('1000 Zeilen');
  });

  it('verträgt Objekte, die sich selbst enthalten', async () => {
    const [zeile] = await laufen('const o = {}; o.o = o; console.log(o);');
    expect(zeile).toMatchObject({ art: 'ausgabe', text: '[object Object]' });
  });

  it('fragt das Orakel, auch mehrfach gleichzeitig, und zählt mit', async () => {
    const code = "return (await Promise.all(['a', 'b'].map((x) => orakel.pruefen(x)))).join('+');";
    const [ende] = await laufen(code, {}, (befehl, eingabe) => ({ antwort: `${befehl}:${eingabe}` }));
    expect(ende).toEqual({ art: 'fertig', wert: 'pruefen:a+pruefen:b', anfragen: 2 });
  });

  it('macht aus Fehlern des Orakels Ausnahmen mit Zeilennummer', async () => {
    const code = "const x = 1;\nawait orakel.pruefen('zz');";
    const [ende] = await laufen(code, {}, () => ({ fehler: 'kein Hex' }));
    expect(ende).toMatchObject({ art: 'gescheitert', text: 'Error: Orakel: kein Hex' });
    expect(editorZeile(ende.stellen as number[], code)).toBe(2);
    expect((await laufen('await orakel.pruefen([1]);', {}, () => ({})))[0].text).toContain('erwartet Text');
  });

  it('die Vorlage läuft ohne Änderung', async () => {
    const material = { 'lose.txt': '1\n2' };
    expect((await laufen(vorlage(material), material))[0]).toEqual({ art: 'ausgabe', text: 'Hallo' });
  });
});
