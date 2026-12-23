import { bytesZuHex, bytesZuText, textZuBytes } from '../../../crypto/bytes';
import type { Loesung, OrakelZugang } from '../../typen';

const zuBloecken = (hex: string) => hex.match(/.{32}/g) ?? [];
const KANDIDATEN = Uint8Array.from({ length: 95 }, (_, i) => 32 + i);
const A = (n: number) => 'A'.repeat(n);

type Frage = (eingabe: string) => Promise<string[]>;

/**
 * Füllung vor der eigenen Eingabe und Nummer des ersten eigenen Blocks. Beide
 * Buchstaben müssen doppelte Blöcke ergeben: Steht neben der Eingabe zufällig
 * selbst ein A, reichte sonst schon ein Zeichen zu wenig.
 */
async function lageFinden(frage: Frage): Promise<{ fuellung: number; block: number }> {
  for (let fuellung = 0; fuellung < 16; fuellung++) {
    const doppelt = async (z: string) => {
      const b = await frage(z.repeat(fuellung + 32));
      return b.findIndex((x, i) => x === b[i + 1]);
    };
    const block = Math.min(await doppelt('A'), await doppelt('C'));
    if (block >= 0) return { fuellung, block };
  }
  throw new Error('Keine doppelten Blöcke gefunden.');
}

/**
 * Bei wechselndem Vorspann wird eine Marke mitgeschickt. Erst wenn ihr Block
 * unverändert auftaucht, liegt die eigene Eingabe genau auf den Blockgrenzen.
 * Die Marke besteht aus Nullbytes, weil sie im Text dahinter nicht vorkommen.
 */
async function mitMarke(frage: Frage): Promise<Frage> {
  const probe = await frage('\0'.repeat(64));
  const marke = probe.find((x, i) => x === probe[i + 1]);
  return async (eingabe) => {
    for (;;) {
      const b = await frage('\0'.repeat(8 + 16) + eingabe);
      // Der Vorspann hat 1 bis 8 Bytes. Mit 8 Bytes Füllung muss die Marke in
      // Block 1 stehen. Weiter vorn wäre sie ein Zufallstreffer mit Nullbytes.
      if (b[1] === marke) return b.slice(2);
    }
  };
}

const loesung: Loesung = async (material, orakel: OrakelZugang) => {
  const roh: Frage = async (eingabe) => zuBloecken(await orakel.verschluesseln(bytesZuHex(textZuBytes(eingabe))));
  let frage = roh;
  if (material['Schliessfach.java'].includes('nextInt')) frage = await mitMarke(roh);
  else {
    const { fuellung, block } = await lageFinden(roh);
    frage = async (eingabe) => (await roh(A(fuellung) + eingabe)).slice(block);
  }

  let bekannt = '';
  while (!bekannt.endsWith('}')) {
    // Alle Kandidaten als Wörterbuch und dahinter die Lücke, in einer Anfrage.
    const fenster = ('B'.repeat(15) + bekannt).slice(-15);
    const woerterbuch = Array.from(KANDIDATEN, (c) => fenster + String.fromCharCode(c)).join('');
    const antwort = await frage(woerterbuch + 'B'.repeat(15 - (bekannt.length % 16)));
    const ziel = antwort[KANDIDATEN.length + Math.floor(bekannt.length / 16)];
    const treffer = antwort.indexOf(ziel);
    if (treffer >= KANDIDATEN.length) return '';
    bekannt += bytesZuText(KANDIDATEN.slice(treffer, treffer + 1));
  }
  return bekannt.match(/KW\{\w+\}/)?.[0] ?? '';
};

export default loesung;
