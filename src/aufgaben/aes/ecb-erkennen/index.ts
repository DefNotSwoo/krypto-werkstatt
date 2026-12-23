import { Aes, BLOCK } from '../../../crypto/aes';
import { auffuellen, bloecke, cbcVerschluesseln, ecbVerschluesseln, verbinden } from '../../../crypto/betriebsarten';
import { bytesZuHex, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { werkstattwort, wortpaar } from '../../../zufall/texte';
import { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Stufe } from '../../typen';
import { malen, MUSTER } from '../pixelschrift';

interface Werte {
  stufe: Stufe;
  flag: string;
  /** Nur "leicht": die Bildzeilen in Hex, ein Block je Bildpunkt. */
  bild: string[];
  /** "mittel" und "schwer": true heißt ECB. Je fünf Bits sind ein Buchstabe. */
  bits: boolean[];
  /** Nur "mittel": eine Meldung je Bit. */
  meldungen: Uint8Array[];
}

// Genau 16 Zeichen, also ein Block, der sich wiederholt.
const SATZ = 'Maschine laeuft.';

const alsBits = (wort: string) =>
  [...wort].flatMap((z) => (z.charCodeAt(0) - 64).toString(2).padStart(5, '0').split('').map((b) => b === '1'));

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const leer = { stufe, bild: [], bits: [], meldungen: [] };
  if (stufe === 'leicht') {
    const eins = werkstattwort(zufall, 5, 6);
    let zwei = eins;
    while (zwei === eins) zwei = werkstattwort(zufall, 5, 6);
    const zeilen = [`KW{${eins}_`, `${zwei}_${zufall.ganzzahl(10, 99)}}`];
    const aes = new Aes(zufall.bytes(16));
    const [hell, dunkel] = [0xff, 0x00].map((b) => bytesZuHex(aes.verschluesseln(new Uint8Array(BLOCK).fill(b))));
    const bild = malen(zeilen).map((z) => z.map((punkt) => (punkt ? dunkel : hell)).join(''));
    return { ...leer, flag: zeilen.join(''), bild };
  }
  const codewort = wortpaar(zufall).join('');
  const bits = alsBits(codewort);
  const meldungen =
    stufe === 'mittel'
      ? bits.map((ecb) => {
          const klar = auffuellen(textZuBytes(SATZ.repeat(zufall.ganzzahl(3, 5))));
          const aes = new Aes(zufall.bytes(16));
          const iv = zufall.bytes(16);
          return ecb ? ecbVerschluesseln(aes, klar) : cbcVerschluesseln(aes, iv, klar);
        })
      : [];
  return { ...leer, flag: `KW{${codewort}}`, bits, meldungen };
}

/** Der Automat aus "schwer": Zufall davor und danach, bei jeder Anfrage ein neuer Schlüssel. */
function automat(w: Werte, fach: number, eingabe: Uint8Array, zufall: Zufall): Uint8Array {
  const klar = auffuellen(
    verbinden(zufall.bytes(zufall.ganzzahl(5, 20)), eingabe, zufall.bytes(zufall.ganzzahl(5, 20))),
  );
  const aes = new Aes(zufall.bytes(16));
  const iv = zufall.bytes(16);
  return w.bits[fach - 1] ? ecbVerschluesseln(aes, klar) : cbcVerschluesseln(aes, iv, klar);
}

const quelltext = (w: Werte) => `import java.io.ByteArrayOutputStream;
import java.security.SecureRandom;
import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;

public class Automat {
    static final int FAECHER = ${w.bits.length};
    private final SecureRandom zufall = new SecureRandom();
    private final boolean[] ecb; // geheim, eine Einstellung je Fach

    Automat(boolean[] ecb) {
        this.ecb = ecb;
    }

    byte[] verschluesseln(int fach, byte[] eingabe) throws Exception {
        ByteArrayOutputStream klartext = new ByteArrayOutputStream();
        klartext.write(zufallsbytes(5 + zufall.nextInt(16))); // 5 bis 20 Bytes
        klartext.write(eingabe);
        klartext.write(zufallsbytes(5 + zufall.nextInt(16)));

        SecretKeySpec schluessel = new SecretKeySpec(zufallsbytes(16), "AES");
        Cipher aes;
        if (ecb[fach - 1]) {
            aes = Cipher.getInstance("AES/ECB/PKCS5Padding");
            aes.init(Cipher.ENCRYPT_MODE, schluessel);
        } else {
            aes = Cipher.getInstance("AES/CBC/PKCS5Padding");
            aes.init(Cipher.ENCRYPT_MODE, schluessel, new IvParameterSpec(zufallsbytes(16)));
        }
        return aes.doFinal(klartext.toByteArray());
    }

    private byte[] zufallsbytes(int anzahl) {
        byte[] b = new byte[anzahl];
        zufall.nextBytes(b);
        return b;
    }
}`;

const CODE: Record<Stufe, string> = {
  leicht: `
// Jeder Bildpunkt ist ein Block aus 32 Hex-Zeichen.
const bild = material['bild.txt'].split('\\n').map((zeile) => zeile.match(/.{32}/g));
const hell = bild[0][0]; // oben links ist Rand

// Bild ausgeben, zum Ablesen mit dem Auge:
for (const zeile of bild) console.log(zeile.map((b) => (b === hell ? ' ' : '#')).join(''));

// Oder automatisch: 5 x 5 Punkte je Zeichen mit bekannten Mustern vergleichen.
const muster = ${JSON.stringify(Object.fromEntries(Object.entries(MUSTER).map(([m, z]) => [z, parseInt(m.replaceAll('#', '1').replaceAll('.', '0'), 2).toString(36)])))};
let flag = '';
for (let y = 1; y + 5 <= bild.length; y += 6) {
  for (let x = 1; x + 5 <= bild[y].length; x += 6) {
    const punkte = bild.slice(y, y + 5).flatMap((z) => z.slice(x, x + 5)).map((b) => (b === hell ? 0 : 1)).join('');
    const zahl = parseInt(punkte, 2).toString(36);
    flag += Object.keys(muster).find((z) => muster[z] === zahl) ?? '';
  }
}
return flag;
`,
  mittel: `
// Eine Meldung ist ECB, wenn ein Block mehrfach vorkommt.
const bits = material['meldungen.txt'].split('\\n').map((zeile) => {
  const bloecke = zeile.match(/.{32}/g);
  return new Set(bloecke).size < bloecke.length ? 1 : 0;
}).join('');

// Je fünf Bits sind eine Zahl: 1 = A, 2 = B, ...
const wort = bits.match(/.{5}/g).map((b) => String.fromCharCode(64 + parseInt(b, 2))).join('');
return 'KW{' + wort + '}';
`,
  schwer: `
const anzahl = Number(material['Automat.java'].match(/FAECHER = (\\d+)/)[1]);
const eingabe = '41'.repeat(64); // 64-mal der Buchstabe A

let bits = '';
for (let fach = 1; fach <= anzahl; fach++) {
  const geheim = await orakel.verschluesseln(fach + ' ' + eingabe);
  const bloecke = geheim.match(/.{32}/g);
  bits += new Set(bloecke).size < bloecke.length ? 1 : 0;
}

// Je fünf Bits sind eine Zahl: 1 = A, 2 = B, ...
const wort = bits.match(/.{5}/g).map((b) => String.fromCharCode(64 + parseInt(b, 2))).join('');
return 'KW{' + wort + '}';
`,
};

const ziffern = (bits: boolean[]) => bits.map(Number).join('');

const aufgabe: Aufgabe<Werte> = {
  id: 'ecb-erkennen',
  version: 1,
  titel: 'Der Stempelkasten',
  kurz: 'AES-ECB: Gleiche Blöcke sehen auch verschlüsselt gleich aus.',
  kategorie: 'aes',
  reihenfolge: 1,
  vorwissen: ['AES verschlüsselt Blöcke zu 16 Bytes', 'Hex: 32 Zeichen je Block'],
  punkte: { leicht: 90, mittel: 140, schwer: 200 },
  symbol: 'M19 5h10a4 4 0 0 1 4 4c0 5-4 8-4 14h9a5 5 0 0 1 5 5v5H5v-5a5 5 0 0 1 5-5h9c0-6-4-9-4-14a4 4 0 0 1 4-4zM7 37h34v6H7z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) =>
    ({
      leicht: [
        text('Ein Lehrling hat ein kleines Schwarzweißbild mit AES verschlüsselt. Jeder Bildpunkt wurde ein eigener Block aus 16 gleichen Bytes. „AES ist sicher“, sagt der Lehrling, „das Bild sieht niemand mehr.“'),
      ],
      mittel: [
        text('Eine Maschine schickt ständig dieselbe langweilige Meldung, jedes Mal mit einem neuen Schlüssel verschlüsselt. Der Text ist es nicht wert, ihn zu entschlüsseln.'),
        text('Aber jemand schaltet zwischen den Meldungen heimlich die Betriebsart um, mal ECB, mal CBC. Damit wird gemorst.'),
      ],
      schwer: [
        text(`Ein Automat hat ${w.bits.length} Fächer. Jedes ist fest auf ECB oder CBC eingestellt, und diese Einstellung ist die geheime Nachricht. Der Automat verschlüsselt, was du ihm gibst. Er mischt aber vorn und hinten zufällige Bytes dazu und nimmt jedes Mal einen neuen Schlüssel.`),
      ],
    })[w.stufe],

  ziel: (w) => {
    const morsen = 'ECB zählt als 1, CBC als 0. Je fünf Bits ergeben eine Zahl und damit einen Buchstaben: 1 = A, 2 = B und so weiter. Die Flag lautet `KW{CODEWORT}`.';
    return [
      text(
        {
          leicht: 'Mach das Bild wieder sichtbar und lies die Flag ab. Den Schlüssel brauchst du dafür nicht.',
          mittel: `Finde für jede der ${w.bits.length} Meldungen heraus, ob sie mit ECB oder CBC verschlüsselt wurde. ${morsen}`,
          schwer: `Finde für jedes der ${w.bits.length} Fächer die Betriebsart heraus. ${morsen}`,
        }[w.stufe],
      ),
    ];
  },

  material: (w) => [
    {
      leicht: { datei: 'bild.txt', beschreibung: 'Das verschlüsselte Bild. Eine Bildzeile je Textzeile, 32 Hex-Zeichen je Bildpunkt', inhalt: w.bild.join('\n') },
      mittel: { datei: 'meldungen.txt', beschreibung: 'Eine Meldung je Zeile, in Hex', inhalt: w.meldungen.map(bytesZuHex).join('\n') },
      schwer: { datei: 'Automat.java', beschreibung: 'Quelltext des Automaten, ohne die geheime Einstellung', inhalt: quelltext(w) },
    }[w.stufe],
  ],

  orakel: (stufe) =>
    stufe !== 'schwer'
      ? []
      : [
          {
            name: 'verschluesseln',
            beschreibung: 'Steckt deinen Text in ein Fach und gibt den Geheimtext in Hex zurück.',
            eingabe: 'Nummer des Fachs, Leerzeichen, Text in Hex',
            beispiel: '1 48616c6c6f',
            antworte: (w, eingabe, zufall) => {
              const [, fach, hex] = eingabe.trim().match(/^(\d{1,3})(?:\s+([0-9a-f\s]*))?$/i) ?? [];
              if (!fach) throw new Error('Erwartet wird zum Beispiel: 1 48616c6c6f');
              if (Number(fach) < 1 || Number(fach) > w.bits.length) throw new Error(`Es gibt nur die Fächer 1 bis ${w.bits.length}.`);
              return bytesZuHex(automat(w, Number(fach), hexZuBytes(hex ?? ''), zufall));
            },
          },
        ],

  hinweise: (w) => {
    if (w.stufe === 'leicht') {
      const breite = w.bild[0].length / 32;
      return [
        [text('Jeder Block wird für sich allein mit demselben Schlüssel verschlüsselt. Was kommt heraus, wenn zwei Bildpunkte die gleiche Farbe haben?')],
        [text('Du musst nichts entschlüsseln. Zerlege jede Zeile in Blöcke zu 32 Hex-Zeichen und male gleiche Blöcke in der gleichen Farbe. Die Blockansicht der Werkbank kann das.')],
        [text(`Das Bild ist ${breite} Punkte breit und ${w.bild.length} hoch. Es gibt nur zwei verschiedene Blöcke. Der helle Rand ist \`${w.bild[0].slice(0, 32)}\`. Alles andere gehört zur Schrift.`)],
        [text(`Auf dem Bild steht in zwei Zeilen \`${w.flag}\`.`), js(CODE.leicht)],
      ];
    }
    const erste = ziffern(w.bits.slice(0, 5));
    const buchstabe = w.flag[3];
    const ende = [formel((ziffern(w.bits).match(/.{5}/g) ?? []).map((b, i) => `${b}  ${w.flag[3 + i]}`).join('\n')), js(CODE[w.stufe]), text(`Die Flag ist \`${w.flag}\`.`)];
    if (w.stufe === 'mittel') {
      return [
        [text('Die Meldung wiederholt sich im Klartext immer wieder. Bei welcher der beiden Betriebsarten siehst du das auch im Geheimtext?')],
        [text('ECB verschlüsselt gleiche Blöcke gleich. CBC mischt vorher den letzten Geheimtextblock dazu, dort wiederholt sich nichts. Zerlege jede Zeile in Blöcke zu 32 Hex-Zeichen und suche doppelte.')],
        [text(`Die ersten fünf Meldungen ergeben \`${erste}\`. Das ist die Zahl ${parseInt(erste, 2)}, also der Buchstabe \`${buchstabe}\`.`)],
        [text('Alle Bits, je Buchstabe eine Zeile:'), ...ende],
      ];
    }
    return [
      [text('Diesmal bestimmst du den Klartext. Welche Eingabe würde bei ECB sofort auffallen, bei CBC aber nicht?')],
      [text('Gib viele gleiche Bytes ein. Die zufälligen Bytes davor verschieben sie nur gegen die Blockgrenzen. Ist die Eingabe lang genug, füllt sie trotzdem mindestens zwei ganze Blöcke, und die sind bei ECB gleich.')],
      [text(`Im schlechtesten Fall gehen 15 Bytes bis zur nächsten Blockgrenze verloren. Mit 15 + 32 = 47 gleichen Bytes bist du immer sicher. Fach 1 bis 5 ergeben \`${erste}\`, also den Buchstaben \`${buchstabe}\`.`)],
      [text('Alle Fächer, je Buchstabe eine Zeile:'), ...ende],
    ];
  },

  erklaerung: (w) => {
    const beispiel = (ecb: boolean): Uint8Array => {
      const i = w.bits.indexOf(ecb);
      if (w.stufe === 'mittel') return w.meldungen[i];
      return automat(w, i + 1, new Uint8Array(64).fill(0x41), new Zufall(`erklaerung|${w.flag}`));
    };
    const zeilen = (ecb: boolean) => {
      const alle = bloecke(beispiel(ecb)).map(bytesZuHex);
      return alle.map((b) => {
        const n = alle.filter((x) => x === b).length;
        return [b, n > 1 ? `${n}-mal` : ''];
      });
    };
    const punkte: string[] = w.bild.join('').match(/.{32}/g) ?? [];
    const hellerBlock = punkte[0];
    const hell = punkte.filter((p) => p === hellerBlock).length;
    return {
      schwachstelle: [
        text('AES selbst ist hier nicht gebrochen. Das Problem ist die Betriebsart ECB („Electronic Codebook“): Sie verschlüsselt jeden Block für sich, wie ein Stempel. Gleicher Klartextblock, gleicher Abdruck. Muster bleiben deshalb sichtbar.'),
        ...(w.stufe === 'leicht' ? [text('Ein bekanntes Beispiel ist das Bild des Linux-Pinguins, der auch nach der Verschlüsselung mit ECB noch klar zu erkennen ist.')] : []),
      ],
      mathematik: [
        text('E ist AES mit festem Schlüssel k, also eine umkehrbare Abbildung von 16 Bytes auf 16 Bytes:'),
        formel('ECB:  c_i = E_k(p_i)\nCBC:  c_i = E_k(p_i XOR c_(i−1)),  c_0 ist der zufällige IV'),
        text('Bei ECB folgt aus p_i = p_j immer c_i = c_j. Bei CBC geht der vorige Geheimtextblock mit ein, deshalb sehen auch gleiche Klartextblöcke verschieden aus. Dass zwei zufällige Blöcke gleich sind, hat nur die Wahrscheinlichkeit 1 zu 2^128.'),
      ],
      angriff:
        w.stufe === 'leicht'
          ? [
              text(`Das Bild besteht aus ${punkte.length} Blöcken, aber nur aus zwei verschiedenen:`),
              tabelle(['Block', 'Anzahl', 'Bedeutung'], [
                [hellerBlock, String(hell), 'hell'],
                [punkte.find((p) => p !== hellerBlock) ?? '', String(punkte.length - hell), 'dunkel'],
              ]),
              text('Welcher Block welche Farbe ist, spielt keine Rolle. Malt man beide verschieden an, erscheint die Schrift:'),
              // Als Code, denn der bricht lange Zeilen nicht um.
              {
                art: 'code',
                sprache: 'text',
                text: w.bild.map((z) => (z.match(/.{32}/g) ?? []).map((b) => (b === hellerBlock ? ' ' : '#')).join('')).join('\n'),
              },
              text(`Ergebnis: \`${w.flag}\``),
            ]
          : [
              ...(w.stufe === 'schwer'
                ? [text('**Gewählter Klartext:** Wir schicken 64-mal das Byte `41`. Davor stehen 5 bis 20 zufällige Bytes. Bis zur nächsten Blockgrenze gehen höchstens 15 unserer Bytes verloren, übrig bleiben mindestens 49. Das sind drei volle, gleiche Blöcke.')]
                : [text(`Der Klartext wiederholt \`${SATZ}\`. Das sind genau 16 Bytes, also ein Block.`)]),
              text(`**ECB**, hier ${w.stufe === 'mittel' ? 'Meldung' : 'Fach'} ${w.bits.indexOf(true) + 1}:`),
              tabelle(['Geheimtextblock', 'kommt vor'], zeilen(true)),
              text(`**CBC**, hier ${w.stufe === 'mittel' ? 'Meldung' : 'Fach'} ${w.bits.indexOf(false) + 1}:`),
              tabelle(['Geheimtextblock', 'kommt vor'], zeilen(false)),
              text('Aus allen Einstellungen entstehen die Bits und daraus die Buchstaben:'),
              formel((ziffern(w.bits).match(/.{5}/g) ?? []).map((b, i) => `${b} = ${String(parseInt(b, 2)).padStart(2)} = ${w.flag[3 + i]}`).join('\n')),
              text(`Ergebnis: \`${w.flag}\``),
            ],
      absicherung: [
        liste(
          'ECB nie für Daten verwenden, die länger als ein Block sind oder sich wiederholen können.',
          'Nimm ein Verfahren mit Echtheitsprüfung und frischer Nonce, zum Beispiel AES-GCM oder ChaCha20-Poly1305. Gleiche Nachrichten sehen dann jedes Mal anders aus.',
          'Vorsicht in Java: `Cipher.getInstance("AES")` bedeutet bei den üblichen Anbietern ECB. Schreibe die Betriebsart immer aus, etwa `"AES/GCM/NoPadding"`.',
        ),
      ],
    };
  },
};

export default aufgabe;
