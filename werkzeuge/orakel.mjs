// Startet die Orakel der Aufgaben als kleinen HTTP-Server, zum Beispiel für
// Lösungen in Java. Er ist absichtlich nur vom eigenen Rechner aus erreichbar.
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { createServer as viteStarten } from 'vite';

const ADRESSE = '127.0.0.1';
const PORT = 4100;
const MAX_BYTES = 64 * 1024;

// Vite übersetzt hier nur TypeScript. Es öffnet keinen eigenen Port.
const vite = await viteStarten({
  configFile: false,
  root: fileURLToPath(new URL('..', import.meta.url)),
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
});
const { anfragenBearbeiter } = await vite.ssrLoadModule('/src/orakel/anfragen.ts');
const bearbeiten = anfragenBearbeiter();

const server = createServer((anfrage, antwort) => {
  const teile = [];
  let laenge = 0;
  anfrage.on('data', (teil) => {
    laenge += teil.length;
    if (laenge <= MAX_BYTES) teile.push(teil);
  });
  anfrage.on('end', () => {
    const { status, text } =
      laenge > MAX_BYTES
        ? { status: 413, text: 'Die Eingabe ist zu groß.' }
        : bearbeiten(anfrage.method, new URL(anfrage.url, 'http://orakel').pathname, Buffer.concat(teile).toString('utf8'));
    antwort.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' }).end(text);
  });
});

server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} ist schon belegt. Läuft das Orakel bereits?` : e.message);
  process.exit(1);
});
server.listen(PORT, ADRESSE, () => {
  console.log(`Orakel bereit auf http://${ADRESSE}:${PORT}, nur für diesen Rechner.`);
  console.log('Die genaue Adresse steht auf der Seite der Aufgabe unter „Mit Java abfragen“. Beenden mit Strg+C.');
});
