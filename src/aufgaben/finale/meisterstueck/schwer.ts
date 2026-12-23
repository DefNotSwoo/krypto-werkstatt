import { Aes } from '../../../crypto/aes';
import { auffuellen, bloecke, cbcEntschluesseln, cbcVerschluesseln, paddingEntfernen, verbinden } from '../../../crypto/betriebsarten';
import { bytesZuHex, bytesZuText, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { kanal, kleineTeiler } from '../../../crypto/dh';
import { ggT, potenzModulo } from '../../../crypto/modular';
import { passtZu, rsaSchluessel, rsaVerschluesseln, textZuZahl } from '../../../crypto/rsa';
import { sha256 } from '../../../crypto/sha256';
import { bitAbstand } from '../../../crypto/wiederholterXor';
import { xor } from '../../../crypto/xor';
import { glattePrimzahl, grosseZahl, primzahl } from '../../../zufall/primzahl';
import { neueFlag, ohneUmlaute, saetze, wortpaar } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { WOERTER } from '../../klassisch/wortliste';
import { formel, tabelle, text } from '../../typen';
import { alsDatei, bitLaenge, codeAus, JS, kurz } from '../../zahlen';
import { JS_SHA } from '../../protokolle/hilfen';
import { befehl, JS_GRUND, JS_ZAHL_TEXT } from './kette';
import type { Kette } from './kette';

const E = 65537n;
const LISTE = WOERTER.map((w) => w.toLowerCase());
const hex = (b: number) => b.toString(16).padStart(2, '0');
const komma = (x: number) => x.toFixed(2).replace('.', ',');

export const BEFEHLE = [
  befehl('pforte', 'Die Pforte fragt nach dem Losungswort und gibt dir dann etwas mit.', 'Losungswort in Großbuchstaben', 'HAMMER_FUNKE'),
  befehl('waechter', 'Der Wächter nimmt verschlüsselte Nachrichten an und sagt etwas dazu.', 'Nachricht in Hex: 16 Bytes IV, dann mindestens ein Block', '00'.repeat(32)),
  befehl('archiv', 'Das Archiv verlangt ein Passwort.', 'Passwort in Kleinbuchstaben', 'hammer27'),
  befehl('tresor', 'Der Tresor verlangt das Tresorwort.', 'Tresorwort in Großbuchstaben', 'HAMMER_FUNKE'),
];

export function schwer(zufall: Zufall): Kette {
  const flag = neueFlag(zufall);

  // Station 1: wiederholter XOR-Schlüssel
  const losung = wortpaar(zufall).join('_');
  const band = zufall.bytes(zufall.ganzzahl(9, 15));
  const zettel = ohneUmlaute(`${saetze(zufall, 8)} Das Losungswort lautet ${losung}. ${saetze(zufall, 7)}`);
  const zettelGeheim = xor(textZuBytes(zettel), band);

  // Station 2: Padding-Orakel
  const aes = new Aes(zufall.bytes(16));
  const iv = zufall.bytes(16);
  const nr = zufall.mische(Array.from({ length: 90 }, (_, i) => i + 10));
  const [falschesPadding, falscherInhalt] = [`Störung ${nr[0]}`, `Störung ${nr[1]}`];
  const passwort = `${zufall.wahl(LISTE)}${zufall.ganzzahl(10, 99)}`;
  const salt = bytesZuHex(zufall.bytes(4));
  const hash = bytesZuHex(sha256(textZuBytes(salt + passwort)).slice(0, 16));
  const notiz = `Archiv: ${salt}:${hash}`;
  const post = verbinden(iv, cbcVerschluesseln(aes, iv, auffuellen(textZuBytes(notiz))));

  // Station 4: Diffie-Hellman mit glattem p - 1
  const p = glattePrimzahl(zufall, 200);
  const { teiler } = kleineTeiler(p - 1n, 10_000n);
  let g = 2n;
  while (teiler.some((t) => potenzModulo(g, (p - 1n) / t, p) === 1n)) g++;
  const [a, b] = [grosseZahl(zufall, 190) + 2n, grosseZahl(zufall, 190) + 2n];
  const [A, B] = [potenzModulo(g, a, p), potenzModulo(g, b, p)];
  const s = potenzModulo(B, a, p);
  const tresorwort = wortpaar(zufall).join('_');
  const brief = `Lieber Bob, das Tresorwort lautet ${tresorwort}. Bitte vernichten!`;
  const briefGeheim = kanal(s, 1, textZuBytes(brief));

  // Station 5: zwei RSA-Schlüssel mit gemeinsamer Primzahl
  const neue = () => primzahl(zufall, 256, passtZu(E));
  const gemeinsam = neue();
  const [q1, q2] = [neue(), neue()];
  const schluessel = rsaSchluessel(gemeinsam, q1, E);
  const n2 = gemeinsam * q2;
  const klar = `Das Meisterstueck: ${flag}`;
  const geheim = rsaVerschluesseln(textZuZahl(klar), schluessel);

  const postBloecke = bloecke(post);
  const [davor, letzter] = postBloecke.slice(-2);
  const z = aes.entschluesseln(letzter);
  const abstaende = Array.from({ length: 40 }, (_, i) => i + 1)
    .map((n) => ({ n, bits: bitAbstand(zettelGeheim, n) }))
    .sort((x, y) => x.bits - y.bits);

  const waechter = (eingabe: string): string => {
    const t = hexZuBytes(eingabe);
    if (t.length < 32 || t.length % 16 !== 0) throw new Error('Eine Nachricht besteht aus 16 Bytes IV und mindestens einem Block.');
    const inhalt = paddingEntfernen(cbcEntschluesseln(aes, t.slice(0, 16), t.slice(16)));
    if (inhalt === null) return falschesPadding;
    return bytesZuText(inhalt) === notiz ? 'Angenommen.' : falscherInhalt;
  };

  return {
    flag,
    material: [
      { datei: 'zettel.txt', beschreibung: 'Der Zettel vom Schwarzen Brett, in Hex', inhalt: (bytesZuHex(zettelGeheim).match(/.{1,64}/g) ?? []).join('\n') },
      {
        datei: 'hausordnung.txt',
        beschreibung: 'Aushang im Flur',
        inhalt: `Hausordnung, Abschnitt Passwörter

Ein Passwort besteht aus einem Wort der Wortliste und zwei Ziffern von 10 bis 99.
Notiert wird es nie im Klartext, sondern als salt:pruefwert.
Der Prüfwert ist die erste Hälfte (16 Bytes) von SHA-256(salt + passwort) in Hex.`,
      },
      { datei: 'wortliste.txt', beschreibung: 'Aushang im Flur', inhalt: LISTE.join('\n') },
    ],
    antworten: {
      pforte: (eingabe) =>
        eingabe.toUpperCase() !== losung
          ? 'Das ist nicht das Losungswort.'
          : `Willkommen. Diese Nachricht ist für den Wächter bestimmt, gib sie bitte ab.
Sie ist mit AES im CBC-Modus verschlüsselt: erst 16 Bytes IV, dann der Geheimtext mit PKCS#7-Padding.
Den Schlüssel hat nur der Wächter.
nachricht = ${bytesZuHex(post)}`,
      waechter,
      archiv: (eingabe) =>
        eingabe !== passwort
          ? 'Falsches Passwort.'
          : `Im Archiv liegt ein mitgeschnittener Briefwechsel zwischen Anna und Bob.
Sie haben ihren Schlüssel mit Diffie-Hellman vereinbart: A = g^a mod p, B = g^b mod p.
Die Primzahl p hat Bob selbst gebaut, aus vielen kleinen Primzahlen plus 1.
Verschlüsselt wird per XOR mit SHA-256("s:1:0"), SHA-256("s:1:1") und so weiter.
s ist das gemeinsame Geheimnis, dezimal geschrieben.
${alsDatei({ p, g, A, B })}
brief = ${bytesZuHex(briefGeheim)}`,
      tresor: (eingabe) =>
        eingabe.toUpperCase() !== tresorwort
          ? 'Der Tresor bleibt zu.'
          : `Der Tresor geht auf. Darin liegt die letzte Nachricht der Meisterin.
Sie ist mit RSA und dem Schlüssel n1 verschlüsselt, der Text als eine große Zahl gelesen.
Der Schlüssel n2 wurde gleich danach auf derselben Maschine erzeugt, kurz nach dem Einschalten.
${alsDatei({ n1: schluessel.n, n2, e: E, c: geheim })}`,
    },
    stationen: [
      {
        titel: 'Station 1: Der Zettel',
        denkanstoss: [text('Der Zettel sieht zufällig aus, ist es aber nicht ganz. Was passiert, wenn du ihn mit einer verschobenen Kopie seiner selbst vergleichst?')],
        ansatz: [text('Es ist XOR mit einem Schlüssel, der sich wiederholt. Bestimme zuerst seine Länge über den kleinsten Bit-Abstand zur verschobenen Kopie. Danach ist jede Spalte ein eigenes Ein-Byte-XOR, das du über die Häufigkeit deutscher Buchstaben löst.')],
        schritt: [text(`Der Schlüssel ist **${band.length}** Bytes lang und beginnt mit \`${hex(band[0])}\`.`)],
        ergebnis: [text(`Schlüssel \`${bytesZuHex(band)}\`, Losungswort \`${losung}\``)],
        schwachstelle: [text(`Ein Schlüssel aus ${band.length} Bytes wurde für ${zettel.length} Bytes Text immer wieder benutzt.`)],
        mathematik: [formel(`c_i XOR c_(i+${band.length}) = p_i XOR p_(i+${band.length})`), text('Im richtigen Abstand fällt der Schlüssel weg, und Text ist sich selbst ähnlicher als Zufall:'), tabelle(['Abstand', 'Verschiedene Bits je Byte'], abstaende.slice(0, 4).map(({ n, bits }) => [String(n), komma(bits)]))],
        angriff: [text(`Für jede der ${band.length} Spalten werden 256 Schlüssel-Bytes bewertet. Heraus kommt \`${bytesZuHex(band)}\` und damit das Losungswort \`${losung}\`.`)],
        absicherung: '**Zettel:** Eine Stromchiffre wie ChaCha20-Poly1305 statt eines kurzen, wiederholten Schlüssels.',
      },
      {
        titel: 'Station 2: Der Wächter',
        denkanstoss: [text('Den Schlüssel gibt der Wächter nicht heraus. Aber er antwortet nicht auf jede Nachricht gleich. Woran könnten die verschiedenen Störungen liegen?')],
        ansatz: [text('Eine der Meldungen bedeutet falsches Padding, es ist die mit Abstand häufigste. Schicke einen eigenen Block f vor dem Block, den du lesen willst, und ändere f von hinten nach vorn, bis das Padding stimmt. So erfährst du Byte für Byte, was AES aus dem Block macht (Padding-Orakel).')],
        schritt: [text(`**${falschesPadding}** steht für falsches Padding. Der letzte Block liefert mit f = 15-mal \`00\` und \`${hex(z[15] ^ 1)}\` ein gültiges Padding. In der echten Nachricht steht davor \`${hex(davor[15])}\`.`)],
        ergebnis: [formel(notiz)],
        schwachstelle: [text(`Der Wächter unterscheidet falsches Padding (\`${falschesPadding}\`) von falschem Inhalt (\`${falscherInhalt}\`). Dieses eine Bit je Anfrage reicht, um alles zu lesen.`)],
        mathematik: [formel('z = D(c)            immer gleich für denselben Block\np = z XOR f         f bestimmt der Angreifer\np endet auf 01  →  letztes Byte von z = f XOR 01')],
        angriff: [
          tabelle(['Stelle', 'f mit gültigem Padding', 'Ziel', 'z', 'Block davor', 'Klartext'], [15, 14, 13].map((i) => [String(i), hex(z[i] ^ (16 - i)), hex(16 - i), hex(z[i]), hex(davor[i]), hex(z[i] ^ davor[i])])),
          text(`Mit rund ${(postBloecke.length - 1) * 2048} Anfragen ist die ganze Nachricht lesbar: \`${notiz}\``),
        ],
        absicherung: '**Wächter:** AES-GCM benutzen. Veränderte Nachrichten werden dann abgelehnt, bevor jemand das Padding ansieht.',
      },
      {
        titel: 'Station 3: Das Archiv',
        denkanstoss: [text('Die Hausordnung verrät, wie Passwörter aufgebaut sind. Wie viele gibt es dann überhaupt?')],
        ansatz: [text(`Es sind ${LISTE.length} Wörter mal 90 Zahlen. Berechne für jedes SHA-256 aus Salt und Passwort und vergleiche die ersten 16 Bytes mit dem Prüfwert.`)],
        schritt: [text(`Das Salt ist \`${salt}\`. Das Passwort beginnt mit \`${passwort[0]}\` und hat ${passwort.length} Zeichen.`)],
        ergebnis: [text(`Passwort \`${passwort}\``)],
        schwachstelle: [text(`Das Passwort folgt einer bekannten Regel. Es gibt nur ${LISTE.length * 90} Möglichkeiten, und SHA-256 ist sehr schnell. Das Salt ändert daran für ein einzelnes Konto nichts.`)],
        mathematik: [formel(`${LISTE.length} Wörter · 90 Zahlen = ${LISTE.length * 90} Versuche`)],
        angriff: [formel(`SHA-256("${salt}${passwort}")\n= ${bytesZuHex(sha256(textZuBytes(salt + passwort)))}\nPrüfwert: ${hash}`), text(`Das Passwort ist \`${passwort}\`.`)],
        absicherung: '**Archiv:** Passwörter mit einer langsamen Funktion wie Argon2id speichern und lange, zufällige Passwörter verlangen.',
      },
      {
        titel: 'Station 4: Der Briefwechsel',
        denkanstoss: [text('p ist zu groß zum Durchprobieren. Aber du weißt, wie Bob p gebaut hat. Was heißt das für p − 1?')],
        ansatz: [text('p − 1 zerfällt in lauter kleine Primzahlen q. Bestimme Annas Exponenten a modulo jedem q einzeln und setze die Reste mit dem chinesischen Restsatz zusammen (Pohlig-Hellman). Dann ist s = B^a mod p.')],
        schritt: [text(`p − 1 hat ${teiler.length} Primteiler, der größte ist ${teiler.at(-1)}. Zur Kontrolle: a mod ${teiler[1]} = ${a % teiler[1]}.`)],
        ergebnis: [formel(`a = ${a}\ns = ${s}\n\n${brief}`)],
        schwachstelle: [text(`p hat ${bitLaenge(p)} Bit, aber p − 1 besteht nur aus Primzahlen bis ${teiler.at(-1)}. Der diskrete Logarithmus zerfällt damit in ${teiler.length} kleine Aufgaben.`)],
        mathematik: [formel('h = (p − 1) / q\nA^h = (g^h)^(a mod q)   (mod p)')],
        angriff: [
          tabelle(['q', 'a mod q'], teiler.slice(0, 5).map((t) => [String(t), String(a % t)])),
          text(`Alle ${teiler.length} Reste zusammen ergeben a = \`${kurz(a)}\` und s = \`${kurz(s)}\`. Der Brief lautet \`${brief}\``),
        ],
        absicherung: '**Briefwechsel:** Geprüfte Gruppen aus RFC 7919 oder X25519 statt einer selbst gebauten Primzahl.',
      },
      {
        titel: 'Station 5: Der Tresor',
        denkanstoss: [text('Zwei Schlüssel, dieselbe Maschine, kaum Zufall. Was könnte in beiden stecken?')],
        ansatz: [text('Teilen sich n1 und n2 eine Primzahl, findet sie der größte gemeinsame Teiler sofort. Danach baust du den geheimen Schlüssel zu n1 nach.')],
        schritt: [text(`Der ggT von n1 und n2 hat ${String(gemeinsam).length} Stellen und beginnt mit \`${String(gemeinsam).slice(0, 8)}\`.`)],
        ergebnis: [formel(`p = ${gemeinsam}\nq = ${q1}\n\n"${klar}"`)],
        schwachstelle: [text('Die Maschine hatte nach dem Einschalten zu wenig Zufall und hat dieselbe Primzahl für zwei Schlüssel benutzt.')],
        mathematik: [formel('n1 = p · q1,   n2 = p · q2\nggT(n1, n2) = p')],
        angriff: [formel(`ggT(n1, n2) = ${kurz(ggT(schluessel.n, n2))}\nq1 = n1 / p = ${kurz(q1)}\nd = e⁻¹ mod (p − 1)(q1 − 1) = ${kurz(schluessel.d)}`), text(`Entschlüsselt: \`${klar}\``)],
        absicherung: '**Tresor:** Schlüssel erst erzeugen, wenn das System genug Zufall gesammelt hat, und dafür das Betriebssystem oder eine geprüfte Bibliothek benutzen.',
      },
    ],
    code: codeAus(JS_GRUND, JS_ZAHL_TEXT, JS_SHA, JS.potenz, JS.inverses, JS.ggt, String.raw`
// Station 1: Schlüssellänge über den Bit-Abstand, dann jede Spalte einzeln.
function zettelLesen() {
  const c = zuBytes(material['zettel.txt'].replace(/\s/g, ''));
  const abstand = (n) => {
    let bits = 0;
    for (let i = n; i < c.length; i++) for (let x = c[i] ^ c[i - n]; x > 0; x >>= 1) bits += x & 1;
    return bits / (c.length - n);
  };
  const log = [6.5, 1.9, 3.1, 5.1, 17.4, 1.7, 3, 4.8, 7.6, 0.3, 1.2, 3.4, 2.5, 9.8, 2.5, 0.8,
    0.02, 7, 7.3, 6.2, 4.4, 0.7, 1.9, 0.03, 0.04, 1.1].map((x) => Math.log(x / 100));
  const punkte = Array.from({ length: 256 }, (_, b) => {
    const klein = b | 32;
    if (klein >= 97 && klein <= 122) return log[klein - 97] - (b === klein ? 0.3 : 2.8);
    return b === 32 ? -2 : b > 32 && b < 127 ? -7 : -12;
  });
  let bester = { summe: -Infinity };
  const laengen = Array.from({ length: 40 }, (_, i) => i + 1).map((n) => [abstand(n), n]).sort((x, y) => x[0] - y[0]);
  for (const [, n] of laengen.slice(0, 6)) {
    const band = [];
    let summe = -8 * n;
    for (let s = 0; s < n; s++) {
      const spalte = c.filter((_, i) => i % n === s);
      const werte = Array.from({ length: 256 }, (_, k) => spalte.reduce((w, b) => w + punkte[b ^ k], 0));
      summe += Math.max(...werte);
      band.push(werte.indexOf(Math.max(...werte)));
    }
    if (summe > bester.summe) bester = { summe, band };
  }
  return text(c.map((b, i) => b ^ bester.band[i % bester.band.length])).match(/Losungswort lautet (\w+)/)[1];
}

// Station 2: Padding-Orakel.
async function nachrichtLesen(nachricht) {
  const bloecke = nachricht.match(/.{32}/g).map(zuBytes);
  const frage = (f, block) => orakel.waechter(zuHex([...f, ...block]));
  const proben = [];
  for (let i = 0; i < 16; i++) proben.push(await frage(Array(16).fill(i), Array(16).fill(0)));
  const wieOft = (x) => proben.filter((y) => y === x).length;
  const falsch = proben.reduce((x, y) => (wieOft(y) > wieOft(x) ? y : x));

  let klar = '';
  for (let b = 1; b < bloecke.length; b++) {
    const z = Array(16).fill(0);
    for (let stelle = 15; stelle >= 0; stelle--) {
      const n = 16 - stelle;
      const f = z.map((x, i) => (i > stelle ? x ^ n : 0));
      for (let versuch = 0; versuch < 256; versuch++) {
        f[stelle] = versuch;
        if ((await frage(f, bloecke[b])) === falsch) continue;
        // Beim ersten Byte könnte es auch 02 02 sein. Nachfragen.
        if (stelle === 15 && (await frage(f.with(14, 1), bloecke[b])) === falsch) continue;
        z[stelle] = versuch ^ n;
        break;
      }
    }
    klar += text(z.map((x, i) => x ^ bloecke[b - 1][i]));
  }
  return klar;
}

// Station 3: Wortliste mit zwei Ziffern.
function passwortRaten(notiz) {
  const [, salt, hash] = notiz.match(/Archiv: (\w+):([0-9a-f]{32})/);
  for (const wort of material['wortliste.txt'].split('\n')) {
    for (let zahl = 10; zahl < 100; zahl++) {
      if (alsHex(sha256(ausText(salt + wort + zahl))).startsWith(hash)) return wort + zahl;
    }
  }
}

// Station 4: Pohlig-Hellman.
function briefLesen(archiv) {
  const [p, g, A, B] = ['p', 'g', 'A', 'B'].map((x) => zahl(archiv, x));
  let a = 0n;
  for (let q = 2n, rest = p - 1n; rest > 1n; q++) {
    if (rest % q !== 0n) continue;
    rest /= q;
    const h = (p - 1n) / q;
    const [gq, Aq] = [potenz(g, h, p), potenz(A, h, p)];
    let x = 0n;
    for (let w = 1n; w !== Aq; w = (w * gq) % p) x++;
    a += x * h * inverses(h, q); // chinesischer Restsatz
  }
  const s = potenz(B, a % (p - 1n), p);
  return text(zuBytes(feld(archiv, 'brief')).map((b, i) => {
    const strom = alsHex(sha256(ausText(s + ':1:' + Math.floor(i / 32))));
    return b ^ parseInt(strom.slice(2 * (i % 32), 2 * (i % 32) + 2), 16);
  }));
}

// Station 5: gemeinsame Primzahl.
function tresorLesen(inhalt) {
  const [n1, n2, e, c] = ['n1', 'n2', 'e', 'c'].map((x) => zahl(inhalt, x));
  const p = ggt(n1, n2);
  const d = inverses(e, (p - 1n) * (n1 / p - 1n));
  return zahlAlsText(potenz(c, d, n1));
}

const losung = zettelLesen();
console.log('Losungswort:', losung);
const notiz = await nachrichtLesen(feld(await orakel.pforte(losung), 'nachricht'));
console.log(notiz);
const passwort = passwortRaten(notiz);
console.log('Passwort:', passwort);
const brief = briefLesen(await orakel.archiv(passwort));
console.log(brief);
const klar = tresorLesen(await orakel.tresor(brief.match(/lautet (\w+)/)[1]));
console.log(klar);
return klar.match(/KW\{\w+\}/)[0];
`),
  };
}
