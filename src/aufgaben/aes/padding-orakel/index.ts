import { Aes } from '../../../crypto/aes';
import { auffuellen, bloecke, cbcEntschluesseln, cbcVerschluesseln, paddingEntfernen, verbinden } from '../../../crypto/betriebsarten';
import { bytesZuHex, bytesZuText, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { neueFlag } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Block, Stufe } from '../../typen';
import { blockweise, hexByte, sichtbar } from '../hilfen';

interface Werte {
  stufe: Stufe;
  flag: string;
  aes: Aes;
  iv: Uint8Array;
  /** Klartext der mitgeschnittenen Nachricht. */
  klar: string;
  /** Nur "schwer": Der Befehl, der die Flag liefert. */
  befehl: string;
  /** Antworten des Pförtners. */
  falschesPadding: string;
  falscherInhalt: string;
  angenommen: string;
}

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const flag = neueFlag(zufall);
  const eins = zufall.ganzzahl(10, 99);
  let zwei = eins;
  while (zwei === eins) zwei = zufall.ganzzahl(10, 99);
  const tresor = zufall.ganzzahl(100, 999);
  return {
    stufe,
    flag,
    aes: new Aes(zufall.bytes(16)),
    iv: zufall.bytes(16),
    klar: {
      leicht: `Kennung: ${flag}.`,
      mittel: `Kennung fuer heute: ${flag}. Zettel danach verbrennen!`,
      schwer: 'licht einschalten',
    }[stufe],
    befehl: stufe === 'schwer' ? `tresor ${tresor} oeffnen` : '',
    falschesPadding: stufe === 'leicht' ? 'Padding falsch.' : `Fehler ${eins}`,
    falscherInhalt: stufe === 'leicht' ? 'Padding richtig, aber der Inhalt ergibt keinen Sinn.' : `Fehler ${zwei}`,
    angenommen: 'Nachricht angenommen.',
  };
}

/** IV und Geheimtext einer Nachricht. */
const nachricht = (w: Werte) =>
  verbinden(w.iv, cbcVerschluesseln(w.aes, w.iv, auffuellen(textZuBytes(w.klar))));

function antworte(w: Werte, eingabe: string): string {
  const bytes = hexZuBytes(eingabe);
  if (bytes.length < 32 || bytes.length % 16 !== 0) {
    throw new Error('Eine Nachricht besteht aus dem IV (16 Bytes) und mindestens einem Block zu 16 Bytes.');
  }
  const klar = paddingEntfernen(cbcEntschluesseln(w.aes, bytes.slice(0, 16), bytes.slice(16)));
  if (klar === null) return w.falschesPadding;
  const inhalt = bytesZuText(klar);
  if (w.befehl && inhalt === w.befehl) return `Tresor offen. Die Flag lautet ${w.flag}`;
  return inhalt === w.klar ? w.angenommen : w.falscherInhalt;
}

const befehle = (w: Werte) => `Befehle für den Pförtner, immer genau so geschrieben:

licht einschalten
licht ausschalten
tor schliessen
${w.befehl}

Nur mit dem richtigen Schlüssel verschlüsselte Befehle werden ausgeführt.
Das Öffnen des Tresors nennt außerdem die Flag.`;

const quelltext = (w: Werte) => `import java.util.Arrays;
import javax.crypto.BadPaddingException;
import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.IvParameterSpec;

public class Pfoertner {
    private final SecretKey schluessel; // geheim

    Pfoertner(SecretKey schluessel) {
        this.schluessel = schluessel;
    }

    // Eine Nachricht besteht aus 16 Bytes IV und dem Geheimtext.
    String ${w.stufe === 'schwer' ? 'senden' : 'pruefen'}(byte[] nachricht) throws Exception {
        byte[] iv = Arrays.copyOfRange(nachricht, 0, 16);
        byte[] geheim = Arrays.copyOfRange(nachricht, 16, nachricht.length);
        Cipher aes = Cipher.getInstance("AES/CBC/PKCS5Padding");
        aes.init(Cipher.DECRYPT_MODE, schluessel, new IvParameterSpec(iv));
        try {
            return bearbeiten(new String(aes.doFinal(geheim)));
        } catch (BadPaddingException e) {
            return ${w.stufe === 'leicht' ? `"${w.falschesPadding}"` : 'Fehler.PADDING; // Welche Nummer das ist, bleibt intern.'}${w.stufe === 'leicht' ? ';' : ''}
        }
    }
}`.replace(`${w.stufe === 'schwer' ? 'senden' : 'pruefen'}(byte[]`, (t) => t).replace(
  '\n    }\n}',
  `\n    }\n\n    // Führt gültige ${w.stufe === 'schwer' ? 'Befehle' : 'Nachrichten'} aus. Alles andere ergibt ${w.stufe === 'leicht' ? 'eine andere Meldung' : 'eine andere Fehlernummer'}.\n    private String bearbeiten(String klartext) {\n        return "..."; // hier gekürzt\n    }\n}`,
);

const GRUNDLAGE = (befehl: string) => `
const zuBytes = (hex) => hex.match(/../g).map((h) => parseInt(h, 16));
const zuHex = (bytes) => bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
const frage = (davor, block) => orakel.${befehl}(zuHex([...davor, ...block]));

// Welche Antwort heißt "Padding falsch"? Zufällige Nachrichten haben fast
// immer falsches Padding, also ist es die häufigste.
const antworten = [];
for (let i = 0; i < 16; i++) antworten.push(await frage(Array(16).fill(i), Array(16).fill(0)));
const wieOft = (a) => antworten.filter((b) => b === a).length;
const falsch = antworten.reduce((a, b) => (wieOft(b) > wieOft(a) ? b : a));
const gueltig = async (davor, block) => (await frage(davor, block)) !== falsch;

// Liefert D(block): den Block nach AES, aber vor dem XOR mit dem vorigen.
async function zwischenwert(block) {
  const z = Array(16).fill(0);
  for (let stelle = 15; stelle >= 0; stelle--) {
    const n = 16 - stelle; // dieses Padding soll entstehen
    const davor = z.map((b, i) => (i > stelle ? b ^ n : 0));
    for (let versuch = 0; versuch < 256; versuch++) {
      davor[stelle] = versuch;
      if (!(await gueltig(davor, block))) continue;
      if (stelle === 15) {
        // Nur bei Padding 01 ist das vorletzte Byte egal.
        const probe = davor.with(14, 1);
        if (!(await gueltig(probe, block))) continue;
      }
      z[stelle] = versuch ^ n;
      break;
    }
  }
  return z;
}
`;

const CODE_LESEN = `${GRUNDLAGE('pruefen')}
const bloecke = material['nachricht.txt'].match(/.{32}/g).map(zuBytes);
let klar = '';
for (let i = 1; i < bloecke.length; i++) {
  const z = await zwischenwert(bloecke[i]);
  klar += String.fromCharCode(...z.map((b, j) => b ^ bloecke[i - 1][j]));
  console.log(klar);
}
return klar.match(/KW\\{\\w+\\}/)[0];
`;

const CODE_SCHREIBEN = `${GRUNDLAGE('senden')}
const befehl = material['befehle.txt'].match(/^tresor.*$/m)[0];
const n = 16 - (befehl.length % 16);
const klar = [...[...befehl].map((z) => z.charCodeAt(0)), ...Array(n).fill(n)];

// Von hinten: Der letzte Geheimtextblock ist beliebig. Der Block davor wird so
// gewählt, dass beim XOR genau der gewünschte Klartext entsteht.
let block = Array(16).fill(0);
let nachricht = [...block];
for (let ab = klar.length - 16; ab >= 0; ab -= 16) {
  const z = await zwischenwert(block);
  block = z.map((b, i) => b ^ klar[ab + i]);
  nachricht = [...block, ...nachricht];
}
const antwort = await orakel.senden(zuHex(nachricht));
console.log(antwort);
return antwort.match(/KW\\{\\w+\\}/)[0];
`;

const xor = (a: Uint8Array, b: Uint8Array) => a.map((x, i) => x ^ b[i]);

/** Block, um den es in Hinweisen und Erklärung geht, mit allen Zwischenwerten. */
function beispiel(w: Werte) {
  if (w.stufe === 'schwer') {
    const klar = bloecke(auffuellen(textZuBytes(w.befehl)));
    const block = new Uint8Array(16);
    const z = w.aes.entschluesseln(block);
    const p = klar[klar.length - 1];
    return { block, z, p, davor: xor(z, p) };
  }
  const alle = bloecke(nachricht(w));
  const [davor, block] = alle.slice(-2);
  const z = w.aes.entschluesseln(block);
  return { block, z, p: xor(z, davor), davor };
}

/** Die vollständige Nachricht, die der Angriff bei "schwer" baut. */
function gebaut(w: Werte): Uint8Array {
  let block: Uint8Array = new Uint8Array(16);
  let ergebnis = block;
  for (const p of bloecke(auffuellen(textZuBytes(w.befehl))).reverse()) {
    block = xor(w.aes.entschluesseln(block), p);
    ergebnis = verbinden(block, ergebnis);
  }
  return ergebnis;
}

const aufgabe: Aufgabe<Werte> = {
  id: 'padding-orakel',
  version: 1,
  titel: 'Der pingelige Pförtner',
  kurz: 'AES-CBC: Eine Fehlermeldung zu viel verrät den ganzen Text.',
  kategorie: 'aes',
  reihenfolge: 4,
  vorwissen: ['Der Passierschein', 'PKCS#7-Padding', 'Verschachtelte Schleifen'],
  punkte: { leicht: 220, mittel: 280, schwer: 360 },
  symbol: 'M6 6h36v26H26L15 42V32H6zM17 12a5 5 0 1 0 0 10a5 5 0 1 0 0-10zM30 11h4v11h-4zM30 24h4v4h-4z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => [
    text('Der Pförtner nimmt verschlüsselte Nachrichten an, mit AES im CBC-Modus und einem guten Schlüssel. Er ist sehr genau: Wenn mit einer Nachricht etwas nicht stimmt, sagt er, was.'),
    text(
      {
        leicht: 'Du hast eine Nachricht mitgeschnitten. Lesen kannst du sie nicht, aber du kannst dem Pförtner alles Mögliche vorlegen und zuhören.',
        mittel: 'Nach einer Prüfung nennt er nur noch Fehlernummern statt Klartext. Was die Nummern bedeuten, ist geheim. Du hast eine Nachricht mitgeschnitten.',
        schwer: 'Der Pförtner führt Befehle aus. Eine Liste davon hast du gefunden, aber keinen einzigen Schlüssel. Und niemand hat je den Befehl für den Tresor geschickt, den du mitschneiden könntest.',
      }[w.stufe],
    ),
  ],

  ziel: (w) => [
    text(
      w.stufe === 'schwer'
        ? `Bringe den Pförtner dazu, den Befehl \`${w.befehl}\` auszuführen. Du musst also etwas verschlüsseln, ohne den Schlüssel zu kennen. Zur Belohnung nennt er die Flag.`
        : 'Entschlüssle die mitgeschnittene Nachricht. Die Flag steht darin.',
    ),
  ],

  material: (w) => [
    w.stufe === 'schwer'
      ? { datei: 'befehle.txt', beschreibung: 'Liste der Befehle im Klartext', inhalt: befehle(w) }
      : { datei: 'nachricht.txt', beschreibung: 'Mitgeschnittene Nachricht in Hex: 16 Bytes IV, dann der Geheimtext', inhalt: bytesZuHex(nachricht(w)) },
    { datei: 'Pfoertner.java', beschreibung: 'Quelltext des Pförtners, gekürzt', inhalt: quelltext(w) },
  ],

  orakel: (stufe) => [
    {
      name: stufe === 'schwer' ? 'senden' : 'pruefen',
      beschreibung: stufe === 'schwer' ? 'Schickt dem Pförtner einen verschlüsselten Befehl.' : 'Legt dem Pförtner eine Nachricht vor.',
      eingabe: 'Nachricht in Hex: 16 Bytes IV, dann mindestens ein Block',
      beispiel: '00'.repeat(32),
      antworte,
    },
  ],

  hinweise: (w) => {
    const { z, davor } = beispiel(w);
    const grundlage: Block[] = [
      text('Schicke zwei Blöcke: einen selbst gewählten Block f und dahinter den Block c, der dich interessiert. Der Pförtner berechnet als Klartext:'),
      formel('p = D_k(c) XOR f'),
      text('Nenne den unbekannten Teil z = D_k(c). Probiere für das letzte Byte von f alle 256 Werte. Meldet der Pförtner kein falsches Padding, endet p auf `01`. Dann kennst du das letzte Byte von z. Danach stellst du es auf `02` ein und suchst das vorletzte und so weiter.'),
    ];
    if (w.stufe === 'schwer') {
      return [
        [text('Mit einem Padding-Orakel kannst du für jeden Block herausfinden, was AES beim Entschlüsseln daraus macht. Wenn du das weißt: Wer bestimmt dann eigentlich, welcher Klartext herauskommt?')],
        [...grundlage, text('Kennst du z ganz, setzt du f = z XOR Wunschtext. So baust du die Nachricht von hinten nach vorn. Der letzte Block darf beliebig sein.')],
        [text(`Nimm als letzten Block 16-mal \`00\`. Dazu gehört z = \`${bytesZuHex(z)}\`. Der Wunschtext mit Padding endet auf \`${bytesZuHex(xor(z, davor))}\`. Der Block davor ist also \`${bytesZuHex(davor)}\`. Zu ihm musst du nun wieder das passende z finden.`)],
        [text('Die fertige Nachricht:'), formel(blockweise(gebaut(w), '\n')), js(CODE_SCHREIBEN), text(`Der Pförtner antwortet mit der Flag \`${w.flag}\`.`)],
      ];
    }
    return [
      [text('Der Pförtner sagt dir nie, was in einer Nachricht steht. Er verrät aber bei jeder, ob das Padding stimmt. Was weißt du über das letzte Byte des Klartexts, wenn es stimmt?')],
      [
        ...grundlage,
        ...(w.stufe === 'mittel' ? [text('Vorher musst du herausfinden, welche Fehlernummer falsches Padding bedeutet. Schicke dafür beliebige Blöcke: Fast alle haben falsches Padding.')] : []),
      ],
      [
        ...(w.stufe === 'mittel' ? [text(`**${w.falschesPadding}** steht für falsches Padding.`)] : []),
        text(`Nimm den letzten Block der Nachricht. Mit f = 15-mal \`00\` und dann \`${hexByte(z[15] ^ 1)}\` ist das Padding richtig. Also ist das letzte Byte von z gleich \`${hexByte(z[15] ^ 1)}\` XOR \`01\` = \`${hexByte(z[15])}\`. In der echten Nachricht steht davor \`${hexByte(davor[15])}\`, und \`${hexByte(z[15])}\` XOR \`${hexByte(davor[15])}\` = \`${hexByte(z[15] ^ davor[15])}\`. Das ist das Padding der Nachricht.`),
      ],
      [text(`Der Klartext lautet \`${w.klar}\`.`), js(CODE_LESEN), text(`Die Flag ist \`${w.flag}\`.`)],
    ];
  },

  erklaerung: (w) => {
    const { block, z, p, davor } = beispiel(w);
    const anzahl = bloecke(auffuellen(textZuBytes(w.stufe === 'schwer' ? w.befehl : w.klar))).length;
    return {
      schwachstelle: [
        text(`Der Pförtner unterscheidet zwischen falschem Padding (\`${w.falschesPadding}\`) und falschem Inhalt (\`${w.falscherInhalt}\`). Das ist nur ein einziges Bit an Information je Anfrage, aber der Angreifer darf beliebig oft fragen und die Nachricht vorher verändern.`),
        text('Den Angriff hat Serge Vaudenay 2002 beschrieben. Er traf danach viele echte Systeme, 2014 zum Beispiel unter dem Namen POODLE die alte Verschlüsselung SSL 3.0.'),
        ...(w.stufe === 'mittel' ? [text('Nummern statt Texte helfen nicht. Es genügt, dass sich die Antworten unterscheiden. Sogar ein Unterschied in der Antwortzeit kann reichen.')] : []),
      ],
      mathematik: [
        text('PKCS#7 füllt auf: Fehlen n Bytes bis zur Blockgrenze, wird n-mal das Byte n angehängt. Gültig sind also nur die Enden `01`, `02 02`, `03 03 03` und so weiter.'),
        text('Der Angreifer schickt einen eigenen Block f und dahinter den Block c. Der Server rechnet:'),
        formel('z = D_k(c)          unbekannt, aber für dasselbe c immer gleich\np = z XOR f         f bestimmt der Angreifer'),
        text('Endet p auf `01`, ist das Padding gültig. Dann gilt für das letzte Byte:'),
        formel('z_15 = f_15 XOR 01'),
      ],
      angriff: [
        text(`Als Beispiel der ${w.stufe === 'schwer' ? 'frei gewählte letzte Block' : 'letzte Block der Nachricht'}, c = \`${bytesZuHex(block)}\`. Von hinten nach vorn, die ersten vier Schritte:`),
        tabelle(
          ['Stelle', 'Ziel-Padding n', 'f mit gültigem Padding', 'z = f XOR n'],
          [15, 14, 13, 12].map((i) => [String(i), hexByte(16 - i), hexByte(z[i] ^ (16 - i)), hexByte(z[i])]),
        ),
        text('**Vorsicht beim ersten Schritt:** Das Padding ist auch gültig, wenn der Text zufällig auf `02 02` endet. Deshalb wird das vorletzte Byte geändert und noch einmal gefragt. Nur bei `01` bleibt das Padding dann gültig.'),
        ...(w.stufe === 'schwer'
          ? [
              text('**Verschlüsseln ohne Schlüssel:** Ist z bekannt, ergibt f = z XOR Wunschtext genau den Wunschtext:'),
              formel(`z            ${bytesZuHex(z)}\nWunschtext   ${bytesZuHex(p)}   ${sichtbar(p)}\nf            ${bytesZuHex(davor)}`),
              text('Der so berechnete Block f ist selbst wieder ein Geheimtextblock. Zu ihm sucht man das nächste z und arbeitet sich nach vorn. Der erste Block ist der IV. Die fertige Nachricht:'),
              formel(blockweise(gebaut(w), '\n')),
            ]
          : [
              text('**Klartext:** Jetzt kommt der echte vorige Block der Nachricht dazu:'),
              formel(`z            ${bytesZuHex(z)}\nvoriger      ${bytesZuHex(davor)}\nKlartext     ${bytesZuHex(p)}   ${sichtbar(p)}`),
              text(`Mit allen Blöcken entsteht \`${w.klar}\``),
            ]),
        text(`**Aufwand:** Im Mittel 128 Versuche je Byte, also rund ${anzahl} · 16 · 128 = ${anzahl * 2048} Anfragen. Alle Schlüssel durchzuprobieren bräuchte bis zu 2^128.`),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'Verfahren mit Echtheitsprüfung benutzen, zum Beispiel AES-GCM oder ChaCha20-Poly1305. Veränderte Nachrichten werden abgelehnt, bevor Padding überhaupt eine Rolle spielt.',
          'Bei CBC mit HMAC gilt: erst verschlüsseln, dann den MAC über IV und Geheimtext bilden („Encrypt-then-MAC“). Beim Empfang zuerst den MAC prüfen, und zwar in immer gleicher Zeit.',
          'Nach außen nur eine einzige Fehlermeldung für alle Fälle. Das allein genügt aber nicht, weil auch die Antwortzeit verraten kann, wo es gescheitert ist.',
        ),
      ],
    };
  },
};

export default aufgabe;
