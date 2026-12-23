import { bytesZuHex, bytesZuText, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { fingerabdruck, kanal } from '../../../crypto/dh';
import { potenzModulo } from '../../../crypto/modular';
import { grosseZahl } from '../../../zufall/primzahl';
import { neueFlag, wortpaar } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Block, OrakelBefehl, Stufe } from '../../typen';
import { alsDatei, codeAus, JS, kurz } from '../../zahlen';
import { JS_KANAL, JS_SHA, KANAL_JAVA } from '../hilfen';

interface Werte {
  stufe: Stufe;
  flag: string;
  a: bigint;
  b: bigint;
  A: bigint;
  B: bigint;
  losung: string;
}

// Groß genug, dass der diskrete Logarithmus hier nicht der Weg ist.
const P = 2n ** 255n - 19n;
const G = 2n;
const FRAGE = 'Bob, wie lautet das Losungswort?';

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const [a, b] = [grosseZahl(zufall, 250) + 2n, grosseZahl(zufall, 250) + 2n];
  return {
    stufe, a, b,
    flag: neueFlag(zufall),
    A: potenzModulo(G, a, P), B: potenzModulo(G, b, P),
    losung: `${wortpaar(zufall).join(' ').toLowerCase()} ${zufall.ganzzahl(100, 999)}`,
  };
}

const schluss = (w: Werte) => `Danke, Bob. Die Kennung ist ${w.flag}`;

/** Prüft eine empfangene öffentliche Zahl, bei "schwer" auch den Fingerabdruck. */
function annehmen(w: Werte, eingabe: string, original: bigint, wer: string): bigint {
  if (!/^\d{1,90}$/.test(eingabe)) throw new Error('Erwartet wird eine öffentliche Zahl, dezimal geschrieben.');
  const zahl = BigInt(eingabe);
  if (zahl < 2n || zahl > P - 2n) throw new Error('Die öffentliche Zahl muss zwischen 2 und p − 2 liegen.');
  if (w.stufe === 'schwer' && fingerabdruck(zahl) !== fingerabdruck(original)) {
    throw new Error(`${wer} legt auf: Der Fingerabdruck ist ${fingerabdruck(zahl)}, am Telefon wurde aber ${fingerabdruck(original)} vorgelesen.`);
  }
  return zahl;
}

const hexLesen = (hex: string) => {
  if (!hex) throw new Error('Es fehlt die verschlüsselte Nachricht in Hex.');
  return hexZuBytes(hex);
};

const ANNA: OrakelBefehl<Werte> = {
  name: 'anna',
  beschreibung: 'Schickt Anna eine öffentliche Zahl. Sie glaubt, sie käme von Bob, und antwortet mit ihrer Zahl A und Nachricht 1. Jeder Aufruf beginnt ein neues Gespräch.',
  eingabe: 'Öffentliche Zahl, dezimal',
  beispiel: '1024',
  antworte: (w, eingabe, _zufall, gedaechtnis) => {
    // Bei "schwer" passt das Beispiel nicht zum Fingerabdruck. Das ist eine normale Antwort.
    const zahl = ohneFehler(() => annehmen(w, eingabe.trim(), w.B, 'Anna'));
    if (typeof zahl === 'string') return zahl;
    const s = potenzModulo(zahl, w.a, P);
    gedaechtnis.set('anna', s);
    const nachricht = w.stufe === 'leicht' ? `Hallo Bob! Die Kennung ist ${w.flag}` : FRAGE;
    return `A = ${w.A}\ngeheim = ${bytesZuHex(kanal(s, 1, textZuBytes(nachricht)))}`;
  },
};

const BOB: OrakelBefehl<Werte> = {
  name: 'bob',
  beschreibung: 'Schickt Bob eine öffentliche Zahl, die er für Annas hält, und Nachricht 1 in Hex. Er antwortet mit seiner Zahl B und Nachricht 2.',
  eingabe: 'Öffentliche Zahl, Leerzeichen, Nachricht 1 in Hex',
  beispiel: '1024 00',
  antworte: (w, eingabe) => {
    const [zahlText, hex] = eingabe.trim().split(/\s+/);
    const zahl = ohneFehler(() => annehmen(w, zahlText, w.A, 'Bob'));
    if (typeof zahl === 'string') return zahl;
    const s = potenzModulo(zahl, w.b, P);
    if (bytesZuText(kanal(s, 1, hexLesen(hex))) !== FRAGE) return 'Bob versteht nur Rauschen und legt auf.';
    return `B = ${w.B}\ngeheim = ${bytesZuHex(kanal(s, 2, textZuBytes(`Es lautet: ${w.losung}`)))}`;
  },
};

const ANNA_WEITER: OrakelBefehl<Werte> = {
  name: 'annaweiter',
  beschreibung: 'Schickt Anna im laufenden Gespräch Nachricht 2. Stimmt das Losungswort, antwortet sie mit Nachricht 3.',
  eingabe: 'Nachricht 2 in Hex',
  beispiel: '00',
  antworte: (w, eingabe, _zufall, gedaechtnis) => {
    const s = gedaechtnis.get('anna') as bigint | undefined;
    if (s === undefined) return 'Anna wartet noch auf eine öffentliche Zahl. Beginne mit dem Befehl anna.';
    if (bytesZuText(kanal(s, 2, hexLesen(eingabe.trim()))) !== `Es lautet: ${w.losung}`) {
      return 'Anna: Das ist nicht das Losungswort.';
    }
    return `geheim = ${bytesZuHex(kanal(s, 3, textZuBytes(schluss(w))))}`;
  },
};

/** Ablehnungen durch Anna oder Bob sind Antworten, unlesbare Eingaben bleiben Fehler. */
function ohneFehler(f: () => bigint): bigint | string {
  try {
    return f();
  } catch (e) {
    if (e instanceof Error && e.message.includes('legt auf')) return e.message;
    throw e;
  }
}

const FINGER_JAVA = `
    // Diese drei Zeichen lesen sich Anna und Bob vorher am Telefon vor.
    static String fingerabdruck(BigInteger oeffentlich) throws Exception {
        MessageDigest sha = MessageDigest.getInstance("SHA-256");
        byte[] hash = sha.digest(oeffentlich.toString().getBytes(StandardCharsets.UTF_8));
        return String.format("%02x%02x", hash[0], hash[1]).substring(0, 3);
    }
}`;

const ablauf = (stufe: Stufe) =>
  stufe === 'leicht'
    ? `Ablauf eines Gesprächs

1. Bob schickt Anna seine öffentliche Zahl B = g^b mod p.
2. Anna berechnet s = B^a mod p und schickt A und Nachricht 1, verschlüsselt mit s.
   Darin steht schon die Kennung.

Du sitzt an der Leitung. Was Anna bekommt, bestimmst du.`
    : `Ablauf eines Gesprächs

1. Anna und Bob tauschen ihre öffentlichen Zahlen A und B aus.
   Beide berechnen daraus das Geheimnis s.
2. Nachricht 1, Anna an Bob: Sie fragt nach dem Losungswort.
3. Nachricht 2, Bob an Anna: Er nennt es.
4. Nachricht 3, Anna an Bob: Nur wenn das Losungswort stimmt, schickt sie die Kennung.
${stufe === 'schwer' ? '\nVorher haben sich beide am Telefon den Fingerabdruck ihrer Zahlen vorgelesen.\nWer eine Zahl mit anderem Fingerabdruck bekommt, legt sofort auf.\n' : ''}
Du sitzt an der Leitung. Beide sprechen nur mit dir und merken es nicht.
Das Losungswort kennst du nicht.`;

const VORBEREITUNG = `
const [p, g] = [zahl('p'), zahl('g')];
const feld = (antwort, name) => antwort.match(new RegExp('^' + name + ' = (\\\\w+)$', 'm'))[1];
`;

const WEITERREICHEN = `
// Seite von Anna: Sie rechnet mit unserer Zahl statt mit Bobs.
const start = await orakel.anna(String(potenz(g, mAnna, p)));
const sAnna = potenz(BigInt(feld(start, 'A')), mAnna, p);
const frage = kanal(sAnna, 1, zuBytes(feld(start, 'geheim')));
console.log('Anna:', alsText(frage));

// Seite von Bob: neu verschlüsseln und weiterreichen.
const sBob = potenz(zahl('B'), mBob, p);
const vonBob = await orakel.bob(potenz(g, mBob, p) + ' ' + zuHex(kanal(sBob, 1, frage)));
const antwort = kanal(sBob, 2, zuBytes(feld(vonBob, 'geheim')));
console.log('Bob:', alsText(antwort));

// Zurück zu Anna, wieder mit ihrem Schlüssel.
const ende = await orakel.annaweiter(zuHex(kanal(sAnna, 2, antwort)));
const klar = alsText(kanal(sAnna, 3, zuBytes(feld(ende, 'geheim'))));
console.log('Anna:', klar);
return klar.match(/KW\\{\\w+\\}/)[0];
`;

const CODE: Record<Stufe, string> = {
  leicht: codeAus(JS_SHA, JS_KANAL, JS.lesen, JS.potenz, VORBEREITUNG, `
// Eigener geheimer Exponent. Anna bekommt g^m statt Bobs Zahl.
const m = 123456789n;
const antwort = await orakel.anna(String(potenz(g, m, p)));

// Anna rechnet (g^m)^a, wir rechnen (g^a)^m. Das ist dieselbe Zahl.
const s = potenz(BigInt(feld(antwort, 'A')), m, p);
const klar = alsText(kanal(s, 1, zuBytes(feld(antwort, 'geheim'))));
console.log(klar);
return klar.match(/KW\\{\\w+\\}/)[0];
`),
  mittel: codeAus(JS_SHA, JS_KANAL, JS.lesen, JS.potenz, VORBEREITUNG, `
// Zwei eigene Exponenten, einer für jede Seite.
const [mAnna, mBob] = [123456789n, 987654321n];
`, WEITERREICHEN),
  schwer: codeAus(JS_SHA, JS_KANAL, JS.lesen, JS.potenz, VORBEREITUNG, `
// Eigene Zahl suchen, deren kurzer Fingerabdruck zum Original passt.
const finger = (z) => alsHex(sha256(ausText(String(z)))).slice(0, 3);
function suchen(original) {
  const ziel = finger(original);
  let m = 1000n;
  for (let M = potenz(g, m, p); finger(M) !== ziel; M = (M * g) % p) m++;
  return m;
}
const mAnna = suchen(zahl('B')); // Anna erwartet Bobs Fingerabdruck
const mBob = suchen(zahl('A')); // Bob erwartet Annas
console.log('gefunden bei', mAnna, 'und', mBob);
`, WEITERREICHEN),
};

const gemerkt = new WeakMap<Werte, [bigint, bigint]>();

/** Passende Exponenten für Anna und Bob. Hinweise und Erklärung teilen sich das Ergebnis. */
function passende(w: Werte): [bigint, bigint] {
  const paar = gemerkt.get(w) ?? [suchen(w.B), suchen(w.A)];
  gemerkt.set(w, paar);
  return paar;
}

function suchen(original: bigint): bigint {
  const ziel = fingerabdruck(original);
  let m = 1000n;
  for (let M = potenzModulo(G, m, P); fingerabdruck(M) !== ziel; M = (M * G) % P) m++;
  return m;
}

const aufgabe: Aufgabe<Werte> = {
  id: 'mitm',
  version: 1,
  titel: 'Das Fräulein vom Amt',
  kurz: 'Man-in-the-Middle: Diffie-Hellman ohne zu wissen, mit wem.',
  kategorie: 'protokolle',
  reihenfolge: 4,
  vorwissen: ['Ablauf von Diffie-Hellman', 'Die kurze Wendeltreppe', 'Potenzgesetze'],
  punkte: { leicht: 150, mittel: 240, schwer: 310 },
  symbol: 'M4 10h13v12H4zM31 10h13v12H31zM17 14h5v3h-5zM26 14h5v3h-5zM24 19a6 6 0 1 1 0 12a6 6 0 1 1 0-12zM12 43c0-7 5-10 12-10s12 3 12 10z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => [
    text('Früher verband das Fräulein vom Amt Telefongespräche von Hand. Heute sitzt du an der Schalttafel: Jede Nachricht zwischen Anna und Bob geht durch deine Hände, und du darfst sie verändern. Die beiden vereinbaren ihren Schlüssel mit Diffie-Hellman und einer sehr großen, guten Primzahl.'),
    text(
      {
        leicht: 'Anna ist vertrauensselig. Sobald sie eine Zahl bekommt, schickt sie die Kennung verschlüsselt los.',
        mittel: 'Anna ist vorsichtiger geworden. Sie schickt die Kennung erst, wenn ihr Gegenüber das Losungswort nennt. Das kennt nur Bob.',
        schwer: 'Anna und Bob haben von solchen Angriffen gehört. Sie lesen sich vorher am Telefon einen Fingerabdruck ihrer öffentlichen Zahlen vor. Damit es schnell geht, sind es nur drei Zeichen.',
      }[w.stufe],
    ),
  ],

  ziel: (w) => [
    text(w.stufe === 'leicht' ? 'Bringe Anna dazu, die Kennung so zu verschlüsseln, dass du sie lesen kannst. Das ist die Flag.' : 'Setze dich zwischen Anna und Bob, sodass beide glauben, miteinander zu sprechen. Annas letzte Nachricht enthält die Flag.'),
    text('Verschlüsselt wird mit dem Verfahren aus `Kanal.java`. Öffentliche Zahlen schreibst du dezimal, Nachrichten in Hex.'),
  ],

  material: (w) => [
    {
      datei: 'gruppe.txt',
      beschreibung: w.stufe === 'leicht' ? 'Die öffentlichen Werte des Verfahrens' : 'Die öffentlichen Werte des Verfahrens und die echten Zahlen von Anna und Bob',
      inhalt: w.stufe === 'leicht' ? alsDatei({ p: P, g: G, B: w.B }) : alsDatei({ p: P, g: G, A: w.A, B: w.B }),
    },
    { datei: 'ablauf.txt', beschreibung: 'Wer wann was schickt', inhalt: ablauf(w.stufe) },
    {
      datei: 'Kanal.java',
      beschreibung: w.stufe === 'schwer' ? 'Verschlüsselung und Fingerabdruck' : 'So wird aus dem gemeinsamen Geheimnis s ein Schlüsselstrom',
      inhalt: w.stufe === 'schwer' ? KANAL_JAVA.replace(/\n\}$/, `\n${FINGER_JAVA}`) : KANAL_JAVA,
    },
  ],

  orakel: (stufe) => (stufe === 'leicht' ? [ANNA] : [ANNA, BOB, ANNA_WEITER]),

  hinweise: (w) => {
    const ende = [js(CODE[w.stufe]), text(`Annas letzte Nachricht: \`${w.stufe === 'leicht' ? `Hallo Bob! Die Kennung ist ${w.flag}` : schluss(w)}\``), text(`Die Flag ist \`${w.flag}\`.`)];
    if (w.stufe === 'leicht') {
      const m = 1000n;
      return [
        [text('Anna bekommt eine Zahl und hält sie für Bobs. Woran könnte sie merken, dass sie nicht von ihm stammt?')],
        [text('Denke dir einen eigenen geheimen Exponenten m aus und schicke Anna g^m mod p. Sie berechnet daraus s = (g^m)^a. Du kennst m und bekommst ihre Zahl A = g^a. Damit kommst du auf dasselbe s.')],
        [text(`Zum Beispiel mit m = ${m}. Schicke Anna diese Zahl:`), formel(String(potenzModulo(G, m, P))), text('Dann ist s = A^1000 mod p, und damit entschlüsselst du Nachricht 1.')],
        [text(`Mit m = ${m} ist das gemeinsame Geheimnis:`), formel(`s = ${potenzModulo(w.A, m, P)}`), ...ende],
      ];
    }
    const zwei: Block[] = [
      text('Führe zwei getrennte Gespräche: eines mit Anna, in dem du Bob spielst, und eines mit Bob, in dem du Anna spielst. In jedem hast du ein eigenes gemeinsames Geheimnis. Jede Nachricht entschlüsselst du mit dem einen und verschlüsselst sie mit dem anderen neu.'),
    ];
    if (w.stufe === 'mittel') {
      return [
        [text('Das Losungswort musst du gar nicht erraten. Wer kennt es, und wer würde es dir verraten, wenn er dich für Anna hält?')],
        zwei,
        [
          text('Die Reihenfolge der Anfragen:'),
          liste('`anna` mit deiner Zahl: Du bekommst A und Nachricht 1.', '`bob` mit deiner Zahl und Nachricht 1, neu verschlüsselt für Bob: Du bekommst Nachricht 2.', '`annaweiter` mit Nachricht 2, neu verschlüsselt für Anna: Du bekommst Nachricht 3.'),
          text(`Nachricht 1 lautet übrigens \`${FRAGE}\`. Achte auf die Nummer der Nachricht beim Schlüsselstrom.`),
        ],
        [text(`Bobs Antwort ist \`Es lautet: ${w.losung}\`. Der ganze Angriff:`), ...ende],
      ];
    }
    const [mAnna, mBob] = passende(w);
    return [
      [text('Ein Fingerabdruck aus drei Hex-Zeichen: Wie viele verschiedene gibt es davon? Und wie viele eigene Zahlen kannst du dir in einer Sekunde ausdenken?')],
      [...zwei, text('Vorher brauchst du zwei eigene Zahlen mit passendem Fingerabdruck: eine, die für Anna wie Bobs B aussieht, und eine, die für Bob wie Annas A aussieht. Probiere dafür m = 1000, 1001, 1002 und so weiter, bis der Fingerabdruck von g^m stimmt.')],
      [text(`Bei nur 16³ = 4096 Möglichkeiten dauert das nicht lange. Anna erwartet \`${fingerabdruck(w.B)}\`. Das erste passende m ab 1000 ist **${mAnna}**. Bob erwartet \`${fingerabdruck(w.A)}\`.`)],
      [text(`Für Bob passt m = ${mBob}. Bobs Antwort ist \`Es lautet: ${w.losung}\`. Der ganze Angriff:`), ...ende],
    ];
  },

  erklaerung: (w) => {
    const schwer = w.stufe === 'schwer';
    const [mAnna, mBob] = schwer ? passende(w) : [1000n, 2000n];
    const [MA, MB] = [mAnna, mBob].map((m) => potenzModulo(G, m, P));
    const [sAnna, sBob] = [potenzModulo(w.A, mAnna, P), potenzModulo(w.B, mBob, P)];
    return {
      schwachstelle: [
        text('Diffie-Hellman schützt gegen Zuhörer. Es sagt aber nichts darüber, **mit wem** man einen Schlüssel vereinbart. Wer die Leitung kontrolliert, tauscht die öffentlichen Zahlen aus und vereinbart mit jeder Seite einen eigenen Schlüssel.'),
        ...{
          leicht: [],
          mittel: [text('Auch das Losungswort hilft nicht. Es wird durch denselben unsicheren Kanal geschickt, und der Angreifer reicht es einfach weiter.')],
          schwer: [text('Einen Fingerabdruck zu vergleichen ist die richtige Idee. Drei Hex-Zeichen haben aber nur 4096 verschiedene Werte. Der Angreifer erzeugt so lange eigene Zahlen, bis eine passt.')],
        }[w.stufe],
      ],
      mathematik: [
        text('Der Angreifer wählt einen eigenen Exponenten m und schickt g^m statt der echten Zahl. Das Potenzgesetz macht den Rest:'),
        formel('Anna rechnet:      (g^m)^a = g^(a·m)\nAngreifer rechnet: (g^a)^m = g^(a·m)   dieselbe Zahl'),
        text('Einen diskreten Logarithmus muss er dafür nicht lösen. Die Größe von p spielt keine Rolle.'),
        ...(schwer ? [text('Beim Fingerabdruck ist jeder Versuch mit Wahrscheinlichkeit 1 zu 4096 ein Treffer. Im Mittel braucht man also 4096 Versuche. Bei 64 Hex-Zeichen wären es 2^256.')] : []),
      ],
      angriff: [
        ...(schwer
          ? [
              text('**Passende Zahlen suchen:** Die Fingerabdrücke stimmen überein, die Zahlen nicht:'),
              tabelle(['Für', 'erwartet', 'm', 'Versuche', 'Fingerabdruck von g^m'], [
                ['Anna', fingerabdruck(w.B), String(mAnna), String(mAnna - 999n), fingerabdruck(MA)],
                ['Bob', fingerabdruck(w.A), String(mBob), String(mBob - 999n), fingerabdruck(MB)],
              ]),
            ]
          : []),
        ...(w.stufe === 'leicht'
          ? [
              text(`**Zahl austauschen:** Anna bekommt g^${mAnna} statt Bobs Zahl. Beide Seiten rechnen dasselbe aus:`),
              formel(`Anna:      (g^${mAnna})^a mod p = ${kurz(potenzModulo(MA, w.a, P))}\nAngreifer: A^${mAnna} mod p     = ${kurz(sAnna)}`),
              text(`**Mitlesen:** Nachricht 1 lautet \`Hallo Bob! Die Kennung ist ${w.flag}\`.`),
            ]
          : [
              text('**Zwei Gespräche:** Mit jeder Seite entsteht ein eigenes Geheimnis:'),
              tabelle(['Gespräch mit', 'geschickte Zahl', 'gemeinsames Geheimnis'], [
                ['Anna', kurz(MA), kurz(sAnna)],
                ['Bob', kurz(MB), kurz(sBob)],
              ]),
              text('**Weiterreichen:** Jede Nachricht wird entschlüsselt, gelesen und neu verschlüsselt:'),
              tabelle(['Nr.', 'von', 'an', 'Inhalt'], [
                ['1', 'Anna', 'Bob', FRAGE],
                ['2', 'Bob', 'Anna', `Es lautet: ${w.losung}`],
                ['3', 'Anna', 'Bob', schluss(w)],
              ]),
              text('Für Anna und Bob sieht alles völlig normal aus.'),
            ]),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'Die öffentlichen Zahlen müssen echt sein. Bei TLS unterschreibt der Server sie digital, und ein Zertifikat bestätigt, wem der Schlüssel gehört.',
          'Messenger wie Signal lassen dich eine lange Sicherheitsnummer vergleichen, am besten über einen anderen Weg als das Gespräch selbst. Sie hat 60 Ziffern und nicht drei Zeichen.',
          'Ein Losungswort im selben Kanal beweist nichts. Wer sich mit einem Passwort ausweisen will, braucht ein Verfahren, das es fest mit dem Schlüsselaustausch verbindet, zum Beispiel ein PAKE.',
        ),
      ],
    };
  },
};

export default aufgabe;
