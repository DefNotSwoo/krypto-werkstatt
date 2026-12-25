import { klappe, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Jeder Buchstabe rückt um eine feste Zahl von Stellen weiter. Hinter Z geht es bei A weiter, wie bei einer Uhr, die nach 12 wieder bei 1 anfängt.',
    ),
    text(
      'Als Schutz taugt das Verfahren nicht. Zum Lernen ist es ideal, denn das Rechnen mit Rest kommt später überall wieder vor, auch bei RSA.',
    ),
  ],
  begriffe: [
    { wort: 'Verschiebung', englisch: 'shift', text: 'Der Schlüssel $k$, eine Zahl von 0 bis 25.' },
    {
      wort: 'Rechnen modulo 26',
      text: 'Es zählt nur der Rest beim Teilen durch 26. Dieser Rest liegt immer zwischen 0 und 25.',
    },
    { wort: 'Schlüsselraum', englisch: 'key space', text: 'Die Menge aller möglichen Schlüssel.' },
  ],
  formeln: [
    {
      name: 'Verschlüsseln',
      formel: 'c = (m + k) mod 26',
      zeichen: [
        ['m', 'Klartextbuchstabe als Zahl: A = 0, B = 1, bis Z = 25'],
        ['c', 'Geheimtextbuchstabe als Zahl'],
        ['k', 'Verschiebung'],
      ],
    },
    {
      name: 'Entschlüsseln',
      formel: 'm = (c - k) mod 26',
      zeichen: [
        ['c', 'Geheimtextbuchstabe als Zahl'],
        ['m', 'Klartextbuchstabe als Zahl'],
        ['k', 'dieselbe Verschiebung wie beim Verschlüsseln'],
      ],
      gilt: 'Mit mod ist der Rest von 0 bis 25 gemeint, auch wenn $c - k$ negativ ist.',
    },
    {
      name: 'Zweimal verschlüsseln',
      formel: '((m + a) + b) mod 26 = (m + (a + b)) mod 26',
      zeichen: [
        ['m', 'Klartextbuchstabe als Zahl'],
        ['a', 'erste Verschiebung'],
        ['b', 'zweite Verschiebung'],
      ],
      gilt: 'Zwei Verschiebungen sind also nur eine andere Verschiebung. Doppelt hält hier nicht besser.',
    },
  ],
  beispiel: {
    titel: '„ZANGE“ mit Verschiebung 5',
    bloecke: [
      tabelle(
        ['Klar', 'Zahl', 'plus 5', 'mod 26', 'Geheim'],
        [
          ['Z', '25', '30', '4', 'E'],
          ['A', '0', '5', '5', 'F'],
          ['N', '13', '18', '18', 'S'],
          ['G', '6', '11', '11', 'L'],
          ['E', '4', '9', '9', 'J'],
        ],
      ),
      text('Interessant ist nur das Z, dort läuft die Zahl über:'),
      mathe('(25 + 5) mod 26 = 30 mod 26 = 4'),
      text('Zurück geht es mit Minus. Das Ergebnis ist negativ, der Rest trotzdem positiv:'),
      mathe('(4 - 5) mod 26 = 25'),
    ],
  },
  mehr: [
    {
      titel: 'Wie sicher ist das?',
      bloecke: [
        klappe('Verrät einen Angriff: Caesar brechen', [
          text('Es gibt 26 Schlüssel, und $k = 0$ ändert nichts. Bleiben 25, die man alle probieren kann. Nur ein Ergebnis ist lesbar.'),
          text('Noch schneller geht es über den häufigsten Buchstaben. In längeren deutschen Texten ist das fast immer E, also Zahl 4. Steht im Geheimtext am häufigsten $c$, dann ist vermutlich:'),
          mathe('k = (c - 4) mod 26'),
        ]),
      ],
    },
  ],
  fehler: [
    'In Java und JavaScript ist `-1 % 26` gleich `-1` und nicht 25. Abhilfe in Java: `Math.floorMod(-1, 26)`. In JavaScript: `((x % 26) + 26) % 26`.',
    'Das A ist die 0, nicht die 1. Wer bei 1 anfängt, liegt am Ende um eine Stelle daneben.',
    'Auf Papier nur A bis Z verschlüsseln. Umlaute vorher in AE, OE, UE und SS umschreiben.',
  ],
  fragen: [
    { frage: 'Verschlüssele K (Zahl 10) mit $k = 20$.', antwort: '$(10 + 20) mod 26 = 4$, also E.' },
    {
      frage: 'Ein Text wird erst mit 15 und dann mit 11 verschoben. Was kommt heraus?',
      antwort: '$(15 + 11) mod 26 = 0$. Es kommt der unveränderte Klartext heraus.',
    },
    {
      frage: 'Welche Verschiebung ist zum Ver- und Entschlüsseln gleich?',
      antwort: '13, denn $(13 + 13) mod 26 = 0$. Das Verfahren heißt dann ROT13. Auch $k = 0$ erfüllt die Bedingung, ändert aber nichts.',
    },
  ],
};

export default thema;
