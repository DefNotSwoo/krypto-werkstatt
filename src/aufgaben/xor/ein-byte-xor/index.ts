import { bytesZuHex, bytesZuText, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { klartextWert } from '../../../crypto/statistik';
import { xorEinByte } from '../../../crypto/xor';
import { neueFlag, ohneUmlaute, saetze } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Block, Stufe } from '../../typen';

interface Werte {
  stufe: Stufe;
  schluessel: number;
  klar: string;
  flag: string;
  /** Hex-Zeilen, wie sie in der Datei stehen. */
  zeilen: string[];
  /** Nur "mittel": Index der echten Zeile. */
  zeile: number;
  /** Nur "schwer": Position der Nachricht im Speicherabzug. */
  position: number;
  geraet: string;
}

const ZEILEN = 40;
const ABZUG = 2048;
const BYTES_JE_ZEILE = 32;

const hex = (byte: number) => byte.toString(16).padStart(2, '0');
const bin = (byte: number) => byte.toString(2).padStart(8, '0');
/** Steuerzeichen als Punkt, damit Tabellen lesbar bleiben. */
const sichtbar = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : '·')).join('');

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const schluessel = zufall.ganzzahl(1, 255);
  const flag = neueFlag(zufall);
  const geraet = zufall.wahl(['Drehbank', 'Stechuhr', 'Bandsäge', 'Alarmanlage']);
  const basis = { stufe, schluessel, flag, geraet, zeile: 0, position: 0 };

  if (stufe === 'leicht') {
    const klar = ohneUmlaute(`${saetze(zufall, 1)} Kennung: ${flag}. ${saetze(zufall, 1)}`);
    const geheim = xorEinByte(textZuBytes(klar), schluessel);
    return { ...basis, klar, zeilen: [bytesZuHex(geheim)] };
  }

  if (stufe === 'mittel') {
    const klar = `Kennung ${flag} heute am Tor ${zufall.ganzzahl(1, 9)} melden.`;
    const geheim = xorEinByte(textZuBytes(klar), schluessel);
    const zeile = zufall.ganzzahl(0, ZEILEN - 1);
    const zeilen = Array.from({ length: ZEILEN }, (_, i) =>
      bytesZuHex(i === zeile ? geheim : zufall.bytes(geheim.length)),
    );
    return { ...basis, klar, zeile, zeilen };
  }

  const klar = `Kennung: ${flag}. Bitte nicht weitergeben!`;
  const abzug = zufall.bytes(ABZUG);
  const position = zufall.ganzzahl(64, ABZUG - klar.length - 64);
  abzug.set(xorEinByte(textZuBytes(klar), schluessel), position);
  const zeilen = bytesZuHex(abzug).match(new RegExp(`.{${2 * BYTES_JE_ZEILE}}`, 'g')) ?? [];
  return { ...basis, klar, position, zeilen };
}

/** Der Abschnitt des Materials, in dem die Nachricht wirklich steckt. */
function geheimBytes(w: Werte): Uint8Array {
  if (w.stufe !== 'schwer') return hexZuBytes(w.zeilen[w.zeile]);
  return hexZuBytes(w.zeilen.join('')).slice(w.position, w.position + w.klar.length);
}

/** Position des "K" der Flag im Speicherabzug. */
const flagPosition = (w: Werte) => w.position + w.klar.indexOf('KW{');

/** Alle Stellen, an denen die Differenzen von "KW{" vorkommen. */
function kwStellen(bytes: Uint8Array): number[] {
  const stellen: number[] = [];
  for (let i = 0; i + 2 < bytes.length; i++) {
    if ((bytes[i] ^ bytes[i + 1]) === 0x1c && (bytes[i + 1] ^ bytes[i + 2]) === 0x2c) stellen.push(i);
  }
  return stellen;
}

function besteSchluessel(geheim: Uint8Array): string[][] {
  return Array.from({ length: 256 }, (_, k) => ({ k, klar: xorEinByte(geheim, k) }))
    .map((v) => ({ ...v, wert: klartextWert(v.klar) }))
    .sort((a, b) => b.wert - a.wert)
    .slice(0, 3)
    .map((v) => [`0x${hex(v.k)}`, v.wert.toFixed(0), sichtbar(v.klar.slice(0, 28))]);
}

const verschiedene = (zeile: string) => new Set(hexZuBytes(zeile)).size;

function rechenbeispiel(geheim: Uint8Array, k: number): Block {
  return tabelle(
    ['Geheim', 'binär', `XOR 0x${hex(k)}`, 'Hex', 'Zeichen'],
    Array.from(geheim.slice(0, 4), (c) => [
      hex(c), bin(c), bin(c ^ k), hex(c ^ k), String.fromCharCode(c ^ k),
    ]),
  );
}

const CODE_ZEILEN = (datei: string) => `
// material['${datei}'] ist der Inhalt der Datei.
for (const zeile of material['${datei}'].split('\\n')) {
  const bytes = zeile.match(/../g).map((h) => parseInt(h, 16));
  for (let k = 0; k < 256; k++) {
    const klar = String.fromCharCode(...bytes.map((b) => b ^ k));
    const treffer = klar.match(/KW\\{\\w+\\}/);
    if (treffer) return treffer[0];
  }
}
`;

const CODE_ABZUG = `
// material['speicher.txt'] ist der Inhalt der Datei.
const bytes = material['speicher.txt'].match(/[0-9a-f]{2}/g).map((h) => parseInt(h, 16));

for (let i = 0; i + 2 < bytes.length; i++) {
  // Beim Verknüpfen zweier Nachbarn fällt der Schlüssel weg.
  if ((bytes[i] ^ bytes[i + 1]) !== 0x1c) continue;     // K ^ W
  if ((bytes[i + 1] ^ bytes[i + 2]) !== 0x2c) continue; // W ^ {
  const k = bytes[i] ^ 'K'.charCodeAt(0);
  const klar = String.fromCharCode(...bytes.slice(i, i + 60).map((b) => b ^ k));
  const treffer = klar.match(/^KW\\{\\w+\\}/);
  if (treffer) return treffer[0];
}
`;

const DATEI: Record<Stufe, string> = {
  leicht: 'meldung.txt',
  mittel: 'meldungen.txt',
  schwer: 'speicher.txt',
};

const aufgabe: Aufgabe<Werte> = {
  id: 'ein-byte-xor',
  version: 1,
  titel: 'Der sparsame Funkkasten',
  kurz: 'Ein-Byte-XOR: ein Schlüssel, der in ein einziges Byte passt.',
  kategorie: 'xor',
  reihenfolge: 1,
  vorwissen: ['Bytes und Hex-Schreibweise', 'XOR auf einzelnen Bits', 'ASCII-Tabelle'],
  punkte: { leicht: 80, mittel: 120, schwer: 180 },
  symbol:
    'M24 4a20 20 0 1 0 0 40a20 20 0 1 0 0-40zM22 8.2V22H8.2A16 16 0 0 1 22 8.2zM26 8.2A16 16 0 0 1 39.8 22H26zM8.2 26H22V39.8A16 16 0 0 1 8.2 26zM26 26H39.8A16 16 0 0 1 26 39.8z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => {
    const anfang = `Ein alter Funkkasten an der ${w.geraet} verschickt Meldungen. Der Hersteller wirbt mit „Verschlüsselung in nur einem Byte Speicher“.`;
    if (w.stufe === 'leicht') return [text(`${anfang} Du hast eine Meldung mitgeschnitten.`)];
    if (w.stufe === 'mittel') {
      return [text(`${anfang} Damit niemand die echte Meldung findet, sendet er dazwischen gleich lange Zeilen aus reinem Rauschen.`)];
    }
    return [text(`${anfang} Du hast seinen Speicher ausgelesen. Fast alles darin ist Zufall, aber irgendwo liegt noch eine verschlüsselte Meldung.`)];
  },

  ziel: (w) => [
    text(
      w.stufe === 'leicht'
        ? 'Finde das Schlüssel-Byte und entschlüssle die Meldung. Die Flag steht darin.'
        : w.stufe === 'mittel'
          ? `Finde unter ${ZEILEN} Zeilen die echte Meldung und entschlüssle sie. Die Flag steht darin.`
          : `Finde die Meldung in ${ABZUG} Bytes Speicher und entschlüssle sie. Die Flag steht darin.`,
    ),
  ],

  material: (w) => [
    {
      datei: DATEI[w.stufe],
      beschreibung:
        w.stufe === 'leicht'
          ? 'Mitgeschnittene Meldung. Je zwei Hex-Zeichen sind ein Byte.'
          : w.stufe === 'mittel'
            ? `${ZEILEN} Zeilen in Hex, jede gleich lang`
            : `Speicherabzug in Hex, ${BYTES_JE_ZEILE} Bytes je Zeile`,
      inhalt: w.zeilen.join('\n'),
    },
  ],

  hinweise: (w) => {
    const loesungsteil = [
      formel(w.klar),
      js(w.stufe === 'schwer' ? CODE_ABZUG : CODE_ZEILEN(DATEI[w.stufe])),
      text(`Die Flag ist \`${w.flag}\`.`),
    ];
    if (w.stufe === 'leicht') {
      const geheim = geheimBytes(w);
      const stelle = w.klar.indexOf('KW{');
      return [
        [text('Ein Byte hat 8 Bit. Wie viele verschiedene Schlüssel kann es dann geben, und wie lange braucht ein Computer dafür?')],
        [text('Probiere alle 256 Schlüssel. XOR hebt sich selbst auf: Wer noch einmal mit demselben Byte verknüpft, bekommt den Klartext zurück. Suche danach im Ergebnis nach `KW{`.')],
        [text(`An Position ${stelle} (ab 0 gezählt) steht das Byte \`${hex(geheim[stelle])}\`. Dort beginnt im Klartext die Flag mit \`K\`, also \`4b\`. Was ergibt \`${hex(geheim[stelle])}\` XOR \`4b\`?`)],
        [
          text(`\`${hex(geheim[stelle])}\` XOR \`4b\` = \`${hex(w.schluessel)}\`. Das ist der Schlüssel. Damit wird die Meldung zu:`),
          ...loesungsteil,
        ],
      ];
    }
    if (w.stufe === 'mittel') {
      return [
        [text('Rauschen bleibt Rauschen, egal mit welchem Byte du es verknüpfst. Was passiert dagegen mit der echten Zeile, wenn du den richtigen Schlüssel triffst?')],
        [text(`Es gibt ${ZEILEN} Zeilen und 256 Schlüssel, also ${ZEILEN * 256} Versuche. Prüfe bei jedem, ob lesbarer Text mit \`KW{\` entsteht. Alternative ohne Schlüssel: In echtem Text wiederholen sich Zeichen, im Rauschen kaum.`)],
        [text(`Die echte Meldung ist Zeile **${w.zeile + 1}**. In ihr kommen nur ${verschiedene(w.zeilen[w.zeile])} verschiedene Byte-Werte vor. Jetzt fehlt noch das Schlüssel-Byte.`)],
        [text(`Zeile ${w.zeile + 1} mit dem Schlüssel \`${hex(w.schluessel)}\` ergibt:`), ...loesungsteil],
      ];
    }
    const stellen = kwStellen(hexZuBytes(w.zeilen.join('')));
    return [
      [text('Alle Bytes der Meldung sind mit demselben Schlüssel verknüpft. Was bleibt übrig, wenn du zwei benachbarte Geheimtext-Bytes miteinander per XOR verknüpfst?')],
      [
        text('Der Schlüssel fällt weg, denn er kommt zweimal vor:'),
        formel('(a XOR k) XOR (b XOR k) = a XOR b'),
        text('Du kennst den Anfang der Flag, `KW{`. Berechne daraus die zwei Differenzen und suche sie im Speicher.'),
      ],
      [
        text(`\`K\` XOR \`W\` ist \`1c\`, \`W\` XOR \`{\` ist \`2c\`. Diese beiden Differenzen stehen hintereinander ab Position ${stellen.join(' und ')} (ab 0 gezählt). Bestimme dort den Schlüssel aus \`K\` = \`4b\`.`),
      ],
      [
        text(`Die Flag beginnt an Position ${flagPosition(w)}. Dort steht \`${hex(0x4b ^ w.schluessel)}\`, und \`${hex(0x4b ^ w.schluessel)}\` XOR \`4b\` = \`${hex(w.schluessel)}\`. Die ganze Meldung lautet:`),
        ...loesungsteil,
      ],
    ];
  },

  erklaerung: (w) => {
    const geheim = geheimBytes(w);
    const andere = w.zeilen.filter((_, i) => i !== w.zeile).map(verschiedene);
    const mittelwert = andere.reduce((a, b) => a + b, 0) / Math.max(1, andere.length);
    return {
      schwachstelle: [
        text(`Der Schlüssel ist ein einziges Byte, hier \`${hex(w.schluessel)}\`. Es gibt nur 256 Möglichkeiten. Außerdem wird jedes Zeichen gleich behandelt: Gleiche Zeichen im Klartext ergeben gleiche Bytes im Geheimtext.`),
        ...(w.stufe === 'leicht'
          ? []
          : [text('Das Verstecken hilft nicht. Verschlüsselter Text mit so kurzem Schlüssel hat eine Struktur, und Zufall hat keine.')]),
      ],
      mathematik: [
        text('XOR vergleicht zwei Bits: gleich ergibt 0, verschieden ergibt 1. Zweimal derselbe Wert hebt sich auf, deshalb ist Verschlüsseln und Entschlüsseln dieselbe Rechnung:'),
        formel(`c = p XOR k\nc XOR k = p XOR k XOR k = p`),
        text('Die ersten Bytes der Meldung:'),
        rechenbeispiel(geheim, w.schluessel),
      ],
      angriff: [
        ...(w.stufe === 'mittel'
          ? [
              text(`**Zeile finden:** Zeile ${w.zeile + 1} enthält nur ${verschiedene(w.zeilen[w.zeile])} verschiedene Byte-Werte. Die anderen Zeilen haben im Schnitt ${mittelwert.toFixed(1).replace('.', ',')}. Diese Zahl ändert sich durch den Schlüssel nicht.`),
            ]
          : []),
        ...(w.stufe === 'schwer'
          ? [
              text('**Position finden:** Beim XOR zweier Nachbarn fällt der Schlüssel weg. Die Differenzen von `KW{` sind also im Geheimtext direkt sichtbar:'),
              formel(
                `4b XOR 57 = 1c   (K, W)\n57 XOR 7b = 2c   (W, {)\n\nab Position ${flagPosition(w)}: ${[0x4b, 0x57, 0x7b].map((b) => hex(b ^ w.schluessel)).join(' ')}\n${hex(0x4b ^ w.schluessel)} XOR ${hex(0x57 ^ w.schluessel)} = 1c\n${hex(0x57 ^ w.schluessel)} XOR ${hex(0x7b ^ w.schluessel)} = 2c`,
              ),
              text('In reinem Zufall passt eine Stelle nur mit Wahrscheinlichkeit 1 zu 65 536 zu beiden Differenzen. Fehltreffer sind also selten.'),
            ]
          : []),
        text(`**Schlüssel finden:** Aus einem bekannten Zeichen folgt der Schlüssel sofort. Das \`K\` der Flag (\`4b\`) wurde zu \`${hex(0x4b ^ w.schluessel)}\`:`),
        formel(`k = ${hex(0x4b ^ w.schluessel)} XOR 4b = ${hex(w.schluessel)}`),
        text('Es geht auch ohne bekanntes Zeichen. Probiere alle 256 Schlüssel und bewerte, wie deutsch das Ergebnis aussieht. Näher an 0 ist besser:'),
        tabelle(['Schlüssel', 'Bewertung', 'Anfang des Textes'], besteSchluessel(geheim)),
        text(`Klartext: \`${bytesZuText(xorEinByte(geheim, w.schluessel))}\``),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'XOR selbst ist nicht das Problem. Auch AES im Zählermodus verknüpft am Ende per XOR. Entscheidend ist, womit verknüpft wird.',
          'Der Schlüsselstrom muss so lang wie die Nachricht sein, unvorhersagbar sein und darf nie wiederverwendet werden.',
          'In der Praxis erzeugt ihn eine geprüfte Chiffre wie ChaCha20-Poly1305 oder AES-GCM. Beide erkennen auch, wenn jemand die Nachricht verändert.',
        ),
      ],
    };
  },
};

export default aufgabe;
