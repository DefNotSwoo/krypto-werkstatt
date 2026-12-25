import { klappe, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'XOR vergleicht zwei Bits: gleich ergibt 0, verschieden ergibt 1. Das ist wie ein Lichtschalter. Eine 1 im Schlüssel legt den Schalter um, eine 0 lässt ihn in Ruhe. Zweimal umlegen, und alles ist wie vorher.',
    ),
    text(
      'Genau deshalb steckt XOR in fast jeder Chiffre: Dieselbe Rechnung verschlüsselt und entschlüsselt. Ob das Ergebnis sicher ist, hängt allein davon ab, woher der Schlüssel kommt.',
    ),
  ],
  begriffe: [
    { wort: 'XOR', englisch: 'exclusive or', text: 'Entweder das eine oder das andere, aber nicht beides. Zeichen: $⊕$.' },
    { wort: 'Byte', text: '8 Bits, also eine Zahl von 0 bis 255. In Hex sind das genau zwei Ziffern.' },
    { wort: 'Hex', englisch: 'hexadecimal', text: 'Zahlen zur Basis 16 mit den Ziffern 0 bis 9 und A bis F. Eine Ziffer steht für 4 Bits.' },
    { wort: 'Schlüsselstrom', englisch: 'key stream', text: 'Eine Folge von Bytes, so lang wie die Nachricht, die mit ihr per XOR verknüpft wird.' },
  ],
  formeln: [
    {
      name: 'Rechenregeln',
      formel: ['a ⊕ a = 0', 'a ⊕ 0 = a', 'a ⊕ b = b ⊕ a', '(a ⊕ b) ⊕ c = a ⊕ (b ⊕ c)'],
      zeichen: [
        ['a', 'ein Bit oder eine Folge von Bits'],
        ['b', 'eine zweite, gleich lange Folge'],
        ['c', 'eine dritte, gleich lange Folge'],
      ],
      gilt: 'Reihenfolge und Klammern sind egal. Das ist auch Addition modulo 2, Bit für Bit und ohne Übertrag.',
    },
    {
      name: 'Verschlüsseln und Entschlüsseln',
      formel: ['c_i = m_i ⊕ s_i', 'm_i = c_i ⊕ s_i'],
      zeichen: [
        ['m', 'Bytes des Klartexts'],
        ['c', 'Bytes des Geheimtexts'],
        ['s', 'Bytes des Schlüsselstroms'],
        ['i', 'Stelle in der Nachricht'],
      ],
      gilt: 'Der Strom fällt beim Entschlüsseln weg, denn $m_i ⊕ s_i ⊕ s_i = m_i ⊕ 0 = m_i$.',
    },
  ],
  beispiel: {
    titel: 'Der Buchstabe K',
    bloecke: [
      text('K hat in ASCII den Wert 75, in Hex 4B. Der Schlüssel ist das Byte 2A:'),
      tabelle(
        ['', 'Hex', 'Bits'],
        [
          ['Klartext K', '4B', '0 1 0 0 1 0 1 1'],
          ['Schlüssel', '2A', '0 0 1 0 1 0 1 0'],
          ['Geheimtext a', '61', '0 1 1 0 0 0 0 1'],
        ],
      ),
      mathe('"4B"_16 ⊕ "2A"_16 = "61"_16'),
      text('Noch einmal derselbe Schlüssel, und das K ist zurück:'),
      mathe('"61"_16 ⊕ "2A"_16 = "4B"_16'),
    ],
  },
  mehr: [
    {
      titel: 'Drei Quellen für den Schlüsselstrom',
      bloecke: [
        liste(
          '**Ein kurzer Schlüssel, immer wiederholt:** leicht zu bauen, leicht zu brechen.',
          '**Echter Zufall, so lang wie die Nachricht:** das One-Time-Pad, beweisbar sicher, aber unhandlich.',
          '**Ein kurzer Schlüssel, aus dem eine Chiffre einen langen Strom berechnet:** der Weg in der Praxis, zum Beispiel AES im CTR-Modus.',
        ),
        klappe('Verrät einen Angriff: ein einziges Byte als Schlüssel', [
          text(
            'Ein Byte kann nur $2^8 = 256$ Werte haben. Man probiert alle und schaut, welcher Klartext nach Sprache aussieht. Ein Programm bewertet dazu Buchstaben, Leerzeichen und unlesbare Zeichen.',
          ),
        ]),
      ],
    },
  ],
  fehler: [
    '`^` bedeutet in Java und JavaScript XOR, nicht „hoch“. `2 ^ 3` ist dort 1 und nicht 8.',
    'Ein Byte ist in Java vorzeichenbehaftet und reicht von −128 bis 127. Vor dem Anzeigen `b & 0xff` rechnen.',
    'XOR von Text ergibt oft unlesbare Zeichen. Das Ergebnis deshalb als Hex speichern, nicht als Text.',
  ],
  fragen: [
    { frage: 'Was ist $1100_2 ⊕ 1010_2$?', antwort: '$1100_2 ⊕ 1010_2 = 0110_2$. Nur die beiden mittleren Stellen sind verschieden.' },
    {
      frage: 'Du kennst ein Byte Klartext und das passende Byte Geheimtext. Was kannst du berechnen?',
      antwort: 'Das Byte des Schlüsselstroms an dieser Stelle, denn $m_i ⊕ c_i = s_i$.',
    },
    {
      frage: 'Warum nimmt man XOR und nicht UND?',
      antwort: 'UND lässt sich nicht umkehren. Ist das Schlüsselbit 0, kommt immer 0 heraus, und das Klartextbit ist verloren.',
    },
  ],
};

export default thema;
