import { klappe, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Ist der Schlüssel kürzer als die Nachricht, liegt es nahe, ihn einfach mehrmals hintereinander zu benutzen. Das ist Vigenère für Computer: Bytes statt Buchstaben, XOR statt Verschieben.',
    ),
    text(
      'Wie ein Tapetenmuster wiederholt sich dabei die Struktur in festem Abstand. Um solche Ähnlichkeiten zu messen, gibt es ein einfaches Werkzeug: den Hamming-Abstand.',
    ),
  ],
  begriffe: [
    { wort: 'Periode', text: 'Länge des Schlüssels in Bytes. In diesem Abstand kommt immer wieder dasselbe Schlüsselbyte.' },
    { wort: 'Hamming-Abstand', englisch: 'Hamming distance', text: 'Anzahl der Bits, in denen sich zwei gleich lange Folgen unterscheiden.' },
    { wort: 'Spalte', text: 'Alle Bytes, die mit demselben Schlüsselbyte verknüpft wurden.' },
  ],
  formeln: [
    {
      name: 'Verschlüsseln mit Wiederholung',
      formel: 'c_i = m_i ⊕ k_{i mod n}',
      zeichen: [
        ['m', 'Bytes des Klartexts'],
        ['c', 'Bytes des Geheimtexts'],
        ['k', 'Bytes des Schlüssels'],
        ['n', 'Länge des Schlüssels'],
        ['i', 'Stelle in der Nachricht, gezählt ab 0'],
      ],
    },
    {
      name: 'Hamming-Abstand',
      formel: 'd(a, b) = sum_{j=1}^{L} (a_j ⊕ b_j)',
      zeichen: [
        ['d', 'der Abstand'],
        ['a', 'Bits der ersten Folge'],
        ['b', 'Bits der zweiten Folge'],
        ['j', 'läuft über alle Bits'],
        ['L', 'Anzahl der Bits'],
      ],
      gilt: 'Jedes $a_j ⊕ b_j$ ist genau dann 1, wenn sich die Bits unterscheiden. Die Summe zählt also die Unterschiede.',
    },
    {
      name: 'Anzahl der Schlüssel',
      formel: 'S = 256^n = 2^{8 · n}',
      zeichen: [
        ['S', 'Anzahl der Schlüssel'],
        ['n', 'Länge des Schlüssels in Bytes'],
      ],
    },
  ],
  beispiel: {
    titel: '„NAGEL“ mit dem Schlüssel 42 07',
    bloecke: [
      tabelle(
        ['Zeichen', 'N', 'A', 'G', 'E', 'L'],
        [
          ['Klar', '4E', '41', '47', '45', '4C'],
          ['Schlüssel', '42', '07', '42', '07', '42'],
          ['Geheim', '0C', '46', '05', '42', '0E'],
        ],
      ),
      text('Nach zwei Bytes beginnt der Schlüssel von vorn. Der Hamming-Abstand der Zeichen O und E:'),
      mathe('"4F"_16 ⊕ "45"_16 = "0A"_16 = 1010_2'),
      text('Darin stehen zwei Einsen, der Abstand ist also 2. Bei zwei zufälligen Bytes wären es im Durchschnitt 4 von 8 Bits.'),
    ],
  },
  mehr: [
    {
      titel: 'Wie sicher ist das?',
      bloecke: [
        klappe('Verrät einen Angriff: die Wiederholung finden', [
          text('Man vergleicht den Geheimtext mit sich selbst, um $n$ Bytes verschoben. Trifft $n$ die Periode, steht überall derselbe Schlüssel übereinander und fällt weg:'),
          mathe('c_i ⊕ c_{i+n} = m_i ⊕ m_{i+n}'),
          text('Übrig bleibt Text gegen Text, und der ist sich viel ähnlicher als Zufall. Der Hamming-Abstand sinkt bei der richtigen Länge deutlich, oft von etwa 4 auf unter 3 Bits je Byte.'),
          liste(
            'Alle vermuteten Längen testen, die mit kleinem Abstand behalten. Auch Vielfache fallen auf.',
            'Den Geheimtext in Spalten teilen, eine je Schlüsselbyte.',
            'Jede Spalte einzeln lösen, mit nur 256 Versuchen.',
          ),
          text('Aus $256^n$ Möglichkeiten werden $256 · n$ Versuche.'),
        ]),
      ],
    },
  ],
  fehler: [
    'Ein langer Schlüssel macht den Angriff mühsamer, aber nicht unmöglich. Es zählt, wie oft er sich wiederholt.',
    'Der Hamming-Abstand zählt Bits, nicht Bytes. Zwei verschiedene Bytes können sich in 1 bis 8 Bits unterscheiden.',
    'Beim Vergleich verschiedener Längen durch die Anzahl der Bytes teilen, sonst gewinnt immer das kürzeste Stück.',
  ],
  fragen: [
    { frage: 'Welchen Hamming-Abstand haben $1011_2$ und $0010_2$?', antwort: '$1011_2 ⊕ 0010_2 = 1001_2$, also zwei Einsen und damit Abstand 2.' },
    {
      frage: 'Mit welchem Schlüsselbyte wird das Byte an Stelle 17 verknüpft, wenn der Schlüssel 5 Bytes lang ist?',
      antwort: '$17 mod 5 = 2$, also mit dem Byte an Stelle 2. Gezählt wird ab 0, es ist das dritte Byte.',
    },
    {
      frage: 'Wann ist wiederholtes XOR sicher?',
      antwort: 'Wenn sich nichts wiederholt: Der Schlüssel ist mindestens so lang wie die Nachricht, zufällig und wird nur einmal benutzt. Dann ist es ein One-Time-Pad.',
    },
  ],
};

export default thema;
