import { bytesZuHex } from '../../../crypto/bytes';
import type { Zufall } from '../../../zufall/zufall';
import { WOERTER } from '../../klassisch/wortliste';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Block, Stufe } from '../../typen';
import { codeAus } from '../../zahlen';
import { JS_SHA } from '../hilfen';
import { kandidaten, passwortHash, RUNDEN, TAUSCH } from './regeln';

interface Konto {
  name: string;
  wort: string;
  passwort: string;
  salt: string;
  hash: string;
}

interface Werte {
  stufe: Stufe;
  flag: string;
  konten: Konto[];
}

const NAMEN = ['buchhalterin', 'geselle', 'hausmeister', 'lehrling', 'meisterin', 'nachtwaechter'];
const LISTE = WOERTER.map((w) => w.toLowerCase());

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  const woerter = zufall.mische(LISTE);
  const konten = NAMEN.map((name, i) => {
    // Lehrling und Hausmeister haben dasselbe Passwort. Ohne Salt sieht man das.
    const wort = name === 'lehrling' ? woerter[NAMEN.indexOf('hausmeister')] : woerter[i];
    const salt = stufe === 'leicht' ? '' : bytesZuHex(zufall.bytes(4));
    return { name, wort, passwort: zufall.wahl(kandidaten(wort, stufe)), salt, hash: '' };
  });
  for (const k of konten) k.hash = bytesZuHex(passwortHash(k.passwort, k.salt, stufe));
  const von = (name: string) => konten.find((k) => k.name === name)!.passwort.toUpperCase();
  return { stufe, konten, flag: `KW{${von('meisterin')}_${von('geselle')}}` };
}

const MERKBLATT: Record<Stufe, string> = {
  leicht: '',
  mittel: `Merkblatt zur Anmeldung

Ein Passwort besteht aus einem Wort der Liste und zwei Ziffern von 10 bis 99.
Beispiel: hammer27

Gespeichert wird: name:salt:SHA-256(salt + passwort)
Das Salt ist zufällig, für jedes Konto anders und wird als Text vorangestellt.`,
  schwer: `Merkblatt zur Anmeldung

Ein Passwort besteht aus einem Wort der Liste. Zum Schutz darf man Buchstaben
ersetzen, und zwar jeden dann überall im Wort:
${TAUSCH.map(([a, b]) => `  ${a} wird ${b}`).join('\n')}
Der erste Buchstabe darf groß sein.
Beispiele: hammer, H4mmer, h4mm3r

Gespeichert wird: name:salt:hash
Der Hash entsteht in ${RUNDEN} Runden, damit Angreifer länger brauchen:
  h = SHA-256(salt + passwort)
  dann ${RUNDEN - 1}-mal: h = SHA-256(h)   (h als 32 rohe Bytes, nicht als Hex-Text)`,
};

const KONTEN_LESEN = `
const woerter = material['wortliste.txt'].split('\\n');
const konten = material['konten.txt'].split('\\n').map((z) => z.split(':'));
`;

const CODE: Record<Stufe, string> = {
  leicht: codeAus(JS_SHA, KONTEN_LESEN, `
// Jedes Wort nur einmal hashen. Die Tabelle gilt für alle Konten.
const tabelle = new Map(woerter.map((w) => [alsHex(sha256(ausText(w))), w]));
const passwort = {};
for (const [name, hash] of konten) passwort[name] = tabelle.get(hash);
console.log(passwort);

return 'KW{' + passwort.meisterin.toUpperCase() + '_' + passwort.geselle.toUpperCase() + '}';
`),
  mittel: codeAus(JS_SHA, KONTEN_LESEN, `
// Wegen des Salts muss jedes Konto einzeln durchprobiert werden.
function knacken(name) {
  const [, salt, hash] = konten.find((k) => k[0] === name);
  for (const wort of woerter) {
    for (let zahl = 10; zahl < 100; zahl++) {
      if (alsHex(sha256(ausText(salt + wort + zahl))) === hash) return wort + zahl;
    }
  }
}

return 'KW{' + ['meisterin', 'geselle'].map(knacken).join('_').toUpperCase() + '}';
`),
  schwer: codeAus(JS_SHA, KONTEN_LESEN, `
// Alle Schreibweisen eines Wortes nach dem Merkblatt.
function formen(wort) {
  let alle = [wort, wort[0].toUpperCase() + wort.slice(1)];
  for (const [alt, neu] of [${TAUSCH.map(([a, b]) => `['${a}', '${b}']`).join(', ')}]) {
    if (wort.includes(alt)) alle = alle.flatMap((f) => [f, f.replaceAll(alt, neu)]);
  }
  return new Set(alle);
}

function hash(text) {
  let h = sha256(ausText(text));
  for (let i = 1; i < ${RUNDEN}; i++) h = sha256(h.flatMap((x) => [x >>> 24, (x >>> 16) & 255, (x >>> 8) & 255, x & 255]));
  return alsHex(h);
}

function knacken(name) {
  const [, salt, ziel] = konten.find((k) => k[0] === name);
  for (const wort of woerter) {
    for (const form of formen(wort)) if (hash(salt + form) === ziel) return form;
  }
}

return 'KW{' + ['meisterin', 'geselle'].map(knacken).join('_').toUpperCase() + '}';
`),
};

const zahl = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');

const aufgabe: Aufgabe<Werte> = {
  id: 'wortliste',
  version: 1,
  titel: 'Das Schlüsselbrett',
  kurz: 'Gestohlene Passwort-Hashes: Raten geht schneller, als man denkt.',
  kategorie: 'protokolle',
  reihenfolge: 1,
  vorwissen: ['Was eine Hashfunktion ist', 'Schleifen', 'Text und Bytes'],
  punkte: { leicht: 90, mittel: 150, schwer: 210 },
  symbol: 'M4 6h40v9H4zM11 18h3v4a5 5 0 1 1-3 0zM23 18h3v9a5 5 0 1 1-3 0zM35 18h3v2a5 5 0 1 1-3 0zM12.500 24.500a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM24.500 29.500a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM36.500 22.500a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => [
    text('Die Kontendatei der Werkstatt ist abhandengekommen, zum Glück nur in einer Übung. Passwörter stehen darin nicht, nur ihre Hashes. „Aus einem Hash kann man nichts zurückrechnen“, sagt der Hausmeister. Eine Liste beliebter Wörter lag gleich daneben.'),
    ...{
      leicht: [],
      mittel: [text('Diese Datei ist schon verbessert: Zu jedem Konto gehört ein zufälliges Salt, und ein Wort allein reicht als Passwort nicht mehr.')],
      schwer: [text('Diese Datei ist noch einmal verbessert: mit Salt, mehreren Hash-Runden und Regeln für „schwierige“ Schreibweisen.')],
    }[w.stufe],
  ],

  ziel: () => [
    text('Finde die Passwörter von `meisterin` und `geselle`. Die Flag lautet `KW{PASSWORT1_PASSWORT2}`, in dieser Reihenfolge und in Großbuchstaben.'),
    text('SHA-256 musst du nicht selbst schreiben: In Java gibt es `MessageDigest`, in JavaScript `await crypto.subtle.digest(\'SHA-256\', bytes)`. Die Werkbank zeigt den Hash unter „Umwandeln“.'),
  ],

  material: (w) => [
    {
      datei: 'konten.txt',
      beschreibung: w.stufe === 'leicht' ? 'Je Zeile: name:SHA-256(passwort) in Hex' : 'Je Zeile: name:salt:hash',
      inhalt: w.konten.map((k) => [k.name, ...(k.salt ? [k.salt] : []), k.hash].join(':')).join('\n'),
    },
    { datei: 'wortliste.txt', beschreibung: `${LISTE.length} beliebte Wörter`, inhalt: LISTE.join('\n') },
    ...(w.stufe === 'leicht' ? [] : [{ datei: 'merkblatt.txt', beschreibung: 'Regeln für Passwörter und Speicherung', inhalt: MERKBLATT[w.stufe] }]),
  ],

  hinweise: (w) => {
    const [meisterin, geselle] = ['meisterin', 'geselle'].map((n) => w.konten.find((k) => k.name === n)!);
    const ende: Block[] = [
      tabelle(['Konto', 'Passwort'], [meisterin, geselle].map((k) => [k.name, k.passwort])),
      js(CODE[w.stufe]),
      text(`Die Flag ist \`${w.flag}\`.`),
    ];
    const anzahl = LISTE.reduce((n, wort) => n + kandidaten(wort, w.stufe).length, 0);
    return {
      leicht: [
        [text('Rückwärts rechnen geht bei einem Hash wirklich nicht. Aber was hindert dich daran, vorwärts zu rechnen, und zwar mit jedem Wort der Liste?')],
        [text('Berechne SHA-256 für jedes Wort und vergleiche mit den gestohlenen Hashes. Gleiches Passwort, gleicher Hash. Du brauchst die Wörter nur einmal zu hashen und kannst damit alle Konten prüfen.')],
        [text(`Ein Beispiel: Der Hash von \`${LISTE[0]}\` beginnt mit \`${bytesZuHex(passwortHash(LISTE[0], '', 'leicht')).slice(0, 12)}\`. Das Passwort der Meisterin hat ${meisterin.passwort.length} Buchstaben und beginnt mit \`${meisterin.passwort[0]}\`.`)],
        ende,
      ],
      mittel: [
        [text('Das Salt steht offen neben dem Hash. Es ist kein Geheimnis. Was verhindert es also, und was nicht?')],
        [text(`Das Salt verhindert, dass du eine fertige Tabelle für alle Konten benutzt. Für ein einzelnes Konto kannst du trotzdem alles durchprobieren: ${LISTE.length} Wörter mal 90 Zahlen sind ${zahl(anzahl)} Versuche.`)],
        [text(`Gehasht wird der Text aus Salt und Passwort, für die Meisterin also \`${meisterin.salt}\` und direkt dahinter der Versuch, zum Beispiel \`${meisterin.salt}hammer27\`. Ihr Passwort beginnt mit \`${meisterin.passwort[0]}\` und endet auf \`${meisterin.passwort.at(-1)}\`.`)],
        ende,
      ],
      schwer: [
        [text('Die Regeln für Schreibweisen stehen im Merkblatt. Wie viele verschiedene Schreibweisen gibt es dann höchstens von einem Wort?')],
        [text(`Erzeuge zu jedem Wort alle erlaubten Schreibweisen. Aus ${LISTE.length} Wörtern werden so nur ${zahl(anzahl)} Kandidaten. Jeder kostet wegen der Runden ${RUNDEN} Hashes. Achte darauf, dass ab der zweiten Runde die rohen 32 Bytes gehasht werden und nicht ihr Hex-Text.`)],
        [text(`Zum Prüfen deiner Hashfunktion: \`${meisterin.salt}hammer\` ergibt nach ${RUNDEN} Runden \`${bytesZuHex(passwortHash('hammer', meisterin.salt, 'schwer')).slice(0, 16)}…\`. Das Passwort der Meisterin beruht auf einem Wort mit ${meisterin.wort.length} Buchstaben, das mit \`${meisterin.wort[0]}\` beginnt.`)],
        ende,
      ],
    }[w.stufe] as [Block[], Block[], Block[], Block[]];
  },

  erklaerung: (w) => {
    const [meisterin, geselle, lehrling, hausmeister] = ['meisterin', 'geselle', 'lehrling', 'hausmeister'].map((n) => w.konten.find((k) => k.name === n)!);
    const anzahl = LISTE.reduce((n, wort) => n + kandidaten(wort, w.stufe).length, 0);
    const stelle = LISTE.indexOf(meisterin.wort) + 1;
    return {
      schwachstelle: [
        text('Eine Hashfunktion lässt sich nicht umkehren. Aber Passwörter sind keine zufälligen Daten, sondern Wörter, die sich Menschen merken. Die kann man alle ausprobieren.'),
        text(
          {
            leicht: `Hier reichen ${LISTE.length} Versuche, und ohne Salt gelten sie für alle Konten gleichzeitig. Gleiche Passwörter erkennt man sogar ohne Rechnen: \`lehrling\` und \`hausmeister\` haben denselben Hash.`,
            mittel: `Das Salt ist richtig eingesetzt, aber SHA-256 ist auf Geschwindigkeit gebaut. ${zahl(anzahl)} Versuche je Konto sind in Sekundenbruchteilen erledigt. Eine Grafikkarte schafft Milliarden Hashes je Sekunde.`,
            schwer: `Ersetzungen wie a → 4 fühlen sich sicher an, sind aber bekannte Regeln. Aus ${LISTE.length} Wörtern werden nur ${zahl(anzahl)} Kandidaten. Die ${RUNDEN} Runden machen den Angriff ${RUNDEN}-mal so teuer, das ist viel zu wenig.`,
          }[w.stufe],
        ),
      ],
      mathematik: [
        text('Der Aufwand ist ein einfaches Produkt:'),
        formel(`Versuche = Wörter · Varianten je Wort · Runden${w.stufe === 'leicht' ? '' : ' · Konten'}\n\n${
          { leicht: `${LISTE.length} Hashes für alle ${w.konten.length} Konten zusammen`, mittel: `${LISTE.length} · 90 = ${zahl(anzahl)} Hashes je Konto`, schwer: `${zahl(anzahl)} · ${RUNDEN} = ${zahl(anzahl * RUNDEN)} Hashes je Konto` }[w.stufe]
        }`),
        text('Zum Vergleich: Ein zufälliges Passwort aus 12 Zeichen mit Groß- und Kleinbuchstaben und Ziffern hat 62^12, also rund 3 · 10^21 Möglichkeiten.'),
        ...(w.stufe === 'leicht'
          ? []
          : [
              text('Das Salt macht aus gleichen Eingaben verschiedene. Dasselbe Wort, zwei Konten:'),
              tabelle(['Salt', 'Passwort', 'Hash'], [lehrling, hausmeister].map((k) => [k.salt, 'hammer', `${bytesZuHex(passwortHash('hammer', k.salt, w.stufe)).slice(0, 24)}…`])),
            ]),
      ],
      angriff: [
        text(`Die Wortliste wird der Reihe nach probiert. Bei \`meisterin\` passt Wort Nummer ${stelle}, \`${meisterin.wort}\`${meisterin.passwort === meisterin.wort ? '' : `, in der Form \`${meisterin.passwort}\``}:`),
        tabelle(
          ['Versuch', 'Hash', ''],
          [...LISTE.slice(Math.max(0, stelle - 3), stelle - 1).map((wort) => kandidaten(wort, w.stufe)[0]), meisterin.passwort].map((v) => [
            meisterin.salt + v, `${bytesZuHex(passwortHash(v, meisterin.salt, w.stufe)).slice(0, 24)}…`, v === meisterin.passwort ? 'Treffer' : '',
          ]),
        ),
        text(`Genauso findet man \`${geselle.passwort}\` für \`geselle\`.`),
        text(`Ergebnis: \`${w.flag}\``),
      ],
      absicherung: [
        liste(
          'Passwörter mit einer absichtlich langsamen Funktion speichern, die viel Speicher braucht: Argon2id, sonst scrypt oder bcrypt. Sie wird so eingestellt, dass ein Versuch deutlich länger dauert als ein schneller Hash.',
          'Für jedes Konto ein eigenes, zufälliges Salt mit mindestens 16 Bytes. Die Bibliotheken erledigen das selbst. Das Salt darf offen danebenstehen.',
          'Lange Passwörter aus einem Passwortmanager schlagen jede Ersetzungsregel. Bekannte Passwörter beim Festlegen ablehnen und einen zweiten Faktor anbieten.',
        ),
      ],
    };
  },
};

export default aufgabe;
