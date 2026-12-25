import { klappe, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Vigenère benutzt mehrere Caesar-Verschiebungen reihum. Ein Schlüsselwort gibt vor, welche gerade dran ist. Derselbe Klartextbuchstabe wird dadurch mal zu diesem, mal zu jenem Geheimbuchstaben.',
    ),
    text(
      'Jahrhundertelang galt das Verfahren als unknackbar. Seine Schwäche ist die Wiederholung. Ohne Wiederholung und mit echtem Zufall wird daraus das One-Time-Pad, das beweisbar sicher ist.',
    ),
  ],
  begriffe: [
    { wort: 'Polyalphabetisch', text: 'Es gelten mehrere Ersetzungstabellen im Wechsel.' },
    { wort: 'Periode', text: 'Länge $n$ des Schlüsselworts. Nach $n$ Buchstaben geht es von vorn los.' },
    {
      wort: 'Koinzidenzindex',
      englisch: 'index of coincidence',
      text: 'Wahrscheinlichkeit, dass zwei zufällig gezogene Buchstaben eines Textes gleich sind.',
    },
    { wort: 'One-Time-Pad', text: 'Ein zufälliger Schlüssel, so lang wie die Nachricht, der nur ein einziges Mal benutzt wird.' },
  ],
  formeln: [
    {
      name: 'Verschlüsseln und Entschlüsseln',
      formel: ['c_i = (m_i + k_{i mod n}) mod 26', 'm_i = (c_i - k_{i mod n}) mod 26'],
      zeichen: [
        ['i', 'Stelle im Text, gezählt ab 0'],
        ['m', 'Klartextbuchstaben als Zahlen, A = 0'],
        ['c', 'Geheimtextbuchstaben als Zahlen'],
        ['k', 'Buchstaben des Schlüsselworts als Zahlen'],
        ['n', 'Länge des Schlüsselworts'],
      ],
      gilt: '$i mod n$ sorgt dafür, dass das Schlüsselwort immer wieder von vorn beginnt.',
    },
    {
      name: 'Anzahl der Schlüssel',
      formel: 'S = 26^n',
      zeichen: [
        ['S', 'Anzahl der Schlüsselwörter'],
        ['n', 'Länge des Schlüsselworts'],
      ],
      gilt: 'Jede Folge aus Buchstaben ist erlaubt, nicht nur echte Wörter.',
    },
    {
      name: 'Koinzidenzindex',
      formel: 'IC = frac{sum_{x=A}^{Z} n_x · (n_x - 1)}{N · (N - 1)}',
      zeichen: [
        ['IC', 'der Koinzidenzindex'],
        ['x', 'läuft über alle Buchstaben von A bis Z'],
        ['A', 'erster Buchstabe'],
        ['Z', 'letzter Buchstabe'],
        ['n', 'wie oft der Buchstabe vorkommt'],
        ['N', 'Länge des Textes'],
      ],
      gilt: 'Deutscher Text liegt bei etwa 0,076. Völlig zufällige Buchstaben liegen bei $frac{1}{26} ≈ 0,038$.',
    },
  ],
  beispiel: {
    titel: '„LAMPE“ mit Schlüsselwort ROT',
    bloecke: [
      tabelle(
        ['Klar', 'L = 11', 'A = 0', 'M = 12', 'P = 15', 'E = 4'],
        [
          ['Schlüssel', 'R = 17', 'O = 14', 'T = 19', 'R = 17', 'O = 14'],
          ['Summe', '28', '14', '31', '32', '18'],
          ['mod 26', '2 = C', '14 = O', '5 = F', '6 = G', '18 = S'],
        ],
      ),
      text('Geheim steht da „COFGS“. Nach drei Buchstaben beginnt das Schlüsselwort von vorn.'),
      text('Der Koinzidenzindex von „ANANAS“, mit 3-mal A, 2-mal N und 1-mal S:'),
      mathe('IC = frac{3 · 2 + 2 · 1 + 1 · 0}{6 · 5} = frac{8}{30} ≈ 0,27'),
      text('So kurze Texte sagen wenig aus, der Wert ist hier viel zu hoch. Verlässlich wird er ab etwa hundert Buchstaben.'),
    ],
  },
  mehr: [
    {
      titel: 'Vom Schlüsselwort zum One-Time-Pad',
      bloecke: [
        text('Perfekt sicher wird das Verfahren, wenn **alle** Bedingungen erfüllt sind:'),
        liste(
          'Der Schlüssel ist mindestens so lang wie die Nachricht.',
          'Er ist völlig zufällig, also kein Wort und kein Buchtext.',
          'Er wird nie wieder benutzt.',
          'Er bleibt geheim.',
        ),
        text(
          'Dann passt zu jedem Geheimtext **jeder** Klartext gleicher Länge mit genau einem Schlüssel. Auch ein unendlich schneller Rechner kann nicht entscheiden, welcher der richtige ist. Der Preis: Man muss vorher genauso viel Schlüssel sicher austauschen, wie man später schreiben will.',
        ),
      ],
    },
    {
      titel: 'Wie sicher ist ein kurzes Schlüsselwort?',
      bloecke: [
        klappe('Verrät einen Angriff: erst die Länge, dann der Schlüssel', [
          liste(
            '**Länge finden:** Für jede vermutete Länge $n$ nimmt man nur jeden $n$-ten Buchstaben und berechnet den Koinzidenzindex. Bei der richtigen Länge springt er Richtung 0,076.',
            '**Alternative nach Kasiski:** Wiederholte Buchstabenfolgen suchen. Ihre Abstände sind oft Vielfache der Länge.',
            '**Schlüssel finden:** Jede Spalte ist jetzt ein einfacher Caesar und wird einzeln gelöst.',
            '**Falle:** Auch Vielfache der Länge fallen auf. Bei Länge 4 sehen 8 und 12 ebenfalls gut aus.',
          ),
          text('Aus $26^n$ Möglichkeiten werden so nur noch $26 · n$ Versuche.'),
        ]),
      ],
    },
  ],
  fehler: [
    'Ein One-Time-Pad ist nur mit **allen** Bedingungen sicher. Zweimal benutzt ist es keins mehr.',
    'Das Schlüsselwort rückt in vielen Beschreibungen nur bei Buchstaben weiter, nicht bei Leerzeichen. Vor dem Rechnen klären.',
    '$26^n$ zählt alle Buchstabenfolgen. Wer ein echtes Wort als Schlüssel nimmt, benutzt nur einen winzigen Teil davon.',
  ],
  fragen: [
    { frage: 'Wie viele Schlüsselwörter mit genau 3 Buchstaben gibt es?', antwort: '$26^3 = 17576$.' },
    {
      frage: 'Was ist Vigenère mit einem Schlüsselwort der Länge 1?',
      antwort: 'Ein gewöhnlicher Caesar, denn für jeden Buchstaben gilt dieselbe Verschiebung.',
    },
    {
      frage: 'Jemand nimmt als One-Time-Pad den Text eines Romans. Warum ist das nicht perfekt sicher?',
      antwort:
        'Romantext ist nicht zufällig. Wie jede Sprache hat er häufige Buchstaben und Wörter, und dieses Muster lässt sich ausnutzen. Außerdem könnte der Angreifer einfach bekannte Bücher ausprobieren.',
    },
  ],
};

export default thema;
