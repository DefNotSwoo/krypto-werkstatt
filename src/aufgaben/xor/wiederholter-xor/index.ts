import { bytesZuHex, bytesZuText, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { bitAbstand } from '../../../crypto/wiederholterXor';
import { xor, xorPaar } from '../../../crypto/xor';
import { neueFlag, ohneUmlaute, saetze, werkstattwort } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Stufe } from '../../typen';

interface Werte {
  stufe: Stufe;
  schluessel: Uint8Array;
  klar: string;
  flag: string;
  /** Hex mit 32 Bytes je Zeile. */
  geheim: string;
  /** Nur "leicht": ein unverschlüsseltes Protokoll von einem anderen Tag. */
  muster: string;
}

const KOPF = 'WERKSTATT-PROTOKOLL 2.0 |';
const zeilen = (hex: string) => (hex.match(/.{1,64}/g) ?? []).join('\n');
const hex = (b: number) => b.toString(16).padStart(2, '0');

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const flag = neueFlag(zufall);
  const [vorher, nachher] = { leicht: [2, 2], mittel: [6, 4], schwer: [14, 10] }[stufe];
  const schluessel =
    stufe === 'leicht'
      ? textZuBytes(werkstattwort(zufall, 5, 8))
      : zufall.bytes(stufe === 'mittel' ? zufall.ganzzahl(5, 9) : zufall.ganzzahl(18, 26));
  const text = ohneUmlaute(`${saetze(zufall, vorher)} Kennung: ${flag}. ${saetze(zufall, nachher)}`);
  const klar = stufe === 'leicht' ? `${KOPF} ${text}` : text;
  const muster = stufe === 'leicht' ? `${KOPF} ${ohneUmlaute(saetze(zufall, 2))}` : '';
  return { stufe, schluessel, klar, flag, muster, geheim: zeilen(bytesZuHex(xor(textZuBytes(klar), schluessel))) };
}

const CODE_KOPF = `
// material enthält beide Dateien.
const geheim = material['protokoll.txt'].match(/[0-9a-f]{2}/g).map((h) => parseInt(h, 16));
const kopf = '${KOPF}';

// Geheimtext XOR bekannter Klartext = Schlüssel, hier mehrmals hintereinander.
const folge = [...kopf].map((z, i) => geheim[i] ^ z.charCodeAt(0));

// Kürzeste Länge, nach der sich die Folge wiederholt.
let n = 1;
while (folge.some((b, i) => i >= n && b !== folge[i - n])) n++;

const klar = String.fromCharCode(...geheim.map((b, i) => b ^ folge[i % n]));
return klar.match(/KW\\{\\w+\\}/)[0];
`;

const CODE_STATISTIK = `
// material['protokoll.txt'] ist der Inhalt der Datei.
const geheim = material['protokoll.txt'].match(/[0-9a-f]{2}/g).map((h) => parseInt(h, 16));

// Mittlere Zahl verschiedener Bits zwischen Bytes im Abstand n.
function abstand(n) {
  let bits = 0;
  for (let i = n; i < geheim.length; i++) {
    for (let x = geheim[i] ^ geheim[i - n]; x > 0; x >>= 1) bits += x & 1;
  }
  return bits / (geheim.length - n);
}

// Wie gut passt ein Byte zu deutschem Text? Häufigkeit von A bis Z in Prozent, als Logarithmus.
const log = [6.5, 1.9, 3.1, 5.1, 17.4, 1.7, 3, 4.8, 7.6, 0.3, 1.2, 3.4, 2.5, 9.8, 2.5, 0.8,
  0.02, 7, 7.3, 6.2, 4.4, 0.7, 1.9, 0.03, 0.04, 1.1].map((p) => Math.log(p / 100));
function punkte(b) {
  const klein = b | 0x20;
  if (klein >= 97 && klein <= 122) return log[klein - 97] - (b === klein ? 0.3 : 2.8);
  if (b === 32) return -2;
  return b > 32 && b < 127 ? -7 : -12;
}

// Die acht Längen mit dem kleinsten Abstand genauer ansehen.
const laengen = Array.from({ length: 40 }, (_, i) => i + 1)
  .sort((a, b) => abstand(a) - abstand(b)).slice(0, 8);

let bester = { summe: -Infinity };
for (const n of laengen) {
  const schluessel = [];
  let summe = -8 * n; // Strafe, sonst gewinnen Vielfache der Länge
  for (let spalte = 0; spalte < n; spalte++) {
    // Diese Spalte ist ein einzelnes Ein-Byte-XOR.
    const inhalt = geheim.filter((_, i) => i % n === spalte);
    let top = { wert: -Infinity };
    for (let k = 0; k < 256; k++) {
      const wert = inhalt.reduce((s, b) => s + punkte(b ^ k), 0);
      if (wert > top.wert) top = { wert, k };
    }
    schluessel.push(top.k);
    summe += top.wert;
  }
  if (summe > bester.summe) bester = { summe, schluessel };
}

const s = bester.schluessel;
const klar = geheim.map((b, i) => String.fromCharCode(b ^ s[i % s.length])).join('');
return klar.match(/KW\\{\\w+\\}/)[0];
`;

const aufgabe: Aufgabe<Werte> = {
  id: 'wiederholter-xor',
  version: 1,
  titel: 'Das Endlosband',
  kurz: 'XOR mit einem Schlüssel, der sich immer wiederholt.',
  kategorie: 'xor',
  reihenfolge: 2,
  vorwissen: ['Ein-Byte-XOR', 'Idee von Vigenère', 'Bits zählen'],
  punkte: { leicht: 90, mittel: 160, schwer: 230 },
  symbol:
    'M14 10h20a14 14 0 0 1 0 28H14a14 14 0 0 1 0-28zM14 17a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM34 17a7 7 0 1 0 0 14a7 7 0 1 0 0-14z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => [
    text('Die Werkstatt verschlüsselt ihre Protokolle mit einem Lochband. Es steckt voller Schlüssel-Bytes und ist zu einer Schlaufe geklebt: Ist das Band einmal durchgelaufen, fängt es von vorn an.'),
    text(
      {
        leicht: 'Du hast ein verschlüsseltes Protokoll gefunden. Im Papierkorb lag außerdem ein unverschlüsseltes von einem anderen Tag.',
        mittel: 'Du hast ein Protokoll gefunden. Das Band selbst ist verschwunden, es war wohl ziemlich kurz.',
        schwer: 'Nach einem Einbruch wurde das Band verlängert. „Jetzt kann es niemand mehr erraten“, sagt der Meister.',
      }[w.stufe],
    ),
  ],

  ziel: () => [text('Finde die Bytes auf dem Band und entschlüssle das Protokoll. Die Flag steht darin.')],

  material: (w) => [
    { datei: 'protokoll.txt', beschreibung: 'Verschlüsseltes Protokoll in Hex, 32 Bytes je Zeile', inhalt: w.geheim },
    ...(w.stufe === 'leicht'
      ? [{ datei: 'muster.txt', beschreibung: 'Unverschlüsseltes Protokoll von einem anderen Tag', inhalt: w.muster }]
      : []),
  ],

  hinweise: (w) => {
    const n = w.schluessel.length;
    const geheim = hexZuBytes(w.geheim);
    const schluesselHex = bytesZuHex(w.schluessel);
    const ende = (code: string) => [
      text('Das Protokoll lautet:'),
      formel(w.klar),
      js(code),
      text(`Die Flag ist \`${w.flag}\`.`),
    ];
    if (w.stufe === 'leicht') {
      return [
        [text('Vergleiche die Rolle der drei Teile: Klartext, Schlüssel, Geheimtext. Wenn du zwei davon kennst, was ist dann mit dem dritten? Und welcher Teil eines Protokolls ändert sich wohl nie?')],
        [text(`Jedes Protokoll beginnt gleich, nämlich mit \`${KOPF}\`. Verknüpfe die ersten Bytes des Geheimtexts per XOR mit diesem Text. Heraus kommt der Schlüssel, so oft er in den Kopf passt.`)],
        [text(`Der Geheimtext beginnt mit \`${hex(geheim[0])}\`, der Klartext mit \`W\` = \`57\`. Das erste Byte des Schlüssels ist also \`${hex(w.schluessel[0])}\`, der Buchstabe \`${String.fromCharCode(w.schluessel[0])}\`. Mach so weiter, bis sich die Folge wiederholt.`)],
        [text(`Auf dem Band steht **${bytesZuText(w.schluessel)}**, das sind ${n} Bytes.`), ...ende(CODE_KOPF)],
      ];
    }
    return [
      [text('Bytes, die an derselben Stelle des Bandes verschlüsselt wurden, haben denselben Schlüssel. Wie könntest du herausfinden, nach wie vielen Bytes sich das Band wiederholt?')],
      [
        text('Finde zuerst die **Länge** n des Bandes. Vergleiche dazu den Geheimtext mit sich selbst, um n Bytes verschoben, und zähle verschiedene Bits. Beim richtigen n fällt der Schlüssel weg und es bleiben weniger Unterschiede.'),
        text('Danach ist jedes n-te Byte mit demselben Byte verschlüsselt. Das ist n-mal die Aufgabe „Ein-Byte-XOR“.'),
      ],
      [
        text(`Das Band ist **${n}** Bytes lang. Im Abstand ${n} unterscheiden sich im Mittel ${komma(bitAbstand(geheim, n))} Bits je Byte, im Abstand ${n + 1} dagegen ${komma(bitAbstand(geheim, n + 1))}. Das erste Byte des Schlüssels ist \`${hex(w.schluessel[0])}\`.`),
      ],
      [text(`Der ganze Schlüssel in Hex ist \`${schluesselHex}\`.`), ...ende(CODE_STATISTIK)],
    ];
  },

  erklaerung: (w) => {
    const n = w.schluessel.length;
    const geheim = hexZuBytes(w.geheim);
    const klar = textZuBytes(w.klar);
    const wiederholt = Math.floor(geheim.length / n);
    const folge = xorPaar(geheim, textZuBytes(KOPF));
    const spalte = geheim.filter((_, i) => i % n === 0);
    return {
      schwachstelle: [
        text(`Das Band ist ${n} Bytes lang, das Protokoll ${geheim.length} Bytes. Der Schlüssel wird also etwa ${wiederholt}-mal hintereinander benutzt. Jede Wiederholung gibt dem Angreifer eine weitere Probe desselben Schlüssels.`),
        ...(w.stufe === 'schwer'
          ? [text(`Es gibt 256^${n} mögliche Schlüssel, Durchprobieren ist aussichtslos. Das hilft trotzdem nicht: Der Angriff löst jedes der ${n} Bytes einzeln, das sind nur ${n} · 256 = ${n * 256} Versuche.`)]
          : []),
      ],
      mathematik: [
        text('Jedes Byte wird mit dem passenden Byte des Bandes verknüpft. Der Index läuft im Kreis:'),
        formel(`c_i = p_i XOR k_(i mod ${n})`),
        tabelle(
          ['i', `i mod ${n}`, 'Klar', 'Klar (Hex)', 'Schlüssel', 'Geheim'],
          [0, 1, 2, n, n + 1].map((i) => [
            String(i), String(i % n), String.fromCharCode(klar[i]), hex(klar[i]), hex(w.schluessel[i % n]), hex(geheim[i]),
          ]),
        ),
        text(
          w.stufe === 'leicht'
            ? 'Die Gleichung lässt sich umstellen. Wer Klartext und Geheimtext kennt, kennt auch den Schlüssel:'
            : `Verknüpft man zwei Bytes im Abstand ${n}, kommt derselbe Schlüssel zweimal vor und hebt sich auf:`,
        ),
        formel(w.stufe === 'leicht' ? 'k = p XOR c' : `c_i XOR c_(i+${n}) = p_i XOR p_(i+${n})`),
      ],
      angriff: [
        ...(w.stufe === 'leicht'
          ? [
              text(`**Bekannter Klartext:** Jedes Protokoll beginnt mit \`${KOPF}\`. Geheimtext XOR Kopf ergibt:`),
              formel(`${bytesZuHex(geheim.slice(0, 16))}…\nXOR ${bytesZuHex(klar.slice(0, 16))}…\n  = ${bytesZuText(folge)}`),
              text(`Nach ${n} Zeichen beginnt die Folge von vorn. Der Schlüssel ist \`${bytesZuText(w.schluessel)}\`.`),
            ]
          : [
              text('**Länge finden:** Text besteht fast nur aus Kleinbuchstaben und Leerzeichen. Deren Bitmuster ähneln sich. Bei zufälligen Bytes unterscheiden sich im Mittel 4 von 8 Bits, bei Text gegen Text deutlich weniger. Die kleinsten Werte:'),
              tabelle(
                ['Abstand', 'Verschiedene Bits je Byte', ''],
                Array.from({ length: 40 }, (_, i) => i + 1)
                  .map((l) => ({ l, bits: bitAbstand(geheim, l) }))
                  .sort((a, b) => a.bits - b.bits)
                  .slice(0, 6)
                  .map(({ l, bits }) => [String(l), komma(bits), l === n ? 'Länge des Bandes' : l % n === 0 ? `${l / n} · ${n}` : '']),
              ),
              text(`**Schlüssel finden:** Jedes ${n}. Byte gehört zu derselben Stelle des Bandes. Die erste Spalte hat ${spalte.length} Bytes. Für sie werden alle 256 Schlüssel probiert, und \`${hex(w.schluessel[0])}\` liefert den Text mit den typischsten Buchstaben. So geht es mit jeder Spalte weiter.`),
              text(`Schlüssel: \`${bytesZuHex(w.schluessel)}\``),
            ]),
        text(`Klartext: \`${w.klar.slice(0, 160)}…\``),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'Ein Schlüssel darf den Text nicht direkt und wiederholt verknüpfen. Länger machen verschiebt das Problem nur, solange der Text viel länger als der Schlüssel ist.',
          'Stromchiffren erzeugen aus einem kurzen Schlüssel einen Schlüsselstrom, der sich praktisch nie wiederholt und nicht von Zufall zu unterscheiden ist, zum Beispiel ChaCha20 oder AES im Zählermodus.',
          'Bekannter Klartext ist normal, denn Dateien haben feste Köpfe. Eine gute Chiffre bleibt auch dann sicher. Nimm fertige Verfahren wie AES-GCM oder ChaCha20-Poly1305.',
        ),
      ],
    };
  },
};

function komma(x: number): string {
  return x.toFixed(2).replace('.', ',');
}

export default aufgabe;
