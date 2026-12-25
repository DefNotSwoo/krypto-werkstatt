import { liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Wie lange braucht ein Angreifer, bis er richtig rät? Darauf gibt es nicht eine Antwort, sondern mehrere: im schlimmsten Fall, im Durchschnitt und mit etwas Glück beim ersten Versuch.',
    ),
    text(
      'Bei zufälligen Schlüsseln liegen diese Zahlen nah beieinander. Sobald manche Schlüssel beliebter sind als andere, klaffen sie weit auseinander. Dann führt die Entropie allein in die Irre.',
    ),
  ],
  begriffe: [
    { wort: 'Schlimmster Fall', englisch: 'worst case', text: 'Der richtige Schlüssel kommt als letzter dran.' },
    { wort: 'Beste Reihenfolge', text: 'Der Angreifer probiert die wahrscheinlichsten Schlüssel zuerst.' },
    {
      wort: 'Min-Entropie',
      englisch: 'min-entropy',
      text: 'Information des **wahrscheinlichsten** Ergebnisses. Sie sagt, wie gut der erste Versuch steht.',
    },
  ],
  formeln: [
    {
      name: 'Gleich wahrscheinliche Schlüssel',
      formel: ['V_{max} = N', 'V_{mittel} = frac{N + 1}{2}'],
      zeichen: [
        ['V', 'Anzahl der Versuche'],
        ['max', 'im schlimmsten Fall'],
        ['mittel', 'im Durchschnitt'],
        ['N', 'Anzahl der Schlüssel'],
      ],
      gilt: 'Bei $N = 2^n$ sind das fast genau $2^n$ und $2^{n-1}$.',
    },
    {
      name: 'Ungleich wahrscheinliche Schlüssel',
      formel: 'V_{mittel} = sum_{i=1}^{N} i · p_i',
      zeichen: [
        ['V', 'Anzahl der Versuche'],
        ['mittel', 'im Durchschnitt, bei bester Reihenfolge'],
        ['i', 'Platz in der Reihenfolge'],
        ['N', 'Anzahl der Schlüssel'],
        ['p', 'Wahrscheinlichkeiten, absteigend sortiert'],
      ],
      gilt: 'Das ist einfach der Erwartungswert der Platznummer.',
    },
    {
      name: 'Min-Entropie',
      formel: 'H_{min} = log_2 (frac{1}{p_{max}})',
      zeichen: [
        ['H', 'Entropie in Bit'],
        ['min', 'Kennzeichen für die Min-Entropie'],
        ['p', 'Wahrscheinlichkeit'],
        ['max', 'des häufigsten Schlüssels'],
        ['log', 'Logarithmus zur Basis 2'],
      ],
      gilt: 'Sie ist nie größer als die gewöhnliche Entropie. Beide sind genau bei Gleichverteilung gleich.',
    },
  ],
  beispiel: {
    titel: 'PINs mit einem Favoriten',
    bloecke: [
      text('Angenommen, jeder Zehnte nimmt 1234. Die übrigen 9999 PINs sind gleich beliebt. Drei Fragen, drei Antworten:'),
      tabelle(
        ['Maß', 'Wert', 'Was es bedeutet'],
        [
          ['Entropie', '12,43 Bit', 'fast so viel wie bei Gleichverteilung mit 13,29 Bit'],
          ['Min-Entropie', '3,32 Bit', 'Der erste Versuch trifft mit 10 %.'],
          ['Versuche im Durchschnitt', '4501', 'die Hälfte wäre 5000,5'],
        ],
      ),
      text('Nachgerechnet:'),
      mathe('H = 0,1 · log_2(10) + 0,9 · log_2(9999 / 0,9) ≈ 12,43'),
      mathe('H_{min} = log_2(10) ≈ 3,32'),
      mathe('V_{mittel} = 0,1 · 1 + 0,9 · frac{2 + 10000}{2} = 4501'),
      text('Für einen Geldautomaten mit drei Versuchen zählt fast nur die Min-Entropie. Die Entropie von 12,43 Bit klingt gut und beruhigt an der falschen Stelle.'),
    ],
  },
  mehr: [
    {
      titel: 'Wenn der Zufall schief ist',
      bloecke: [
        text('Ein defekter Generator liefert 20 Bits, jedes davon mit 80 % eine Null. Die Entropie je Bit:'),
        mathe('0,2 · log_2(5) + 0,8 · log_2(1,25) ≈ 0,722'),
        text('Für alle 20 Bits zusammen also:'),
        mathe('20 · 0,7219 ≈ 14,44'),
        text('Die Min-Entropie ist viel kleiner. Der wahrscheinlichste Schlüssel besteht nur aus Nullen:'),
        mathe('20 · log_2(1,25) ≈ 6,44'),
        liste(
          'Im schlimmsten Fall bleiben $2^20$ Versuche, denn jeder Schlüssel kann vorkommen.',
          'Ein Angreifer probiert zuerst die mit wenigen Einsen und ist meist viel früher fertig.',
          'Aus der Entropie allein lässt sich die durchschnittliche Zahl der Versuche **nicht** genau ablesen. Die Faustregel $2^{H - 1}$ stimmt nur bei Gleichverteilung.',
        ),
      ],
    },
    {
      titel: 'Von Versuchen zu Zeit',
      bloecke: [
        text('Zum Umrechnen teilt man durch die Geschwindigkeit. Mit einer Milliarde Versuchen pro Sekunde:'),
        tabelle(
          ['Entropie bei Gleichverteilung', 'schlimmster Fall'],
          [
            ['8 Bit, etwa ein einzelnes Byte', 'sofort'],
            ['48 Bit, der Zustand von java.util.Random', 'gut 3 Tage'],
            ['64 Bit', 'etwa 585 Jahre'],
            ['128 Bit', 'etwa 10 hoch 22 Jahre'],
          ],
        ),
        text('Wer tausend Rechner mietet, teilt alles durch tausend. 64 Bit reichen deshalb nicht, 128 Bit schon.'),
      ],
    },
  ],
  fehler: [
    'Entropie und durchschnittliche Zahl der Versuche gleichsetzen. Das klappt nur bei Gleichverteilung.',
    'Aus „der schlimmste Fall ist unverändert“ schließen, dass alles gut ist. Der Angreifer rät nicht in zufälliger Reihenfolge.',
    'Bei der Zeit durch 2 teilen, obwohl nach dem schlimmsten Fall gefragt ist, oder umgekehrt.',
  ],
  fragen: [
    {
      frage: 'Ein Schlüssel ist gleichverteilt aus 1023 Möglichkeiten. Wie viele Versuche braucht man im Durchschnitt?',
      antwort: '$frac{1023 + 1}{2} = 512$.',
    },
    {
      frage: 'Vier Schlüssel haben die Wahrscheinlichkeiten 0,7, 0,1, 0,1 und 0,1. Wie viele Versuche sind es im Durchschnitt?',
      antwort: '$1 · 0,7 + 2 · 0,1 + 3 · 0,1 + 4 · 0,1 = 1,6$. Bei Gleichverteilung wären es 2,5.',
    },
    {
      frage: 'Ein Schlüssel verliert durch einen Fehler 10 Bit Entropie und bleibt dabei gleichverteilt auf den übrigen. Was heißt das für den Angreifer?',
      antwort: 'Er ist um den Faktor $2^10 = 1024$ schneller, im Durchschnitt und im schlimmsten Fall.',
    },
  ],
};

export default thema;
