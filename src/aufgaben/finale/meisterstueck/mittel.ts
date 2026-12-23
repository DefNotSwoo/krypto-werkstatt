import { verbinden } from '../../../crypto/betriebsarten';
import { bytesZuHex, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { Lcg, lcgParameter } from '../../../crypto/lcg';
import { inversesModulo, wurzel } from '../../../crypto/modular';
import { fermatFaktoren, primzahlAb } from '../../../crypto/primzahlen';
import { passtZu, rsaSchluessel, rsaVerschluesseln, textZuZahl } from '../../../crypto/rsa';
import { sha256, sha256Fortsetzen, sha256Padding } from '../../../crypto/sha256';
import { jederNte, koinzidenzindex } from '../../../crypto/statistik';
import { vigenereVerschluesseln } from '../../../crypto/vigenere';
import { xorPaar } from '../../../crypto/xor';
import { primzahl } from '../../../zufall/primzahl';
import { alsFunkspruch, neueFlag, nurBuchstaben, saetze, werkstattwort, wortpaar } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, tabelle, text } from '../../typen';
import { alsDatei, bitLaenge, codeAus, JS, kurz } from '../../zahlen';
import { JS_SHA } from '../../protokolle/hilfen';
import { befehl, JS_GRUND, JS_ZAHL_TEXT } from './kette';
import type { Kette } from './kette';

const M = 2147483647n;
const E = 65537n;
const ANHANG = ';artikel=tresorplan';
const komma = (x: number) => x.toFixed(3).replace('.', ',');

export const BEFEHLE = [
  befehl('pforte', 'Die Pforte fragt nach dem Losungswort und gibt dir dann etwas mit.', 'Losungswort in Großbuchstaben', 'HAMMER'),
  befehl('lager', 'Das Lager gibt Ware gegen gültige Scheine heraus.', 'Daten in Hex, Leerzeichen, Signatur in Hex', `${'00'.repeat(8)} ${'00'.repeat(32)}`),
];

export function mittel(zufall: Zufall): Kette {
  const flag = neueFlag(zufall);
  const losung = wortpaar(zufall).join('');

  // Station 1: Vigenère
  const wort = werkstattwort(zufall, 6, 7);
  const zettel = nurBuchstaben(`${saetze(zufall, 8)} Das Losungswort lautet ${losung}`);
  const zettelGeheim = alsFunkspruch(vigenereVerschluesseln(zettel, wort));

  // Station 3 zuerst, denn ihr Schein steht in der Nachricht aus Station 2
  const geheimnis = zufall.bytes(zufall.ganzzahl(8, 24));
  const daten = `kunde=${zufall.ganzzahl(100, 999)};artikel=leim`;
  const signatur = (d: Uint8Array) => bytesZuHex(sha256(verbinden(geheimnis, d)));
  const schein = signatur(textZuBytes(daten));

  // Station 2: vorhersagbarer Zufall
  const parameter = () => BigInt(zufall.ganzzahl(100_000_000, 2_147_483_000));
  const [a, c] = [parameter(), parameter()];
  const automat = new Lcg(a, c, M, parameter());
  const lose = Array.from({ length: 4 }, () => automat.naechste());
  const nachricht = `Das Lager prueft: Signatur = SHA-256(geheimnis + daten). Das Geheimnis hat 8 bis 24 Bytes.
Steht ein Feld mehrfach da, gilt das letzte. Gesucht ist artikel=tresorplan.
Ein alter, gueltiger Schein:
daten = ${daten}
signatur = ${schein}`;
  const strom = Array.from(nachricht, () => automat.naechste());
  const nachrichtGeheim = xorPaar(textZuBytes(nachricht), Uint8Array.from(strom, (x) => Number(x & 255n)));

  // Station 3: Length Extension
  const alt = geheimnis.length + daten.length;
  const padding = sha256Padding(alt);
  const gefaelscht = verbinden(textZuBytes(daten), padding, textZuBytes(ANHANG));
  const neueSignatur = bytesZuHex(sha256Fortsetzen(hexZuBytes(schein), alt + padding.length, textZuBytes(ANHANG)));

  // Station 4: RSA mit nahen Primzahlen
  const p = primzahl(zufall, 256, passtZu(E));
  const q = primzahlAb(p + wurzel(8n * p * BigInt(zufall.ganzzahl(100, 1500)), 2), passtZu(E));
  const schluessel = rsaSchluessel(p, q, E);
  const klar = `Im Tresor liegt: ${flag}`;
  const geheim = rsaVerschluesseln(textZuZahl(klar), schluessel);
  const treffer = fermatFaktoren(schluessel.n, 5000)!;

  const spalten = (n: number) =>
    Array.from({ length: n }, (_, i) => koinzidenzindex(jederNte(zettelGeheim, n, i))).reduce((x, y) => x + y, 0) / n;

  return {
    flag,
    material: [{ datei: 'zettel.txt', beschreibung: 'Der Zettel vom Schwarzen Brett, in Fünfergruppen', inhalt: zettelGeheim }],
    antworten: {
      pforte: (eingabe) =>
        eingabe.toUpperCase().replace(/\s/g, '') !== losung
          ? 'Das ist nicht das Losungswort.'
          : `Willkommen. Unser Automat verschlüsselt alle Nachrichten mit seinen eigenen Zufallszahlen.
Er rechnet x_neu = (a * x_alt + c) mod m. Die Werte a und c sind geheim.
Er hat gerade vier Lose gezogen und mit den Zahlen direkt danach die Nachricht verschlüsselt.
Je Byte wird eine neue Zahl gezogen, ihre niedrigsten 8 Bit werden per XOR verknüpft.
m = ${M}
lose = ${lose.join(' ')}
nachricht = ${bytesZuHex(nachrichtGeheim)}`,
      lager: (eingabe) => {
        const [, d, s] = eingabe.match(/^([0-9a-f]+)\s+([0-9a-f]+)$/i) ?? [];
        if (!d) throw new Error('Erwartet wird: Daten in Hex, Leerzeichen, Signatur in Hex');
        const bytes = hexZuBytes(d);
        if (signatur(bytes) !== s.toLowerCase()) return 'Die Signatur ist falsch.';
        const artikel = String.fromCharCode(...bytes).split(';').filter((f) => f.startsWith('artikel=')).at(-1)?.slice(8);
        if (artikel !== 'tresorplan') return 'Bitte sehr, deine Ware.';
        return `Der Plan des Tresors. Seine Nachricht ist mit RSA verschlüsselt, der Text als eine große Zahl gelesen.
Notiz am Rand: Die zweite Primzahl habe ich gleich in der Nähe der ersten gesucht.
${alsDatei({ n: schluessel.n, e: E, c: geheim })}`;
      },
    },
    stationen: [
      {
        titel: 'Station 1: Der Zettel',
        denkanstoss: [text('Zähle die Buchstaben des ganzen Zettels. Die Häufigkeiten sind auffällig gleichmäßig. Welches klassische Verfahren verwischt sie, indem es mehrere Alphabete abwechselt?')],
        ansatz: [text('Es ist Vigenère. Finde zuerst die Länge des Schlüsselworts über Wiederholungen oder den Koinzidenzindex. Dann ist jede Spalte ein gewöhnlicher Caesar. Der Text endet mit `DAS LOSUNGSWORT LAUTET …`.')],
        schritt: [text(`Das Schlüsselwort hat **${wort.length}** Buchstaben und beginnt mit \`${wort[0]}\`.`)],
        ergebnis: [text(`Schlüsselwort \`${wort}\`, Losungswort \`${losung}\``)],
        schwachstelle: [text(`Das Schlüsselwort \`${wort}\` wiederholt sich im Text immer wieder. Der Text zerfällt dadurch in ${wort.length} einfache Caesar-Verschlüsselungen.`)],
        mathematik: [
          formel(`c_i = (p_i + k_(i mod ${wort.length})) mod 26`),
          text('Bei der richtigen Länge springt der mittlere Koinzidenzindex der Spalten nach oben:'),
          tabelle(['Länge', 'Index'], [wort.length - 1, wort.length, wort.length + 1].map((l) => [String(l), komma(spalten(l))])),
        ],
        angriff: [text(`Jede der ${wort.length} Spalten wird mit allen 26 Verschiebungen bewertet. Am Ende des Texts steht das Losungswort \`${losung}\`.`)],
        absicherung: '**Zettel:** Kein Schlüssel, der sich wiederholt. Moderne Stromchiffren erzeugen einen langen, unvorhersagbaren Schlüsselstrom.',
      },
      {
        titel: 'Station 2: Die Pforte',
        denkanstoss: [text('Der Automat verrät dir vier seiner Zahlen hintereinander und die Form seiner Rechnung. Wie viele Unbekannte bleiben übrig?')],
        ansatz: [
          text('Ziehe zwei Schritte der Rechnung voneinander ab, dann verschwindet c:'),
          formel('x2 − x1 = a · (x1 − x0)   (mod m)'),
          text('Mit dem modularen Inversen von x1 − x0 bekommst du a, daraus c und damit jede weitere Zahl des Automaten.'),
        ],
        schritt: [text(`Das Inverse von x1 − x0 modulo m ist \`${inversesModulo(lose[1] - lose[0], M)}\`. Die erste Zahl für die Nachricht ist \`${strom[0]}\`, ihr niedrigstes Byte \`${(strom[0] & 255n).toString(16).padStart(2, '0')}\`.`)],
        ergebnis: [formel(`a = ${a}\nc = ${c}\n\n${nachricht}`)],
        schwachstelle: [text('Der Schlüsselstrom kommt aus einem linearen Kongruenzgenerator. Drei Ausgaben genügen, um seine geheimen Werte auszurechnen.')],
        mathematik: [formel('a = (x2 − x1) · (x1 − x0)⁻¹ mod m\nc = x1 − a · x0 mod m')],
        angriff: [
          formel(`x0 = ${lose[0]}\nx1 = ${lose[1]}\nx2 = ${lose[2]}\n\na = ${lcgParameter(lose[0], lose[1], lose[2], M).a}\nc = ${c}`),
          text(`Probe: (a · x2 + c) mod m = ${lose[3]}, das ist das vierte Los. Von dort an liefert die Formel den ganzen Schlüsselstrom.`),
        ],
        absicherung: '**Automat:** Schlüssel nur mit einem kryptografisch sicheren Generator erzeugen, in Java `SecureRandom`.',
      },
      {
        titel: 'Station 3: Das Lager',
        denkanstoss: [text('Der alte Schein ist gültig, nur der Artikel stimmt nicht. Was gibt SHA-256 am Ende aus, und kann man dort weiterrechnen?')],
        ansatz: [text('Der Hash ist der innere Zustand von SHA-256. Setze ihn als Startwert ein und hashe `;artikel=tresorplan` weiter (Length Extension). Zwischen die alten Daten und den Anhang gehört das Padding der ersten Rechnung. Die Länge des Geheimnisses probierst du durch.')],
        schritt: [text(`Das Geheimnis ist **${geheimnis.length}** Bytes lang. Das Padding dazu lautet \`${bytesZuHex(padding)}\`.`)],
        ergebnis: [formel(`${bytesZuHex(gefaelscht)} ${neueSignatur}`)],
        schwachstelle: [text('`SHA-256(geheimnis + daten)` taugt nicht als Signatur. Wer einen gültigen Wert kennt, kann die Daten verlängern und die passende Signatur berechnen.')],
        mathematik: [formel('SHA-256(geheimnis + daten + padding + anhang)\n  = Weiterrechnen ab dem alten Hash mit dem Anhang')],
        angriff: [
          text(`Für jede Länge von 8 bis 24 wird ein Schein gebaut. Bei ${geheimnis.length} Bytes nimmt ihn das Lager an:`),
          formel(`Zustand    ${schein}\nAnhang     ${ANHANG}\nneu        ${neueSignatur}`),
        ],
        absicherung: '**Schein:** HMAC-SHA-256 statt eines Hashs mit vorangestelltem Geheimnis.',
      },
      {
        titel: 'Station 4: Der Plan',
        denkanstoss: [text('Lies die Notiz am Rand. Wo ungefähr liegen beide Primzahlen, wenn sie fast gleich groß sind?')],
        ansatz: [text('Beide liegen nahe an der Wurzel von n. Suche mit dem Verfahren von Fermat ein a ab Wurzel(n), für das a² − n eine Quadratzahl b² ist. Dann sind a − b und a + b die Primzahlen.')],
        schritt: [text(`Von der aufgerundeten Wurzel aus sind es **${treffer.schritte}** Schritte bis zum richtigen a.`)],
        ergebnis: [formel(`p = ${p}\nq = ${q}\n\n"${klar}"`)],
        schwachstelle: [text(`Die zweite Primzahl wurde in der Nähe der ersten gesucht. Damit nützen auch ${bitLaenge(schluessel.n)} Bit nichts.`)],
        mathematik: [formel('n = a² − b² = (a − b)(a + b)\na = (p + q) / 2 liegt knapp über Wurzel(n)')],
        angriff: [
          formel(`a = ${kurz(treffer.a)}   nach ${treffer.schritte} Schritten\nb = ${kurz(treffer.b)}\np = a − b = ${kurz(p)}\nq = a + b = ${kurz(q)}`),
          text(`Mit p und q entsteht der geheime Schlüssel d und damit der Klartext \`${klar}\`.`),
        ],
        absicherung: '**Tresor:** Beide Primzahlen unabhängig und zufällig wählen, am besten von einer geprüften Bibliothek.',
      },
    ],
    code: codeAus(JS_GRUND, JS_ZAHL_TEXT, JS_SHA, JS.potenz, JS.inverses, JS.wurzel(2), String.raw`
// Station 1: Vigenère über die Buchstabenhäufigkeit knacken.
function zettelLesen() {
  const c = [...material['zettel.txt'].replace(/[^A-Z]/g, '')].map((z) => z.charCodeAt(0) - 65);
  const log = [6.5, 1.9, 3.1, 5.1, 17.4, 1.7, 3, 4.8, 7.6, 0.3, 1.2, 3.4, 2.5, 9.8, 2.5, 0.8,
    0.02, 7, 7.3, 6.2, 4.4, 0.7, 1.9, 0.03, 0.04, 1.1].map((x) => Math.log(x / 100));
  let bester = { summe: -Infinity };
  for (let n = 1; n <= 12; n++) {
    const wort = [];
    let summe = -8 * n; // Strafe gegen zu lange Schlüssel
    for (let s = 0; s < n; s++) {
      const werte = Array(26).fill(0);
      for (let i = s; i < c.length; i += n) for (let k = 0; k < 26; k++) werte[k] += log[(c[i] - k + 26) % 26];
      summe += Math.max(...werte);
      wort.push(werte.indexOf(Math.max(...werte)));
    }
    if (summe > bester.summe) bester = { summe, wort };
  }
  const klar = c.map((x, i) => String.fromCharCode(65 + (x - bester.wort[i % bester.wort.length] + 26) % 26)).join('');
  return klar.split('DASLOSUNGSWORTLAUTET')[1];
}

// Station 2: a und c des Automaten berechnen und seine Zahlen voraussagen.
function automatNachbauen(antwort) {
  const m = zahl(antwort, 'm');
  const lose = feld(antwort, 'lose').split(' ').map(BigInt);
  const a = ((lose[2] - lose[1]) * inverses(lose[1] - lose[0], m) % m + m) % m;
  const c = ((lose[1] - a * lose[0]) % m + m) % m;
  let x = lose.at(-1);
  return text(zuBytes(feld(antwort, 'nachricht')).map((b) => {
    x = (a * x + c) % m;
    return b ^ Number(x & 255n);
  }));
}

// Station 3: am alten Hash weiterrechnen, alle Längen des Geheimnisses probieren.
async function planHolen(nachricht) {
  const [daten, signatur] = [ausText(feld(nachricht, 'daten')), feld(nachricht, 'signatur')];
  const anhang = ausText(';artikel=tresorplan');
  const zustand = signatur.match(/.{8}/g).map((h) => parseInt(h, 16) | 0);
  for (let geheim = 8; geheim <= 24; geheim++) {
    const fuellung = padding(geheim + daten.length);
    const neu = alsHex(sha256(anhang, zustand, geheim + daten.length + fuellung.length));
    const antwort = await orakel.lager(zuHex([...daten, ...fuellung, ...anhang]) + ' ' + neu);
    if (antwort.includes('n = ')) return antwort;
  }
}

// Station 4: Fermat, dann RSA wie der Besitzer.
function tresorOeffnen(plan) {
  const [n, e, c] = ['n', 'e', 'c'].map((x) => zahl(plan, x));
  let a = wurzel(n) + 1n;
  while (wurzel(a * a - n) ** 2n !== a * a - n) a++;
  const p = a - wurzel(a * a - n);
  const d = inverses(e, (p - 1n) * (n / p - 1n));
  return zahlAlsText(potenz(c, d, n));
}

const losung = zettelLesen();
console.log('Losungswort:', losung);
const nachricht = automatNachbauen(await orakel.pforte(losung));
console.log(nachricht);
const klar = tresorOeffnen(await planHolen(nachricht));
console.log(klar);
return klar.match(/KW\{\w+\}/)[0];
`),
  };
}
