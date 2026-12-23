import { verbinden } from '../../../crypto/betriebsarten';
import { bytesZuHex, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { sha256, sha256Fortsetzen, sha256Padding } from '../../../crypto/sha256';
import { neueFlag } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Block, Stufe } from '../../typen';
import { codeAus } from '../../zahlen';
import { JS_SHA } from '../hilfen';

interface Werte {
  stufe: Stufe;
  flag: string;
  geheimnis: Uint8Array;
  daten: string;
  /** So viele Bytes der Signatur werden gedruckt und verglichen. */
  gedruckt: number;
}

const ANHANG = ';artikel=tresor';

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const laenge = stufe === 'leicht' ? 16 : zufall.ganzzahl(8, 40);
  const artikel = zufall.wahl(['schrauben', 'naegel', 'pinsel', 'leim', 'schleifpapier']);
  return {
    stufe,
    flag: neueFlag(zufall),
    geheimnis: zufall.bytes(laenge),
    daten: `kunde=${zufall.ganzzahl(1000, 9999)};menge=${zufall.ganzzahl(2, 20)};artikel=${artikel}`,
    gedruckt: stufe === 'schwer' ? 31 : 32,
  };
}

const hashVon = (w: Werte, daten: Uint8Array) => sha256(verbinden(w.geheimnis, daten));
const signatur = (w: Werte, daten: Uint8Array) => bytesZuHex(hashVon(w, daten).slice(0, w.gedruckt));

/** Alle Teile des Angriffs für die richtige Länge des Geheimnisses. */
function faelschung(w: Werte) {
  const alt = w.geheimnis.length + w.daten.length;
  const padding = sha256Padding(alt);
  const daten = verbinden(textZuBytes(w.daten), padding, textZuBytes(ANHANG));
  const zustand = hashVon(w, textZuBytes(w.daten));
  const neu = sha256Fortsetzen(zustand, alt + padding.length, textZuBytes(ANHANG));
  return { alt, padding, daten, zustand, neu, signatur: bytesZuHex(neu.slice(0, w.gedruckt)) };
}

function einloesen(w: Werte, eingabe: string): string {
  const [, daten, sig] = eingabe.trim().match(/^([0-9a-f]+)\s+([0-9a-f]+)$/i) ?? [];
  if (!daten) throw new Error('Erwartet wird: Daten in Hex, Leerzeichen, Signatur in Hex');
  const bytes = hexZuBytes(daten);
  if (signatur(w, bytes) !== sig.toLowerCase()) return 'Die Signatur ist falsch.';
  const felder = String.fromCharCode(...bytes).split(';').filter((f) => f.startsWith('artikel='));
  const artikel = felder.at(-1)?.slice('artikel='.length);
  return artikel === 'tresor' ? `Der Tresor wird geliefert. Darin liegt ein Zettel: ${w.flag}` : 'Die Ware wird geliefert.';
}

const quelltext = (w: Werte) => `import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Arrays;

public class Kasse {
${w.stufe === 'leicht' ? '    private final byte[] geheimnis = new byte[16]; // Inhalt zufällig' : '    private final byte[] geheimnis; // Inhalt zufällig, 8 bis 40 Bytes lang'}
${w.stufe === 'leicht' ? '' : '\n    Kasse(byte[] geheimnis) {\n        this.geheimnis = geheimnis;\n    }\n'}
    // Signatur = SHA-256(geheimnis + daten)${w.gedruckt < 32 ? '. Auf den Schein passen nur 31 der 32 Bytes.' : ''}
    byte[] signatur(byte[] daten) throws Exception {
        MessageDigest sha = MessageDigest.getInstance("SHA-256");
        sha.update(geheimnis);
        sha.update(daten);
        return ${w.gedruckt < 32 ? 'Arrays.copyOf(sha.digest(), 31)' : 'sha.digest()'};
    }

    String artikel(byte[] daten, byte[] signatur) throws Exception {
        if (!Arrays.equals(signatur(daten), signatur)) return null;
        String artikel = null;
        for (String feld : new String(daten, StandardCharsets.ISO_8859_1).split(";")) {
            if (feld.startsWith("artikel=")) artikel = feld.substring(8);
        }
        return artikel; // Wer "tresor" bestellt hat, bekommt die Flag.
    }
}`;

const CODE = (stufe: Stufe) => codeAus(JS_SHA, `
const [, daten, signatur] = material['lieferschein.txt'].match(/daten = (.+)\\nsignatur = ([0-9a-f]+)/);
const zuHex = (bytes) => bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
const anhang = ausText('${ANHANG}');

// Ein fertiger Hash ist der innere Zustand von SHA-256 nach dem letzten Block.
const alsZustand = (hex) => hex.match(/.{8}/g).map((h) => parseInt(h, 16) | 0);
`, {
  leicht: `
const laenge = 16 + daten.length; // Geheimnis und Daten zusammen
const fuellung = padding(laenge);

// Genau dort weiterrechnen, wo die Kasse aufgehört hat.
const neu = alsHex(sha256(anhang, alsZustand(signatur), laenge + fuellung.length));
const gefaelscht = zuHex([...ausText(daten), ...fuellung, ...anhang]);

const antwort = await orakel.einloesen(gefaelscht + ' ' + neu);
console.log(antwort);
return antwort.match(/KW\\{\\w+\\}/)[0];
`,
  mittel: `
// Die Länge des Geheimnisses ist unbekannt, aber es gibt nur wenige Möglichkeiten.
for (let geheim = 8; geheim <= 40; geheim++) {
  const laenge = geheim + daten.length;
  const fuellung = padding(laenge);
  const neu = alsHex(sha256(anhang, alsZustand(signatur), laenge + fuellung.length));
  const antwort = await orakel.einloesen(zuHex([...ausText(daten), ...fuellung, ...anhang]) + ' ' + neu);
  const flag = antwort.match(/KW\\{\\w+\\}/);
  if (flag) {
    console.log('Länge des Geheimnisses:', geheim);
    return flag[0];
  }
}
`,
  schwer: `
// Unbekannt sind die Länge des Geheimnisses und das letzte Byte des Hashs.
for (let geheim = 8; geheim <= 40; geheim++) {
  const laenge = geheim + daten.length;
  const fuellung = padding(laenge);
  const gefaelscht = zuHex([...ausText(daten), ...fuellung, ...anhang]);
  for (let ende = 0; ende < 256; ende++) {
    const zustand = alsZustand(signatur + ende.toString(16).padStart(2, '0'));
    const neu = alsHex(sha256(anhang, zustand, laenge + fuellung.length));
    const antwort = await orakel.einloesen(gefaelscht + ' ' + neu.slice(0, 62));
    const flag = antwort.match(/KW\\{\\w+\\}/);
    if (flag) {
      console.log('Länge des Geheimnisses:', geheim, 'letztes Byte:', ende);
      return flag[0];
    }
  }
}
`,
}[stufe]);

const aufgabe: Aufgabe<Werte> = {
  id: 'length-extension',
  version: 1,
  titel: 'Der verlängerte Lieferschein',
  kurz: 'Length Extension: Wer einen Hash kennt, kann einfach weiterrechnen.',
  kategorie: 'protokolle',
  reihenfolge: 2,
  vorwissen: ['Hashfunktionen', 'SHA-256 arbeitet in Blöcken zu 64 Bytes', 'Hex'],
  punkte: { leicht: 180, mittel: 220, schwer: 290 },
  symbol: 'M10 4h28v27H10zM15 10h18v3H15zM15 16h18v3H15zM15 22h11v3H15zM10 34h28v10l-4-3-4 3-4-3-4 3-4-3-4 3-4-3z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => [
    text('Die Kasse druckt auf jeden Lieferschein eine Signatur, damit niemand etwas daran ändert. Dafür hasht sie ein Geheimnis zusammen mit den Daten. „SHA-256 ist ungebrochen“, sagt der Kassierer, und damit hat er recht.'),
    text(
      {
        leicht: 'Du hast einen gültigen Schein über ein paar Kleinteile. Viel lieber hättest du den Tresor.',
        mittel: 'Du hast einen gültigen Schein über ein paar Kleinteile. Wie lang das Geheimnis ist, steht diesmal nicht im Quelltext.',
        schwer: 'Der Drucker ist schmaler geworden: Vom Hash passen nur noch 31 der 32 Bytes auf den Schein, und nur die werden geprüft. Wie lang das Geheimnis ist, verrät niemand.',
      }[w.stufe],
    ),
  ],

  ziel: () => [text('Löse einen gültigen Schein ein, auf dem als letzter Artikel `tresor` steht. Das Geheimnis wirst du dabei nie erfahren. Die Kasse nennt dir dann die Flag.')],

  material: (w) => [
    { datei: 'lieferschein.txt', beschreibung: 'Dein gültiger Schein', inhalt: `daten = ${w.daten}\nsignatur = ${signatur(w, textZuBytes(w.daten))}` },
    { datei: 'Kasse.java', beschreibung: 'Quelltext der Kasse, ohne das Geheimnis', inhalt: quelltext(w) },
  ],

  orakel: (stufe) => [
    {
      name: 'einloesen',
      beschreibung: 'Prüft die Signatur eines Lieferscheins und liefert den letzten Artikel, der darauf steht.',
      eingabe: 'Daten in Hex, Leerzeichen, Signatur in Hex',
      beispiel: `${bytesZuHex(textZuBytes('artikel=tresor'))} ${'00'.repeat(stufe === 'schwer' ? 31 : 32)}`,
      antworte: einloesen,
    },
  ],

  hinweise: (w) => {
    const f = faelschung(w);
    const teile = tabelle(
      ['Teil', 'Bytes', 'Inhalt'],
      [
        ['Geheimnis', String(w.geheimnis.length), 'unbekannt'],
        ['alte Daten', String(w.daten.length), w.daten],
        ['Padding', String(f.padding.length), kuerzen(bytesZuHex(f.padding))],
        ['Anhang', String(ANHANG.length), ANHANG],
      ],
    );
    const zusatz: Record<Stufe, Block[]> = {
      leicht: [],
      mittel: [text('Das Padding hängt nur von der Gesamtlänge ab. Dafür brauchst du die Länge des Geheimnisses. Probiere alle von 8 bis 40 durch, die Kasse sagt dir, welche stimmt.')],
      schwer: [text('Zum Weiterrechnen brauchst du alle 32 Bytes des alten Hashs. Eines fehlt, also gibt es 256 Möglichkeiten, und das für jede Länge des Geheimnisses. Das sind höchstens 33 · 256 = 8448 Anfragen.')],
    };
    return [
      [text('SHA-256 verarbeitet die Nachricht Block für Block und merkt sich dazwischen nur 32 Bytes. Was gibt es am Ende als Hash aus? Und was könnte jemand tun, der diese 32 Bytes kennt?')],
      [
        text('Der Hash **ist** der innere Zustand nach dem letzten Block. Du kannst ihn wieder einsetzen und weitere Daten hashen, ohne den Anfang zu kennen. Vorher hat SHA-256 aber ein Padding angehängt: das Byte `80`, dann Nullen, dann die Länge in Bit. Dieses Padding muss Teil deiner neuen Nachricht werden.'),
        ...zusatz[w.stufe],
        text('Du brauchst dafür ein SHA-256, bei dem du den Startzustand selbst setzen kannst. `MessageDigest` und `crypto.subtle` können das nicht. Du findest viele kurze Implementierungen zum Anpassen, oder schreibst es nach FIPS 180-4 selbst.'),
      ],
      [
        ...(w.stufe === 'leicht' ? [] : [text(`Das Geheimnis ist **${w.geheimnis.length}** Bytes lang.${w.stufe === 'schwer' ? ` Das fehlende Byte des alten Hashs ist \`${bytesZuHex(f.zustand.slice(31))}\`.` : ''}`)]),
        text('So ist die neue Nachricht aufgebaut:'),
        teile,
        text(`Setze den alten Hash als Startzustand ein und hashe den Anhang. Als Länge im letzten Padding zählt alles zusammen, also ${f.alt + f.padding.length + ANHANG.length} Bytes.`),
      ],
      [
        text('Die gefälschten Daten und die passende Signatur:'),
        formel(`${bytesZuHex(f.daten)}\n\n${f.signatur}`),
        js(CODE(w.stufe)),
        text(`Die Kasse antwortet mit der Flag \`${w.flag}\`.`),
      ],
    ];
  },

  erklaerung: (w) => {
    const f = faelschung(w);
    const bits = f.alt * 8;
    return {
      schwachstelle: [
        text('Die Signatur ist `SHA-256(geheimnis + daten)`. Das sieht sicher aus, weil das Geheimnis vorn steht. SHA-256 gibt am Ende aber seinen vollständigen inneren Zustand aus. Wer einen gültigen Hash kennt, kann dort weiterrechnen und gültige Signaturen für verlängerte Daten erzeugen.'),
        text('Der Angriff bricht nicht SHA-256, sondern benutzt es genau so, wie es gebaut ist. 2009 ließen sich damit Anfragen an die Schnittstelle von Flickr fälschen.'),
        ...(w.stufe === 'schwer' ? [text('Dass ein Byte des Hashs fehlt, macht den Angriff nur 256-mal so teuer. Wegkürzen hilft erst, wenn sehr viel fehlt.')] : []),
      ],
      mathematik: [
        text('SHA-256 zerlegt die Nachricht in Blöcke M1, M2, … zu 64 Bytes. Eine Funktion f mischt jeden Block in den Zustand H (Merkle-Damgård-Aufbau):'),
        formel('H0 = fester Startwert\nH1 = f(H0, M1)\nH2 = f(H1, M2)\n…\nHash = letztes H'),
        text('Damit die Blöcke aufgehen, wird aufgefüllt. Das Padding hängt nur von der Länge ab:'),
        formel(`Länge: ${w.geheimnis.length} + ${w.daten.length} = ${f.alt} Bytes = ${bits} Bit = 0x${bits.toString(16)}\nPadding: ${bytesZuHex(f.padding)}`),
        text('Für die verlängerte Nachricht gilt deshalb:'),
        formel('SHA-256(geheimnis + daten + padding + anhang)\n  = Weiterrechnen ab dem alten Hash mit dem Anhang'),
      ],
      angriff: [
        ...(w.stufe === 'leicht' ? [] : [text(`**Länge finden:** Für jede Länge von 8 bis 40${w.stufe === 'schwer' ? ' und jedes mögliche letzte Byte' : ''} wird eine Fälschung gebaut und eingereicht. Bei ${w.geheimnis.length} Bytes${w.stufe === 'schwer' ? ` und dem Byte \`${bytesZuHex(f.zustand.slice(31))}\`` : ''} stimmt die Signatur.`)]),
        text('**Zustand übernehmen:** Der alte Hash wird in acht Zahlen zu 32 Bit zerlegt:'),
        formel(bytesZuHex(f.zustand).match(/.{8}/g)!.join(' ')),
        text('**Anhang hashen:** Ab diesem Zustand kommt nur noch der Anhang dazu:'),
        formel(`Anhang         ${ANHANG}\nneuer Hash     ${bytesZuHex(f.neu)}`),
        text('**Einreichen:** Die Kasse hasht Geheimnis, alte Daten, Padding und Anhang und kommt auf denselben Wert. Beim Lesen stört das Padding nicht, denn es gilt der letzte Artikel:'),
        formel(`${w.daten}·····${ANHANG}`),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'Für Signaturen mit einem gemeinsamen Geheimnis HMAC benutzen, in Java `Mac.getInstance("HmacSHA256")`. HMAC hasht das Ergebnis ein zweites Mal zusammen mit dem Schlüssel, der innere Zustand bleibt verborgen.',
          'SHA-3 und BLAKE2 sind so gebaut, dass dieses Weiterrechnen nicht funktioniert. SHA-512/256 schneidet die Hälfte des Zustands ab. Trotzdem gehört ein Geheimnis in HMAC und nicht einfach davor.',
          'Doppelte Felder und unerwartete Bytes in signierten Daten ablehnen, statt stillschweigend das letzte Feld zu nehmen. Signaturen in immer gleicher Zeit vergleichen, in Java mit `MessageDigest.isEqual`.',
        ),
      ],
    };
  },
};

function kuerzen(hex: string): string {
  return hex.length <= 40 ? hex : `${hex.slice(0, 16)}…${hex.slice(-8)}`;
}

export default aufgabe;
