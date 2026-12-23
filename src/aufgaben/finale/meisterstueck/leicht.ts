import { Aes } from '../../../crypto/aes';
import { auffuellen, cbcEntschluesseln, cbcVerschluesseln, paddingEntfernen, verbinden } from '../../../crypto/betriebsarten';
import { bytesZuHex, bytesZuText, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { passtZu, rsaVerschluesseln, textZuZahl } from '../../../crypto/rsa';
import { xorEinByte } from '../../../crypto/xor';
import { primzahl } from '../../../zufall/primzahl';
import { neueFlag, ohneUmlaute, saetze, wortpaar } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, tabelle, text } from '../../typen';
import { alsDatei, bitLaenge, codeAus, JS, kurz } from '../../zahlen';
import { befehl, JS_GRUND, JS_ZAHL_TEXT } from './kette';
import type { Kette } from './kette';

const hex = (b: number) => b.toString(16).padStart(2, '0');

export const BEFEHLE = [
  befehl('pforte', 'Die Pforte fragt nach dem Losungswort und gibt dir dann etwas mit.', 'Losungswort in Großbuchstaben', 'HAMMER'),
  befehl('buero', 'Das Büro der Meisterin. Hinein darf nur, wer den richtigen Schein vorzeigt.', 'Passierschein in Hex', '00'.repeat(32)),
];

export function leicht(zufall: Zufall): Kette {
  const flag = neueFlag(zufall);
  const losung = wortpaar(zufall).join('_');

  // Station 1: Ein-Byte-XOR
  const k = zufall.ganzzahl(1, 255);
  const zettel = ohneUmlaute(`${saetze(zufall, 1)} Das Losungswort lautet ${losung}. ${saetze(zufall, 1)}`);
  const zettelGeheim = xorEinByte(textZuBytes(zettel), k);

  // Station 2: CBC mit veränderbarem IV
  const aes = new Aes(zufall.bytes(16));
  const iv = zufall.bytes(16);
  const schein = `rolle=gast;nr=${zufall.ganzzahl(1000, 9999)};ort=hof`;
  const ticket = verbinden(iv, cbcVerschluesseln(aes, iv, auffuellen(textZuBytes(schein))));
  const unterschied = textZuBytes('gast').map((b, i) => b ^ 'chef'.charCodeAt(i));
  const gefaelscht = ticket.map((b, i) => (i >= 6 && i < 10 ? b ^ unterschied[i - 6] : b));

  // Station 3: RSA mit e = 3 ohne Padding
  const n = primzahl(zufall, 384, passtZu(3n)) * primzahl(zufall, 384, passtZu(3n));
  const klar = `Gut: ${flag}`;
  const m = textZuZahl(klar);
  const c = rsaVerschluesseln(m, { n, e: 3n });

  const buero = (eingabe: string): string => {
    const t = hexZuBytes(eingabe);
    if (t.length < 32 || t.length % 16 !== 0) throw new Error('Ein Schein besteht aus 16 Bytes IV und mindestens einem Block.');
    const inhalt = paddingEntfernen(cbcEntschluesseln(aes, t.slice(0, 16), t.slice(16)));
    const rolle = inhalt && String.fromCharCode(...inhalt).split(';').find((f) => f.startsWith('rolle='))?.slice(6);
    if (rolle === 'gast') return 'Gäste warten bitte im Hof.';
    if (rolle !== 'chef') return 'Dieser Schein ist ungültig.';
    return `Auf dem Schreibtisch liegt die letzte Nachricht der Meisterin.
Sie ist mit RSA verschlüsselt. Der Text ist als eine große Zahl gelesen, ohne Auffüllung.
${alsDatei({ n, e: 3n, c })}`;
  };

  return {
    flag,
    material: [{ datei: 'zettel.txt', beschreibung: 'Der Zettel vom Schwarzen Brett, in Hex', inhalt: bytesZuHex(zettelGeheim) }],
    antworten: {
      pforte: (eingabe) =>
        eingabe.toUpperCase() !== losung
          ? 'Das ist nicht das Losungswort.'
          : `Willkommen. Hier ist dein Passierschein für das Büro.
Er ist mit AES im CBC-Modus verschlüsselt: erst 16 Bytes IV, dann der Geheimtext.
Darin steht: ${schein}
In das Büro darf nur die Rolle chef.
ticket = ${bytesZuHex(ticket)}`,
      buero,
    },
    stationen: [
      {
        titel: 'Station 1: Der Zettel',
        denkanstoss: [text('Der Zettel ist mit einem sehr kurzen Schlüssel verschlüsselt. Wie viele Schlüssel gibt es, wenn er nur ein Byte lang ist?')],
        ansatz: [text('Verknüpfe alle Bytes mit demselben Schlüssel-Byte per XOR und probiere alle 256 Werte. Nur einer ergibt lesbaren Text.')],
        schritt: [text(`Das erste Byte ist \`${hex(zettelGeheim[0])}\`. Im Klartext steht dort \`${zettel[0]}\` = \`${hex(zettel.charCodeAt(0))}\`. Der Schlüssel ist also \`${hex(k)}\`.`)],
        ergebnis: [formel(zettel)],
        schwachstelle: [text(`Ein Schlüssel aus einem einzigen Byte (\`${hex(k)}\`) lässt nur 256 Möglichkeiten.`)],
        mathematik: [formel(`c = p XOR k,   p = c XOR k\n${hex(zettelGeheim[0])} XOR ${hex(k)} = ${hex(zettel.charCodeAt(0))} = "${zettel[0]}"`)],
        angriff: [text(`Alle 256 Schlüssel probieren. Der lesbare Text enthält das Losungswort \`${losung}\`.`)],
        absicherung: '**Zettel:** Ein geprüftes Verfahren mit langem, zufälligem Schlüssel benutzen, zum Beispiel AES-GCM.',
      },
      {
        titel: 'Station 2: Die Pforte',
        denkanstoss: [text('Du weißt, was auf dem Schein steht, nur gefällt es dir nicht. Verhindert die Verschlüsselung, dass du etwas daran änderst?')],
        ansatz: [text('Bei CBC wird der erste Block nach dem Entschlüsseln mit dem IV per XOR verknüpft. Der IV steht offen am Anfang des Scheins. Wer dort Bits kippt, kippt dieselben Bits im Klartext.')],
        schritt: [text(`\`gast\` steht an Stelle 6 bis 9. Der Unterschied zu \`chef\` ist \`${bytesZuHex(unterschied)}\`. Verknüpfe damit die Bytes 6 bis 9 des Scheins, sie lauten \`${bytesZuHex(ticket.slice(6, 10))}\`.`)],
        ergebnis: [formel(bytesZuHex(gefaelscht))],
        schwachstelle: [text('Der Schein ist verschlüsselt, aber niemand prüft, ob er verändert wurde.')],
        mathematik: [formel('p1 = D(c1) XOR IV\nD(c1) XOR (IV XOR m) = p1 XOR m,   m = "gast" XOR "chef"')],
        angriff: [
          tabelle(['Zeichen', 'neu', 'IV-Byte', 'wird zu'], [0, 1, 2, 3].map((i) => ['gast'[i], 'chef'[i], hex(ticket[6 + i]), hex(gefaelscht[6 + i])])),
          text(`Aus \`rolle=gast\` wird \`${bytesZuText(cbcEntschluesseln(aes, gefaelscht.slice(0, 16), gefaelscht.slice(16, 32))).slice(0, 10)}\`.`),
        ],
        absicherung: '**Schein:** Verschlüsselung mit Echtheitsprüfung (AES-GCM) oder die Rolle gar nicht erst beim Besucher speichern.',
      },
      {
        titel: 'Station 3: Das Büro',
        denkanstoss: [text('Vergleiche die Länge von c und n. Was macht das „mod n“ mit einer Zahl, die kleiner als n ist?')],
        ansatz: [text('Mit e = 3 ist c der Rest von m³. Ist die Nachricht kurz, dann ist m³ kleiner als n und es wird gar nichts abgeschnitten. Ziehe die ganzzahlige Kubikwurzel aus c.')],
        schritt: [text(`n hat ${bitLaenge(n)} Bit, c nur ${bitLaenge(c)}. Die Kubikwurzel von c hat ${String(m).length} Stellen und beginnt mit \`${String(m).slice(0, 8)}\`.`)],
        ergebnis: [formel(`m = ${m}\n  = "${klar}"`)],
        schwachstelle: [text('RSA mit e = 3 und ohne Padding: Die kurze Nachricht wurde nur mit 3 potenziert, das „mod n“ hatte nichts zu tun.')],
        mathematik: [formel(`m³ hat ${bitLaenge(m ** 3n)} Bit, n hat ${bitLaenge(n)} Bit\nalso c = m³ mod n = m³`)],
        angriff: [formel(`c = ${kurz(c)}\nm = ${kurz(m)}`), text(`Die Zahl als Text gelesen: \`${klar}\``)],
        absicherung: '**Nachricht:** RSA nur mit OAEP-Padding. Es füllt jede Nachricht mit Zufall auf die volle Länge auf.',
      },
    ],
    code: codeAus(JS_GRUND, JS_ZAHL_TEXT, JS.wurzel(3), String.raw`
// Station 1: alle 256 Schlüssel probieren.
function zettelLesen() {
  const geheim = zuBytes(material['zettel.txt']);
  for (let k = 0; k < 256; k++) {
    const treffer = text(geheim.map((b) => b ^ k)).match(/Losungswort lautet (\w+)/);
    if (treffer) return treffer[1];
  }
}

// Station 2: "gast" im ersten Block zu "chef" machen, über den IV.
function scheinAendern(ticket) {
  const bytes = zuBytes(ticket);
  for (let i = 0; i < 4; i++) bytes[6 + i] ^= 'gast'.charCodeAt(i) ^ 'chef'.charCodeAt(i);
  return zuHex(bytes);
}

const losung = zettelLesen();
console.log('Losungswort:', losung);
const anDerPforte = await orakel.pforte(losung);
const imBuero = await orakel.buero(scheinAendern(feld(anDerPforte, 'ticket')));

// Station 3: Die Nachricht ist kurz, also ist c einfach m³.
const klar = zahlAlsText(wurzel(zahl(imBuero, 'c')));
console.log(klar);
return klar.match(/KW\{\w+\}/)[0];
`),
  };
}
