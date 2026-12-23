import { Aes } from '../../../crypto/aes';
import { auffuellen, bloecke, ecbVerschluesseln, verbinden } from '../../../crypto/betriebsarten';
import { bytesZuHex, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { neueFlag, werkstattwort } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Stufe } from '../../typen';
import { sichtbar } from '../hilfen';

interface Werte {
  stufe: Stufe;
  flag: string;
  geheim: string;
  aes: Aes;
  /** Nur "mittel": feste Bytes, die vor jeder Eingabe stehen. */
  davor: Uint8Array;
}

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const flag = neueFlag(zufall);
  return {
    stufe,
    flag,
    // Vor der Flag steht wenig, damit bei "schwer" nicht zu viele Anfragen nötig sind.
    geheim: `${werkstattwort(zufall, 4, 6)} ${flag} Ende der Notiz.`,
    aes: new Aes(zufall.bytes(16)),
    davor: stufe === 'mittel' ? zufall.bytes(zufall.ganzzahl(3, 29)) : new Uint8Array(0),
  };
}

/** Was im Schließfach verschlüsselt wird: Vorspann, Eingabe, Geheimnis. */
const klartext = (w: Werte, davor: Uint8Array, eingabe: Uint8Array) =>
  auffuellen(verbinden(davor, eingabe, textZuBytes(w.geheim)));

const VORSPANN: Record<Stufe, { feld: string; zeile: string; kommentar: string }> = {
  leicht: { feld: '', zeile: '', kommentar: '' },
  mittel: { feld: '    private final byte[] davor;    // geheim, immer gleich\n', zeile: '        klartext.write(davor);\n', kommentar: '' },
  schwer: {
    feld: '    private final SecureRandom zufall = new SecureRandom();\n',
    zeile: '        byte[] davor = new byte[1 + zufall.nextInt(8)]; // jedes Mal anders lang\n        zufall.nextBytes(davor);\n        klartext.write(davor);\n',
    kommentar: 'import java.security.SecureRandom;\n',
  },
};

const quelltext = (stufe: Stufe) => `import java.io.ByteArrayOutputStream;
${VORSPANN[stufe].kommentar}import javax.crypto.Cipher;
import javax.crypto.SecretKey;

public class Schliessfach {
    private final SecretKey schluessel; // geheim, immer derselbe
    private final byte[] geheimnis;     // darin steht die Flag
${VORSPANN[stufe].feld}
    Schliessfach(SecretKey schluessel, byte[] geheimnis${stufe === 'mittel' ? ', byte[] davor' : ''}) {
        this.schluessel = schluessel;
        this.geheimnis = geheimnis;${stufe === 'mittel' ? '\n        this.davor = davor;' : ''}
    }

    byte[] verschluesseln(byte[] eingabe) throws Exception {
        ByteArrayOutputStream klartext = new ByteArrayOutputStream();
${VORSPANN[stufe].zeile}        klartext.write(eingabe);
        klartext.write(geheimnis);
        Cipher aes = Cipher.getInstance("AES/ECB/PKCS5Padding");
        aes.init(Cipher.ENCRYPT_MODE, schluessel);
        return aes.doFinal(klartext.toByteArray());
    }
}`;

const FRAGE: Record<Stufe, string> = {
  leicht: `
// Schickt Text und gibt die Blöcke der Antwort zurück.
const frage = async (text) => (await orakel.verschluesseln(zuHex(text))).match(/.{32}/g);
`,
  mittel: `
const roh = async (text) => (await orakel.verschluesseln(zuHex(text))).match(/.{32}/g);

// So lange auffüllen, bis zwei gleiche Blöcke erscheinen. Dann liegt die
// Eingabe genau auf einer Blockgrenze. Zwei Buchstaben, falls daneben
// zufällig schon ein A steht.
async function doppelt(zeichen) {
  const b = await roh(zeichen.repeat(fuellung + 32));
  return b.findIndex((x, i) => x === b[i + 1]); // -1: keine gefunden
}
let fuellung = 0, start = -1;
while (true) {
  start = Math.min(await doppelt('A'), await doppelt('C'));
  if (start >= 0) break;
  fuellung++;
}
console.log('Füllung', fuellung, 'erster eigener Block', start);
const frage = async (text) => (await roh('A'.repeat(fuellung) + text)).slice(start);
`,
  schwer: `
const roh = async (text) => (await orakel.verschluesseln(zuHex(text))).match(/.{32}/g);

// So sieht ein Block aus Nullbytes verschlüsselt aus. Nullbytes, weil sie
// anders als Buchstaben im Text dahinter nicht vorkommen.
const probe = await roh('\\0'.repeat(64));
const marke = probe.find((x, i) => x === probe[i + 1]);

// Acht Nullbytes füllen einen Vorspann aus 8 Bytes zu Block 0 auf. Wiederholen,
// bis Block 1 die Marke ist: Dann liegt alles dahinter auf den Blockgrenzen.
async function frage(text) {
  while (true) {
    const b = await roh('\\0'.repeat(8 + 16) + text);
    if (b[1] === marke) return b.slice(2);
  }
}
`,
};

const code = (stufe: Stufe) => `
const zuHex = (text) => [...text].map((z) => z.charCodeAt(0).toString(16).padStart(2, '0')).join('');
${FRAGE[stufe]}
// Alle druckbaren Zeichen als Kandidaten.
const zeichen = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i));

let bekannt = '';
while (!bekannt.includes('}')) {
  // Block = 15 bekannte Zeichen + 1 Kandidat, für jeden Kandidaten einer.
  const fenster = ('B'.repeat(15) + bekannt).slice(-15);
  const woerterbuch = zeichen.map((z) => fenster + z).join('');
  // Dahinter eine Füllung, bei der das nächste geheime Zeichen am Blockende steht.
  const luecke = 'B'.repeat(15 - (bekannt.length % 16));
  const b = await frage(woerterbuch + luecke);
  const ziel = b[95 + Math.floor(bekannt.length / 16)];
  const treffer = zeichen[b.indexOf(ziel)];
  if (!treffer) throw new Error('Kein Zeichen passt, bisher: ' + bekannt);
  bekannt += treffer;
}
console.log(bekannt);
return bekannt.match(/KW\\{\\w+\\}/)[0];
`;

const aufgabe: Aufgabe<Werte> = {
  id: 'ecb-auslesen',
  version: 1,
  titel: 'Das geschwätzige Schließfach',
  kurz: 'AES-ECB: Ein Geheimnis Byte für Byte aus dem Server ziehen.',
  kategorie: 'aes',
  reihenfolge: 2,
  vorwissen: ['Der Stempelkasten', 'Schleifen und Funktionen', 'ASCII'],
  punkte: { leicht: 160, mittel: 220, schwer: 300 },
  symbol: 'M6 6h36v33H6zM11 11v23h26V11zM24 15a7.5 7.5 0 1 0 0 15a7.5 7.5 0 1 0 0-15zM22.5 18h3v4h-3zM9 39h7v4H9zM32 39h7v4h-7z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => [
    text('Ein Schließfach verschlüsselt alles, was du hineinlegst. Es hängt dabei immer die geheime Notiz seines Besitzers an deinen Text und verschlüsselt beides zusammen. Der Schlüssel ist ein guter, zufälliger AES-Schlüssel und bleibt immer gleich.'),
    ...{
      leicht: [],
      mittel: [text('Nach einer Beschwerde wurde nachgebessert: Vor deinem Text stehen jetzt noch ein paar geheime Bytes, immer dieselben.')],
      schwer: [text('Nach zwei Beschwerden wurde nachgebessert: Vor deinem Text stehen jetzt 1 bis 8 zufällige Bytes, bei jeder Anfrage andere und unterschiedlich viele.')],
    }[w.stufe],
  ],

  ziel: () => [text('Lies die geheime Notiz aus. Du darfst das Schließfach so oft benutzen, wie du willst. Die Flag steht in der Notiz.')],

  material: (w) => [{ datei: 'Schliessfach.java', beschreibung: 'Quelltext des Schließfachs, ohne die Geheimnisse', inhalt: quelltext(w.stufe) }],

  orakel: () => [
    {
      name: 'verschluesseln',
      beschreibung: 'Verschlüsselt deinen Text zusammen mit der geheimen Notiz. Die Antwort ist Hex.',
      eingabe: 'Dein Text in Hex, höchstens 4096 Bytes',
      beispiel: '41414141',
      antworte: (w, eingabe, zufall) => {
        const davor = w.stufe === 'schwer' ? zufall.bytes(zufall.ganzzahl(1, 8)) : w.davor;
        return bytesZuHex(ecbVerschluesseln(w.aes, klartext(w, davor, hexZuBytes(eingabe))));
      },
    },
  ],

  hinweise: (w) => {
    const p = w.davor.length;
    const fuellung = (16 - (p % 16)) % 16;
    const zielblock = 'B'.repeat(15) + w.geheim[0];
    const vorarbeit = {
      leicht: [],
      mittel: [text('**Vorarbeit:** Finde zuerst heraus, wie viele Bytes davor stehen. Schicke immer mehr gleiche Zeichen, bis zwei gleiche Blöcke nebeneinander auftauchen. Dann kennst du die Blockgrenze. Prüfe mit einem zweiten Buchstaben nach, denn neben deinem Text könnte zufällig derselbe stehen.')],
      schwer: [text('**Vorarbeit:** Schicke vor deinem eigentlichen Text einen Block aus lauter gleichen Bytes als Marke, die sonst nicht vorkommen. Wie er verschlüsselt aussieht, bekommst du mit einer langen Eingabe heraus. Taucht die Marke in der Antwort auf, liegt der Rest richtig. Sonst fragst du einfach noch einmal.')],
    }[w.stufe];
    return [
      [text('Du bestimmst, was vor der Notiz steht, und damit auch, wo die Blockgrenzen in der Notiz liegen. Was passiert, wenn in einem Block nur noch ein einziges unbekanntes Zeichen übrig ist?')],
      [
        text('Lege 15 bekannte Zeichen vor die Notiz. Dann enthält der erste Block diese 15 Zeichen und das erste Zeichen der Notiz. Verschlüssle danach selbst alle Möglichkeiten für diesen Block und vergleiche. ECB verschlüsselt gleiche Blöcke gleich.'),
        ...vorarbeit,
      ],
      [
        ...(w.stufe === 'mittel' ? [text(`Vor deinem Text stehen **${p}** Bytes. Mit ${fuellung} Zeichen Füllung beginnt dein Text genau an einer Blockgrenze.`)] : []),
        ...(w.stufe === 'schwer' ? [text('Mit acht Bytes Füllung vor der Marke passt es bei Vorspann-Länge 8. Das trifft bei jeder achten Anfrage zu.')] : []),
        text(`Mit 15-mal \`B\` heißt der Block im Klartext \`${zielblock}\`. Das erste Zeichen der Notiz ist also \`${w.geheim[0]}\`. Für das zweite nimmst du 14-mal \`B\` und vergleichst mit \`${'B'.repeat(14)}${w.geheim[0]}?\`.`),
      ],
      [text(`Die Notiz lautet \`${w.geheim}\`.`), js(code(w.stufe)), text(`Die Flag ist \`${w.flag}\`.`)],
    ];
  },

  erklaerung: (w) => {
    // Für das Beispiel ohne Vorspann gerechnet, die Blöcke sind dieselben.
    const block = (t: string) => bytesZuHex(w.aes.verschluesseln(textZuBytes(t)));
    const zeile = (anzahl: number) => {
      const klar = klartext(w, new Uint8Array(0), textZuBytes('B'.repeat(anzahl)));
      return [`${anzahl}-mal B`, sichtbar(bloecke(klar)[0]), bytesZuHex(w.aes.verschluesseln(klar.slice(0, 16)))];
    };
    const richtig = w.geheim.charCodeAt(0);
    const p = w.davor.length;
    return {
      schwachstelle: [
        text('Zwei Dinge kommen zusammen: ECB verschlüsselt gleiche Blöcke gleich, und der Angreifer darf Text direkt vor das Geheimnis schreiben. Damit kann er das Geheimnis gegen die Blockgrenzen verschieben und Zeichen für Zeichen abfragen.'),
        text(`Ohne diesen Trick müsste man ganze Blöcke raten, also 2^128 Möglichkeiten. So sind es höchstens 256 je Zeichen, für die ${w.geheim.length} Zeichen der Notiz zusammen höchstens ${w.geheim.length * 256}.`),
      ],
      mathematik: [
        text('Mit 15 bekannten Zeichen vor dem Geheimnis g ist der erste Block:'),
        formel('c = E_k(B B B B B B B B B B B B B B B g_0)'),
        text('E_k ist umkehrbar. Zwei Eingaben ergeben also nur dann dieselbe Ausgabe, wenn sie gleich sind. Der Vergleich ist damit eindeutig:'),
        formel('E_k(B…B x) = c   genau dann, wenn   x = g_0'),
      ],
      angriff: [
        ...{
          leicht: [],
          mittel: [
            text(`**Vorspann bestimmen:** Vor der Eingabe stehen ${p} geheime Bytes. Erst ab ${(16 - (p % 16)) % 16} + 32 gleichen Zeichen erscheinen zwei gleiche Blöcke, nämlich Nummer ${Math.ceil(p / 16)} und ${Math.ceil(p / 16) + 1} (ab 0 gezählt). Danach kann man den Vorspann abschneiden.`),
          ],
          schwer: [
            text(`**Marke:** 16-mal das Byte \`00\` ergibt verschlüsselt immer \`${block('\0'.repeat(16))}\`. Steht dieser Block an zweiter Stelle der Antwort, war der Vorspann zusammen mit der Füllung genau einen Block lang. Das klappt im Mittel bei jeder achten Anfrage. Zufall verlangsamt den Angriff also nur, er verhindert ihn nicht.`),
          ],
        }[w.stufe],
        text('**Verschieben:** Mit immer weniger Füllung rückt je ein weiteres Zeichen der Notiz in den ersten Block:'),
        tabelle(['Eingabe', 'Klartext von Block 0', 'Geheimtext von Block 0'], [15, 14, 13].map(zeile)),
        text('**Vergleichen:** Der Angreifer lässt selbst alle Möglichkeiten für das letzte Zeichen verschlüsseln. Hier rund um den Treffer:'),
        tabelle(
          ['Versuch', 'Geheimtext', ''],
          [-1, 0, 1].map((d) => {
            const versuch = 'B'.repeat(15) + String.fromCharCode(richtig + d);
            return [versuch, block(versuch), d === 0 ? 'gleich wie oben' : ''];
          }),
        ),
        text('Ist das erste Zeichen bekannt, rückt das zweite ans Blockende und so weiter. Alle Versuche für ein Zeichen passen in eine einzige lange Anfrage, weil jeder Block für sich steht.'),
        text(`Notiz: \`${w.geheim}\``),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'Kein ECB. Mit AES-GCM und frischer Nonce ergibt dieselbe Eingabe jedes Mal einen anderen Geheimtext, der Vergleich läuft ins Leere.',
          'Geheimnisse und fremde Eingaben nicht zusammen in eine Nachricht packen, wenn es nicht sein muss.',
          'Zufälliges Füllmaterial („Rauschen“) ersetzt keine richtige Betriebsart. Der Angreifer fragt einfach öfter.',
        ),
      ],
    };
  },
};

export default aufgabe;
