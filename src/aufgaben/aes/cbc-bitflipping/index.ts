import { Aes } from '../../../crypto/aes';
import { auffuellen, bloecke, cbcEntschluesseln, cbcVerschluesseln, paddingEntfernen, verbinden } from '../../../crypto/betriebsarten';
import { bytesZuHex, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { neueFlag } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Block, Stufe } from '../../typen';
import { blockweise, hexByte, sichtbar } from '../hilfen';

interface Werte {
  stufe: Stufe;
  flag: string;
  aes: Aes;
  /** Bei "leicht" der IV des Tickets, bei "schwer" der feste IV des Servers. */
  iv: Uint8Array;
  nr: number;
  name: string;
}

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  return {
    stufe,
    flag: neueFlag(zufall),
    aes: new Aes(zufall.bytes(16)),
    iv: zufall.bytes(16),
    nr: zufall.ganzzahl(1000, 9999),
    name: zufall.wahl(['Besucher', 'Lieferant', 'Praktikum', 'Handwerk', 'Reporter']),
  };
}

const inhalt = (w: Werte, name: string) =>
  ({
    leicht: `rolle=gast;nr=${w.nr};name=${name}`,
    mittel: `name=${name};rolle=gast;nr=${w.nr}`,
    schwer: `rolle=gast;nr=${w.nr};name=${name};gueltig=heute`,
  })[w.stufe];

/** Ticket mit IV davor. Bei "schwer" behält der Server den IV für sich. */
function ausstellen(w: Werte, name: string, iv: Uint8Array): Uint8Array {
  const geheim = cbcVerschluesseln(w.aes, iv, auffuellen(textZuBytes(inhalt(w, name))));
  return w.stufe === 'schwer' ? geheim : verbinden(iv, geheim);
}

function oeffnen(w: Werte, ticket: Uint8Array): Uint8Array | null {
  const [iv, geheim] = w.stufe === 'schwer' ? [w.iv, ticket] : [ticket.slice(0, 16), ticket.slice(16)];
  if (geheim.length === 0 || ticket.length % 16 !== 0) return null;
  return paddingEntfernen(cbcEntschluesseln(w.aes, iv, geheim));
}

/** Steht ein Feld mehrfach darin, gilt das letzte. */
function rolle(klar: Uint8Array): string | undefined {
  const felder = String.fromCharCode(...klar).split(';');
  return felder.filter((f) => f.startsWith('rolle=')).at(-1)?.slice('rolle='.length);
}

/** Der gefälschte Teil: welche Eingabe, wo er steht und wodurch er ersetzt wird. */
const PLAN: Record<Stufe, { eingabe: string; stelle: number; alt: string; neu: string }> = {
  leicht: { eingabe: '', stelle: 6, alt: 'gast', neu: 'chef' },
  mittel: { eingabe: 'A'.repeat(11), stelle: 23, alt: 'gast', neu: 'chef' },
  schwer: { eingabe: `${'A'.repeat(24)}xrollexchefx`, stelle: 48, alt: 'xrollexchefx', neu: ';rolle=chef;' },
};

const quelltext = (w: Werte) => {
  const bauen = {
    leicht: `"rolle=gast;nr=" + nr + ";name=" + name`,
    mittel: `"name=" + name + ";rolle=gast;nr=" + nr`,
    schwer: `"rolle=gast;nr=" + nr + ";name=" + name + ";gueltig=heute"`,
  }[w.stufe];
  const fest = w.stufe === 'schwer';
  return `import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.IvParameterSpec;

public class Pforte {
    private final SecretKey schluessel; // geheim
    private final int nr = ${w.nr};
${fest ? '    private final byte[] iv; // geheim, bleibt im Server\n' : ''}
    Pforte(SecretKey schluessel${fest ? ', byte[] iv' : ''}) {
        this.schluessel = schluessel;${fest ? '\n        this.iv = iv;' : ''}
    }

    // Erlaubt sind nur Buchstaben, Ziffern und Leerzeichen, 8 bis 64 Stück.
    // Der Text wird mit AES/CBC/PKCS5Padding verschlüsselt.
    String inhalt(String name) {
        if (!name.matches("[A-Za-z0-9 ]{8,64}")) throw new IllegalArgumentException();
        return ${bauen};
    }

    // ${fest ? 'Ein Ticket besteht nur aus dem Geheimtext.' : 'Ein Ticket besteht aus 16 Bytes IV und dem Geheimtext.'}
    String rolle(byte[] ticket) throws Exception {
        ${fest ? 'byte[] geheim = ticket;' : 'byte[] iv = Arrays.copyOfRange(ticket, 0, 16);\n        byte[] geheim = Arrays.copyOfRange(ticket, 16, ticket.length);'}
        Cipher aes = Cipher.getInstance("AES/CBC/PKCS5Padding");
        aes.init(Cipher.DECRYPT_MODE, schluessel, new IvParameterSpec(iv));
        String klar = new String(aes.doFinal(geheim), StandardCharsets.ISO_8859_1);
        String rolle = "";
        for (String feld : klar.split(";")) {
            if (feld.startsWith("rolle=")) rolle = feld.substring(6);
        }
        return rolle; // Bei "chef" gibt es die Flag.
    }
}`.replace(fest ? 'import java.util.Arrays;\n' : '\0', '');
};

const CODE: Record<Stufe, string> = {
  leicht: `
const bytes = material['ticket.txt'].match(/../g).map((h) => parseInt(h, 16));

// Das Ticket beginnt mit dem IV. "gast" steht im ersten Klartextblock an
// Stelle 6 bis 9, also zählen die Bytes 6 bis 9 des IV.
const [alt, neu] = ['gast', 'chef'];
for (let i = 0; i < 4; i++) bytes[6 + i] ^= alt.charCodeAt(i) ^ neu.charCodeAt(i);

const ticket = bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
const antwort = await orakel.vorzeigen(ticket);
console.log(antwort);
return antwort.match(/KW\\{\\w+\\}/)[0];
`,
  mittel: `
// Mit 11 Zeichen füllt "name=..." genau den ersten Block. Der zweite lautet
// dann ";rolle=gast;nr=1", und "gast" steht darin an Stelle 7 bis 10.
const geheim = await orakel.ausstellen('A'.repeat(11));
const bytes = geheim.match(/../g).map((h) => parseInt(h, 16));

// Reihenfolge im Ticket: IV (0 bis 15), Block 1 (16 bis 31), Block 2 ...
// Wir ändern Block 1. Er wird unlesbar, enthält aber nur den Namen.
const [alt, neu] = ['gast', 'chef'];
for (let i = 0; i < 4; i++) bytes[16 + 7 + i] ^= alt.charCodeAt(i) ^ neu.charCodeAt(i);

const antwort = await orakel.vorzeigen(bytes.map((b) => b.toString(16).padStart(2, '0')).join(''));
console.log(antwort);
return antwort.match(/KW\\{\\w+\\}/)[0];
`,
  schwer: `
// "rolle=gast;nr=1234;name=" hat 24 Zeichen. 8 weitere füllen Block 2 auf,
// 16 sind der Block, den wir opfern. Danach beginnt Block 4 mit unserem Text.
const [alt, neu] = ['xrollexchefx', ';rolle=chef;'];
const geheim = await orakel.ausstellen('A'.repeat(8 + 16) + alt);
const bytes = geheim.match(/../g).map((h) => parseInt(h, 16));

// Block 3 sind die Bytes 32 bis 47. Sein Geheimtext geht in Block 4 ein.
for (let i = 0; i < alt.length; i++) bytes[32 + i] ^= alt.charCodeAt(i) ^ neu.charCodeAt(i);

const antwort = await orakel.vorzeigen(bytes.map((b) => b.toString(16).padStart(2, '0')).join(''));
console.log(antwort);
return antwort.match(/KW\\{\\w+\\}/)[0];
`,
};

const aufgabe: Aufgabe<Werte> = {
  id: 'cbc-bitflipping',
  version: 1,
  titel: 'Der Passierschein',
  kurz: 'AES-CBC: Verschlüsselte Daten gezielt verändern, ohne den Schlüssel.',
  kategorie: 'aes',
  reihenfolge: 3,
  vorwissen: ['Aufbau von CBC', 'XOR hebt sich selbst auf'],
  punkte: { leicht: 130, mittel: 190, schwer: 260 },
  symbol: 'M4 12h40v8a4 4 0 0 0 0 8v8H4v-8a4 4 0 0 0 0-8zM12 18h13v3H12zM12 25h13v3H12zM32 16h3v4h-3zM32 22h3v4h-3zM32 28h3v4h-3z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => [
    text('An der Pforte der Werkstatt gibt es verschlüsselte Passierscheine. Darin steht, welche Rolle jemand hat. „Fälschen geht nicht“, sagt der Pförtner, „den Schlüssel haben nur wir.“ Ins Lager darf nur, wer die Rolle `chef` hat.'),
    text(
      {
        leicht: 'Du hast einen gewöhnlichen Gastschein bekommen.',
        mittel: 'Du kannst dir beliebig viele Gastscheine auf einen Namen deiner Wahl ausstellen lassen.',
        schwer: 'Du kannst dir beliebig viele Gastscheine ausstellen lassen. Seit dem letzten Vorfall steht die Rolle ganz am Anfang, und den IV gibt die Pforte nicht mehr heraus.',
      }[w.stufe],
    ),
  ],

  ziel: () => [text('Zeige der Pforte einen Schein vor, auf dem die Rolle `chef` steht. Dann nennt sie dir die Flag.')],

  material: (w) => [
    ...(w.stufe === 'leicht'
      ? [{ datei: 'ticket.txt', beschreibung: 'Dein Gastschein in Hex: 16 Bytes IV, dann der Geheimtext', inhalt: bytesZuHex(ausstellen(w, w.name, w.iv)) }]
      : []),
    { datei: 'Pforte.java', beschreibung: 'Quelltext der Pforte, ohne die Geheimnisse', inhalt: quelltext(w) },
  ],

  orakel: (stufe) => [
    ...(stufe === 'leicht'
      ? []
      : [
          {
            name: 'ausstellen',
            beschreibung: 'Stellt einen Gastschein auf deinen Namen aus. Die Antwort ist das Ticket in Hex.',
            eingabe: 'Name, 8 bis 64 Buchstaben, Ziffern oder Leerzeichen',
            beispiel: 'Ada Lovelace',
            antworte: (w: Werte, eingabe: string, zufall: Zufall) => {
              if (!/^[A-Za-z0-9 ]{8,64}$/.test(eingabe)) {
                throw new Error('Der Name braucht 8 bis 64 Zeichen, nur Buchstaben, Ziffern und Leerzeichen.');
              }
              return bytesZuHex(ausstellen(w, eingabe, stufe === 'schwer' ? w.iv : zufall.bytes(16)));
            },
          },
        ]),
    {
      name: 'vorzeigen',
      beschreibung: 'Prüft einen Passierschein und sagt, was du damit darfst.',
      eingabe: 'Ticket in Hex',
      beispiel: '00'.repeat(32),
      antworte: (w, eingabe) => {
        const klar = oeffnen(w, hexZuBytes(eingabe));
        const r = klar && rolle(klar);
        if (r === 'chef') return `Willkommen, Chef. Die Flag lautet ${w.flag}`;
        return r === 'gast' ? 'Guten Tag. Gäste dürfen nicht ins Lager.' : 'Dieser Schein ist ungültig.';
      },
    },
  ],

  hinweise: (w) => {
    const { eingabe, stelle, alt, neu } = PLAN[w.stufe];
    const klar = textZuBytes(inhalt(w, eingabe || w.name));
    const klarBloecke = formel(bloecke(auffuellen(klar)).map((b, i) => `Block ${i + 1}: ${sichtbar(b)}`).join('\n'));
    const ivByte = w.iv[stelle % 16]; // nur bei "leicht" gebraucht
    const maske = textZuBytes(alt).map((b, i) => b ^ neu.charCodeAt(i));
    const ansatz: Block[] = [
      text('Beim Entschlüsseln verknüpft CBC jeden Block am Ende mit dem **vorigen** Geheimtextblock, beim ersten Block mit dem IV:'),
      formel('p_i = D_k(c_i) XOR c_(i−1)'),
      text('Kippst du ein Bit in c_(i−1), kippt genau dasselbe Bit in p_i. Dafür wird p_(i−1) zu Buchstabensalat. Beim IV gibt es keinen Block davor, dort geht nichts kaputt.'),
    ];
    const ende = [
      text(`Der Unterschied zwischen \`${alt}\` und \`${neu}\` ist \`${bytesZuHex(maske)}\`. Diese Bytes werden per XOR in ${w.stufe === 'leicht' ? 'den IV' : 'den Geheimtextblock davor'} geschrieben:`),
      js(CODE[w.stufe]),
      text(`Die Pforte antwortet mit der Flag \`${w.flag}\`.`),
    ];
    return {
      leicht: [
        [text('CBC schützt davor, dass jemand mitliest. Schützt es auch davor, dass jemand etwas verändert? Und wer sagt eigentlich, dass der IV unverändert ankommen muss?')],
        ansatz,
        [text('So ist der Schein aufgeteilt:'), klarBloecke, text(`Das \`g\` von \`gast\` steht an Stelle ${stelle} im ersten Block (ab 0 gezählt). Byte ${stelle} des IV ist \`${hexByte(ivByte)}\`. Aus \`g\` wird \`c\`, wenn du es mit \`67\` XOR \`63\` = \`04\` verknüpfst, also \`${hexByte(ivByte ^ 4)}\`.`)],
        ende,
      ],
      mittel: [
        [text('Zum Fälschen musst du einen Block opfern, denn er wird dabei unlesbar. Welcher Teil des Scheins ist egal? Und worüber darfst du selbst bestimmen?')],
        [...ansatz, text('Wähle den Namen so lang, dass `rolle=gast` komplett in einem Block steht und der Block davor nur zum Namen gehört.')],
        [text('Mit einem Namen aus 11 Zeichen sieht der Schein so aus:'), klarBloecke, text('Ändere den Geheimtext von Block 1. Im Ticket steht davor noch der IV, Block 1 sind also die Bytes 16 bis 31.')],
        ende,
      ],
      schwer: [
        [text('Den ersten Block kannst du nicht mehr verändern, denn davor steht nur der geheime IV. Lies im Quelltext nach: Was passiert, wenn auf einem Schein zwei Rollen stehen?')],
        [...ansatz, text('Es gilt die **letzte** Rolle. Die Zeichen `;` und `=` darfst du nicht eingeben, aber du kannst sie durch Kippen erzeugen. Schreibe Platzhalter in den Namen und opfere den Block davor.')],
        [text(`Mit dem Namen \`${eingabe}\` sieht der Schein so aus:`), klarBloecke, text('Block 3 wird geopfert, in Block 4 sollen aus den drei `x` ein `;`, ein `=` und ein `;` werden.')],
        ende,
      ],
    }[w.stufe] as [Block[], Block[], Block[], Block[]];
  },

  erklaerung: (w) => {
    const { eingabe, stelle, alt, neu } = PLAN[w.stufe];
    const versatz = w.stufe === 'schwer' ? 0 : 16;
    const ticket = ausstellen(w, eingabe || w.name, w.iv);
    const gefaelscht = ticket.map((b, i) => {
      const j = i - (stelle + versatz - 16);
      return j >= 0 && j < alt.length ? b ^ alt.charCodeAt(j) ^ neu.charCodeAt(j) : b;
    });
    const [vorher, nachher] = [ticket, gefaelscht].map((t) => bloecke(oeffnenRoh(w, t)));
    return {
      schwachstelle: [
        text('Die Pforte verschlüsselt den Schein, prüft aber nicht, ob er verändert wurde. Verschlüsselung sorgt für **Vertraulichkeit**, nicht für **Echtheit**. Bei CBC lässt sich der Klartext sogar gezielt ändern, ohne den Schlüssel zu kennen.'),
        ...(w.stufe === 'schwer' ? [text('Der geheime IV schützt nur den ersten Block. Dass bei doppelten Feldern das letzte gewinnt, macht den Angriff an anderer Stelle möglich. Und der Filter prüft nur die Eingabe, nicht den entschlüsselten Text.')] : []),
      ],
      mathematik: [
        text('D ist die Entschlüsselung eines Blocks mit AES. Der vorige Geheimtextblock kommt erst danach per XOR dazu:'),
        formel('p_i = D_k(c_i) XOR c_(i−1)\n\nMit c_(i−1) XOR m statt c_(i−1):\n\nD_k(c_i) XOR c_(i−1) XOR m = p_i XOR m'),
        text('Kennt man den alten Text, wählt man m = alt XOR neu und bekommt den Wunschtext:'),
        tabelle(
          ['alt', 'neu', 'm', 'Geheimtext-Byte', 'wird zu'],
          Array.from(alt, (a, j) => {
            const i = stelle + versatz - 16 + j;
            return [`${a} (${hexByte(a.charCodeAt(0))})`, `${neu[j]} (${hexByte(neu.charCodeAt(j))})`, hexByte(a.charCodeAt(0) ^ neu.charCodeAt(j)), hexByte(ticket[i]), hexByte(gefaelscht[i])];
          }).filter((z) => z[2] !== '00'),
        ),
      ],
      angriff: [
        ...(eingabe ? [text(`Name beim Ausstellen: \`${eingabe}\`. Er schiebt die wichtigen Zeichen an die passende Stelle.`)] : []),
        text('Der Klartext, Block für Block. Punkte stehen für unlesbare Bytes:'),
        tabelle(
          ['Block', 'vorher', 'nach dem Kippen'],
          vorher.map((b, i) => [String(i + 1), sichtbar(b), sichtbar(nachher[i])]),
        ),
        text(
          w.stufe === 'leicht'
            ? 'Weil der IV kein Block mit Text ist, geht nichts kaputt.'
            : `Block ${stelle / 16 >= 3 ? 3 : 1} ist geopfert. Dort stand nur der Name, und den prüft niemand.`,
        ),
        text('Der gefälschte Schein:'),
        formel(blockweise(gefaelscht, '\n')),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'Verschlüsselung mit Echtheitsprüfung benutzen („AEAD“), zum Beispiel AES-GCM. Ein einziges gekipptes Bit führt dann zur Ablehnung, bevor jemand den Klartext ansieht.',
          'Wer bei CBC bleiben muss, bildet über IV und Geheimtext einen HMAC mit eigenem Schlüssel und prüft ihn vor dem Entschlüsseln („Encrypt-then-MAC“).',
          'Oft braucht man gar keine Verschlüsselung: Rollen gehören in die Datenbank des Servers. Der Nutzer bekommt nur eine zufällige Sitzungs-ID.',
        ),
      ],
    };
  },
};

/** Klartext mit Padding, auch wenn der Schein beschädigt ist. */
function oeffnenRoh(w: Werte, ticket: Uint8Array): Uint8Array {
  return w.stufe === 'schwer'
    ? cbcEntschluesseln(w.aes, w.iv, ticket)
    : cbcEntschluesseln(w.aes, ticket.slice(0, 16), ticket.slice(16));
}

export default aufgabe;
