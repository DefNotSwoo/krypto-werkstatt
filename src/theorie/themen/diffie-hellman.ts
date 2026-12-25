import { bild, klappe, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Zwei Personen einigen sich über eine abgehörte Leitung auf ein gemeinsames Geheimnis, ohne sich je getroffen zu haben. Das klingt unmöglich und ist trotzdem die Grundlage fast jeder verschlüsselten Verbindung im Netz.',
    ),
    text(
      'Das übliche Bild sind Farben: Beide mischen ihre geheime Farbe in dieselbe öffentliche Grundfarbe und tauschen die Mischungen. Danach gibt jede Seite die eigene geheime Farbe dazu. Beide haben am Ende denselben Ton, und wer nur die Mischungen sah, bekommt ihn nicht hin.',
    ),
  ],
  begriffe: [
    { wort: 'Schlüsselaustausch', englisch: 'key exchange', text: 'Beide Seiten **vereinbaren** einen Schlüssel. Verschlüsselt wird damit erst danach.' },
    { wort: 'Diskreter Logarithmus', englisch: 'discrete logarithm', text: 'Aus $g$, $p$ und $g^a mod p$ den Exponenten $a$ bestimmen.' },
    {
      wort: 'CDH-Annahme',
      englisch: 'computational Diffie-Hellman',
      text: 'Aus $g^a$ und $g^b$ allein kann niemand mit vertretbarem Aufwand $g^{a · b}$ berechnen.',
    },
    { wort: 'Flüchtiger Schlüssel', englisch: 'ephemeral key', text: 'Für jede Verbindung neu gewürfelt und danach gelöscht. Alte Gespräche bleiben so auch später geschützt.' },
  ],
  formeln: [
    {
      name: 'Austausch',
      formel: ['A = g^a mod p', 'B = g^b mod p'],
      zeichen: [
        ['p', 'große Primzahl, öffentlich'],
        ['g', 'Generator, öffentlich'],
        ['a', 'geheime Zahl von Alice'],
        ['b', 'geheime Zahl von Bob'],
        ['A', 'schickt Alice an Bob, öffentlich'],
        ['B', 'schickt Bob an Alice, öffentlich'],
      ],
      gilt: '$a$ und $b$ sind zufällig, groß und verlassen nie den eigenen Rechner.',
    },
    {
      name: 'Gemeinsames Geheimnis',
      formel: ['K = B^a mod p = A^b mod p', '(g^b)^a = g^{a · b} = (g^a)^b'],
      zeichen: [
        ['K', 'gemeinsames Geheimnis'],
        ['A', 'Zahl von Alice'],
        ['B', 'Zahl von Bob'],
        ['a', 'geheime Zahl von Alice'],
        ['b', 'geheime Zahl von Bob'],
        ['g', 'Generator'],
        ['p', 'Primzahl'],
      ],
      gilt: 'Aus $K$ wird mit einer Hashfunktion der eigentliche Schlüssel abgeleitet.',
    },
  ],
  beispiel: {
    titel: 'Mit p = 29 und g = 2',
    bloecke: [
      text('Alice würfelt $a = 5$, Bob würfelt $b = 12$.'),
      mathe('A = 2^5 mod 29 = 32 mod 29 = 3'),
      mathe('B = 2^12 mod 29 = 4096 mod 29 = 7'),
      bild({
        beschreibung:
          'Alice kennt a gleich 5 und schickt 3 an Bob. Bob kennt b gleich 12 und schickt 7 an Alice. Beide berechnen daraus das gemeinsame Geheimnis 16.',
        breite: 360,
        hoehe: 170,
        kaesten: [
          { ort: [62, 25], breite: 110, text: 'Alice: a = 5', betont: true },
          { ort: [298, 25], breite: 110, text: 'Bob: b = 12', betont: true },
          { ort: [180, 65], breite: 60, text: 'A = 3' },
          { ort: [180, 105], breite: 60, text: 'B = 7' },
          { ort: [62, 145], breite: 110, text: 'K = 16' },
          { ort: [298, 145], breite: 110, text: 'K = 16' },
        ],
        pfeile: [
          [[45, 40], [45, 65], [150, 65]],
          [[210, 65], [280, 65], [280, 130]],
          [[315, 40], [315, 105], [210, 105]],
          [[150, 105], [80, 105], [80, 130]],
        ],
      }),
      text('Alice rechnet mit Bobs Zahl weiter, Bob mit der von Alice:'),
      mathe('K = 7^5 mod 29 = 16'),
      mathe('K = 3^12 mod 29 = 16'),
      text('Über die Leitung gingen nur 3 und 7. Die 16 hat niemand geschickt.'),
    ],
  },
  mehr: [
    {
      titel: 'Was genau ist hier schwer?',
      bloecke: [
        liste(
          'Wer diskrete Logarithmen berechnen kann, holt sich $a$ aus $A$ und damit $K$. Dann ist auch CDH leicht.',
          'Umgekehrt gelesen: Ist CDH schwer, muss auch der diskrete Logarithmus schwer sein.',
          'Ob die andere Richtung immer gilt, ist nicht bewiesen. Man kennt nur keinen besseren Weg als über den Logarithmus.',
        ),
        tabelle(
          ['Gruppe', 'übliche Größe', 'Bemerkung'],
          [
            ['Zahlen modulo p', '3072 Bit', 'bekannte Angriffe sind subexponentiell, deshalb so groß'],
            ['elliptische Kurven', '256 Bit', 'kein so guter Angriff bekannt, deshalb kleiner'],
          ],
        ),
        text('Beide gelten als etwa so stark wie AES mit 128 Bit. Gegen einen großen Quantencomputer hilft keine von beiden.'),
      ],
    },
    {
      titel: 'Wenn die Gruppe schlecht gewählt ist',
      bloecke: [
        klappe('Verrät einen Angriff: den Exponenten finden', [
          liste(
            '**Kleines p:** alle Exponenten durchprobieren.',
            '**Baby- und Riesenschritte:** Eine Tabelle mit etwa $sqrt{p}$ Einträgen anlegen und in großen Sprüngen suchen. Aus $2^36$ Versuchen werden so rund $2^18$.',
            '**Pohlig-Hellman:** Hat $p - 1$ nur kleine Primfaktoren, löst man das Problem für jeden einzeln und setzt die Reste mit dem Chinesischen Restsatz zusammen.',
          ),
          text('Deshalb wählt man $p$ so, dass auch $(p - 1) / 2$ eine Primzahl ist. In der Praxis nimmt man fertige, geprüfte Gruppen.'),
        ]),
      ],
    },
  ],
  fehler: [
    'Diffie-Hellman verschlüsselt nichts. Es liefert nur den Schlüssel.',
    'Es sagt auch nicht, **mit wem** man spricht. Ohne Signatur oder einen anderen Echtheitsnachweis ist es gegen aktive Angreifer wertlos.',
    'Potenzieren und Rest nehmen, nicht malnehmen: Aus $A$ und $B$ ergibt $A · B$ nur $g^{a + b}$ und nicht das Geheimnis.',
    'Dieselben geheimen Zahlen immer wieder zu benutzen nimmt den Schutz für alte Gespräche weg.',
  ],
  fragen: [
    {
      frage: 'Mit $p = 11$ und $g = 2$ wählt Alice $a = 3$ und Bob $b = 6$. Welche Zahlen gehen über die Leitung, und welches Geheimnis entsteht?',
      antwort: '$2^3 mod 11 = 8$ und $2^6 mod 11 = 9$ gehen über die Leitung. Das Geheimnis ist $9^3 mod 11 = 3$, und Bob erhält mit $8^6 mod 11 = 3$ dasselbe.',
    },
    {
      frage: 'Warum darf Alice nicht $a = 0$ wählen?',
      antwort: 'Dann wäre $A = g^0 = 1$, und das Geheimnis wäre immer 1. Jeder Zuhörer würde es sofort sehen.',
    },
    {
      frage: 'Jemand zeichnet heute alles auf und stiehlt nächstes Jahr Bobs Rechner. Kann er das alte Gespräch lesen?',
      antwort: 'Mit flüchtigen Schlüsseln nicht, denn $b$ wurde nach dem Gespräch gelöscht. Diese Eigenschaft heißt Forward Secrecy.',
    },
  ],
};

export default thema;
