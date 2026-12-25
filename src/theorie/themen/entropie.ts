import { liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Information ist Überraschung. „Morgen geht die Sonne auf“ sagt dir nichts Neues. „Morgen fällt die Klausur aus“ schon. Je unwahrscheinlicher eine Nachricht, desto mehr Information steckt darin.',
    ),
    text(
      'Entropie ist die durchschnittliche Überraschung und damit ein Maß für Ungewissheit. Für einen Schlüssel ist das entscheidend: Es zählt nicht, wie lang er ist, sondern wie viel ein Angreifer nicht weiß.',
    ),
  ],
  begriffe: [
    { wort: 'Bit', text: 'Hier eine Maßeinheit: die Information einer Frage, deren Antwort Ja und Nein gleich wahrscheinlich ist.' },
    { wort: 'Informationsgehalt', englisch: 'information', text: 'Überraschung eines einzelnen Ergebnisses.' },
    { wort: 'Entropie', englisch: 'entropy', text: 'Erwartungswert des Informationsgehalts über alle Ergebnisse.' },
    { wort: 'Logarithmus zur Basis 2', text: '$log_2(x)$ ist die Zahl, mit der man 2 potenzieren muss, um $x$ zu bekommen. Beispiel: $log_2(8) = 3$.' },
  ],
  formeln: [
    {
      name: 'Informationsgehalt',
      formel: 'I(p) = log_2 (frac{1}{p})',
      zeichen: [
        ['I', 'Information in Bit'],
        ['p', 'Wahrscheinlichkeit des Ergebnisses'],
        ['log', 'Logarithmus zur Basis 2'],
      ],
      gilt: 'Halb so wahrscheinlich bedeutet ein Bit mehr. Ein sicheres Ergebnis hat 0 Bit.',
    },
    {
      name: 'Entropie',
      formel: 'H = sum_{i=1}^{n} p_i · log_2 (frac{1}{p_i})',
      zeichen: [
        ['H', 'Entropie in Bit'],
        ['i', 'Nummer des Ergebnisses'],
        ['n', 'Anzahl der möglichen Ergebnisse'],
        ['p', 'Wahrscheinlichkeiten, zusammen 1'],
        ['log', 'Logarithmus zur Basis 2'],
      ],
      gilt: 'Ergebnisse mit Wahrscheinlichkeit 0 lässt man weg.',
    },
    {
      name: 'Größte und kleinste Entropie',
      formel: '0 ≤ H ≤ log_2(n)',
      zeichen: [
        ['H', 'Entropie'],
        ['n', 'Anzahl der möglichen Ergebnisse'],
        ['log', 'Logarithmus zur Basis 2'],
      ],
      gilt: 'Den größten Wert gibt es genau bei Gleichverteilung, den kleinsten, wenn das Ergebnis feststeht.',
    },
    {
      name: 'Unabhängige Teile',
      formel: 'H(X, Y) = H(X) + H(Y)',
      zeichen: [
        ['H', 'Entropie'],
        ['X', 'erste Zufallsgröße'],
        ['Y', 'zweite Zufallsgröße'],
      ],
      gilt: 'Nur wenn X und Y nichts miteinander zu tun haben. Sonst ist die gemeinsame Entropie kleiner.',
    },
  ],
  beispiel: {
    titel: 'Was gibt es in der Kantine?',
    bloecke: [
      text('An jedem zweiten Tag gibt es Nudeln. Sonst gleich oft Suppe, Pizza oder Auflauf:'),
      tabelle(
        ['Essen', 'Wahrscheinlichkeit', 'Information in Bit'],
        [
          ['Nudeln', '1/2', '1'],
          ['Suppe', '1/6', '2,585'],
          ['Pizza', '1/6', '2,585'],
          ['Auflauf', '1/6', '2,585'],
        ],
      ),
      mathe('H = frac{1}{2} · 1 + 3 · frac{1}{6} · log_2(6) ≈ 1,79'),
      text('Wären alle vier gleich wahrscheinlich, käme mehr heraus, nämlich $log_2(4) = 2$. Die Vorliebe für Nudeln macht den Speiseplan vorhersagbarer.'),
      text('Anders gelesen: Wer mit Ja-Nein-Fragen herausfinden will, was es gibt, braucht im Durchschnitt mindestens 1,79 Fragen. Fragt man zuerst „Nudeln?“, kommt man nah heran.'),
    ],
  },
  mehr: [
    {
      titel: 'Entropie von Schlüsseln',
      bloecke: [
        tabelle(
          ['Schlüssel', 'Länge', 'Entropie'],
          [
            ['16 Bytes aus einem sicheren Generator', '128 Bit', '128 Bit'],
            ['ein Wort aus einer Liste mit 65 536 Wörtern', 'etwa 60 Bit', '16 Bit'],
            ['128 Bit, berechnet aus einem Startwert mit 32 Bit', '128 Bit', 'höchstens 32 Bit'],
          ],
        ),
        text('Die dritte Zeile ist eine beliebte Falle: Rechnen erzeugt keine Entropie. Aus einem Startwert mit 32 Bit wird nie mehr als 32 Bit Ungewissheit, egal wie lang und wirr das Ergebnis aussieht.'),
      ],
    },
    {
      titel: 'Fragen zählen',
      bloecke: [
        liste(
          'Mit $k$ Ja-Nein-Fragen lassen sich höchstens $2^k$ Fälle unterscheiden.',
          'Bei $n$ gleich wahrscheinlichen Fällen braucht man im schlimmsten Fall $⌈log_2(n)⌉$ Fragen. Man halbiert jedes Mal, was übrig ist.',
          'Bei 50 Karten sind das $⌈log_2(50)⌉ = 6$ Fragen, obwohl die Entropie nur etwa 5,64 Bit beträgt. Halbe Fragen gibt es nicht.',
        ),
      ],
    },
  ],
  fehler: [
    'Entropie gehört zu einer **Verteilung**, nicht zu einem fertigen Wert. „Dieses Passwort hat 40 Bit“ meint immer die Art, wie es erzeugt wurde.',
    'Über falsche Fälle rechnen: Es zählen die möglichen Ergebnisse, nicht die Gewinnchancen einer Wette darauf.',
    'Den Zehnerlogarithmus benutzen. Mit dem Taschenrechner gilt $log_2(x) = frac{ln(x)}{ln(2)}$.',
    'Bei ungleichen Wahrscheinlichkeiten einfach $log_2(n)$ schreiben. Das ist dann nur die Obergrenze.',
  ],
  fragen: [
    {
      frage: 'Wie groß ist die Entropie beim Ziehen einer Karte aus 32 gut gemischten?',
      antwort: '$log_2(32) = 5$ Bit.',
    },
    {
      frage: 'Man verrät dir, dass die gezogene Karte rot ist. Wie groß ist sie jetzt?',
      antwort: 'Es bleiben 16 gleich wahrscheinliche Karten, also $log_2(16) = 4$ Bit. Der Hinweis war genau 1 Bit wert.',
    },
    {
      frage: 'Zwei verschiedene Kugeln werden nacheinander aus 10 gezogen, die Reihenfolge zählt. Wie groß ist die Entropie?',
      antwort: 'Es gibt $10 · 9 = 90$ gleich wahrscheinliche Paare, also $log_2(90) ≈ 6,49$ Bit. Wie viele Paare man selbst getippt hat, spielt dafür keine Rolle.',
    },
  ],
};

export default thema;
