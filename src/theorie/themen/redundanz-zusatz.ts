import { mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      '**Zusatz.** Diese Systeme kommen in Übungen und alten Klausuren vor, auf den vorliegenden Folien aber nicht. Die Erklärungen sind deshalb eigenes Material.',
    ),
    text(
      'Alle Varianten beantworten dieselbe Frage: Wie viele der Teile müssen noch leben? Und läuft die Reserve schon mit, oder wartet sie frisch im Schrank?',
    ),
  ],
  begriffe: [
    { wort: 'Statische Redundanz', text: 'Alle Teile arbeiten die ganze Zeit mit, ein Fehler wird überstimmt oder überdeckt. Beispiel: TMR.' },
    { wort: 'Dynamische Redundanz', text: 'Die Reserve wird erst **nach** einem erkannten Fehler zugeschaltet. Beispiel: Notstromaggregat.' },
    { wort: 'Standby-System', text: 'Ein Teil arbeitet, die anderen warten ausgeschaltet. Im Modell altern wartende Teile nicht.' },
    { wort: 'Duplex-Simplex', text: 'Zwei Teile laufen gleichzeitig. Fällt eins aus, wird es abgeschaltet, und das andere macht allein weiter.' },
    { wort: 'Coverage', text: 'Wahrscheinlichkeit $c$, dass ein Fehler richtig erkannt und das Umschalten gelingt.' },
    { wort: 'k-aus-n-System', text: 'Von $n$ gleichen Teilen müssen mindestens $k$ funktionieren.' },
  ],
  formeln: [
    {
      name: 'k aus n',
      formel: 'R_{System} = sum_{i=k}^{n} binom{n}{i} · R^i · (1 - R)^{n - i}',
      zeichen: [
        ['R', 'Überlebenswahrscheinlichkeit eines Teils'],
        ['System', 'Kennzeichen für das ganze System'],
        ['i', 'Anzahl der heilen Teile'],
        ['k', 'so viele müssen mindestens heil sein'],
        ['n', 'Anzahl aller Teile'],
      ],
      gilt: 'Gleiche, unabhängige Teile. Der Binomialkoeffizient zählt, welche Teile es sein können. Mit $k = n$ ist es ein Seriensystem, mit $k = 1$ ein Parallelsystem, mit 2 aus 3 ist es TMR.',
    },
    {
      name: 'Duplex-Simplex',
      formel: ['R_{DS} = R^2 + 2 · c · R · (1 - R)', '"MTTF"_{DS} = frac{3}{2 · λ}'],
      zeichen: [
        ['R', 'Überlebenswahrscheinlichkeit eines Teils'],
        ['DS', 'Kennzeichen für Duplex-Simplex'],
        ['c', 'Coverage'],
        ['λ', 'Ausfallrate eines Teils'],
      ],
      gilt: 'Vergleicher und Umschalter sind perfekt, sonst mit ihren Werten malnehmen. Die zweite Zeile gilt für $c = 1$.',
    },
    {
      name: 'Standby mit n Teilen',
      formel: 'R_{Standby} = e^{-λ · t} · sum_{i=0}^{n-1} frac{(c · λ · t)^i}{i!}',
      zeichen: [
        ['R', 'Überlebenswahrscheinlichkeit'],
        ['Standby', 'Kennzeichen für das ganze System'],
        ['e', 'Eulersche Zahl'],
        ['λ', 'Ausfallrate eines laufenden Teils'],
        ['t', 'Zeit'],
        ['i', 'Anzahl der bisherigen Ausfälle'],
        ['n', 'Anzahl der Teile, das laufende mitgezählt'],
        ['c', 'Coverage'],
      ],
      gilt: 'Wartende Teile fallen nicht aus. Bei $n = 2$ und $c = 1$ bleibt $e^{-λ · t} · (1 + λ · t)$. Für $c = 1$ ist die MTTF $frac{n}{λ}$.',
    },
  ],
  beispiel: {
    titel: 'Vier Systeme im Vergleich',
    bloecke: [
      text('Alle benutzen dieselben Module mit $λ · t = 0,1$, also $R = exp(-0,1) ≈ 0,9048$. Umschalten und Vergleichen klappen immer:'),
      tabelle(
        ['System', 'Module', 'Überleben', 'MTTF in Vielfachen von 1/λ'],
        [
          ['einzeln', '1', '0,9048', '1'],
          ['TMR', '3', '0,9746', '0,833'],
          ['Duplex-Simplex', '2', '0,9909', '1,5'],
          ['Standby', '2', '0,9953', '2'],
        ],
      ),
      text('Zwei Module mit Umschaltung schlagen drei mit Abstimmung. Der Haken: Bei zwei verschiedenen Ergebnissen muss man **wissen**, welches falsch ist. TMR findet das durch die Mehrheit von selbst heraus.'),
      text('Wie viel an der Erkennung hängt, zeigt $c = 0,8$ statt 1 bei Duplex-Simplex:'),
      mathe('0,9048^2 + 2 · 0,8 · 0,9048 · (1 - 0,9048) ≈ 0,9565'),
      text('Das Risiko steigt von 0,9 % auf über 4 %, obwohl kein Bauteil schlechter geworden ist.'),
    ],
  },
  mehr: [
    {
      titel: 'Festplatten im Verbund',
      bloecke: [
        text('Ein RAID ist ein schönes Beispiel für k aus n. Fünf Platten, eine darf ausfallen, jede überlebt das Jahr mit 0,95. Es müssen also 4 aus 5 heil bleiben:'),
        mathe('0,95^5 + 5 · 0,95^4 · 0,05 ≈ 0,977'),
        text('Ohne jede Reserve, wenn alle fünf nötig sind, wäre es viel weniger:'),
        mathe('0,95^5 ≈ 0,774'),
        text('Eine Sicherungskopie ersetzt das trotzdem nicht. Gelöschte oder verschlüsselte Dateien verschwinden auf allen Platten gleichzeitig.'),
      ],
    },
    {
      titel: 'Ist Duplex-Simplex auf lange Sicht besser?',
      bloecke: [
        text('Mit $c = 1$ immer, und zwar zu jedem Zeitpunkt. Aus der Formel wird $2 · R - R^2$, und das ist nie kleiner als $R$:'),
        mathe('2 · R - R^2 - R = R · (1 - R) ≥ 0'),
        text('Auch die mittlere Lebensdauer ist größer, $frac{3}{2 · λ}$ gegen $frac{1}{λ}$. Anders als bei TMR gibt es hier keinen Schnittpunkt.'),
        text('Mit schlechter Erkennung kippt das Ergebnis. Bei $c$ unter 0,5 ist ein einzelnes Modul zu jeder Zeit besser.'),
      ],
    },
  ],
  fehler: [
    'Beim Standby die wartenden Teile mitaltern lassen. Dann rechnet man versehentlich ein Parallelsystem.',
    'k aus n falsch herum lesen. „Verträgt einen Ausfall bei 5“ heißt **4** aus 5.',
    'Die Coverage vergessen, wenn sie in der Aufgabe steht. Sie gehört nur an die Fälle, in denen umgeschaltet wird.',
    'Statische und dynamische Redundanz verwechseln: Beim Duplex laufen zwar beide mit, aber nach dem Fehler wird umgeschaltet.',
  ],
  fragen: [
    {
      frage: 'Zwei Pumpen laufen parallel, eine genügt. Jede überlebt mit 0,9. Wie groß ist die Überlebenswahrscheinlichkeit?',
      antwort: '1 aus 2: $1 - (1 - 0,9)^2 = 0,99$. Beide müssten ausfallen.',
    },
    {
      frage: 'Ein Standby-System aus zwei Teilen mit $c = 1$ soll bei $λ · t = 0,2$ laufen. Wie groß ist $R$?',
      antwort: '$exp(-0,2) · (1 + 0,2) ≈ 0,982$.',
    },
    {
      frage: 'Notstrom im Krankenhaus: statisch oder dynamisch? Was ist hier die Coverage?',
      antwort: 'Dynamisch, denn das Aggregat springt erst bei Stromausfall an. Die Coverage ist die Wahrscheinlichkeit, dass der Ausfall erkannt wird **und** der Motor startet. Deshalb wird er regelmäßig getestet.',
    },
  ],
};

export default thema;
