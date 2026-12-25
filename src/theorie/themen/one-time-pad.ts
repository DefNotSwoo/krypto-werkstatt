import { klappe, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Das One-Time-Pad ist so sicher, wie Verschlüsselung überhaupt sein kann, und das lässt sich ohne jede Annahme beweisen. Auch ein Rechner mit unbegrenzter Zeit kommt nicht weiter.',
    ),
    text(
      'Stell dir vor, jemand legt dir einen verschlossenen Brief hin und sagt: „Darin steht irgendein Satz mit 20 Zeichen.“ Mehr verrät der Geheimtext nicht. Der Preis dafür ist ein Schlüssel, der so lang ist wie die Nachricht selbst.',
    ),
  ],
  begriffe: [
    { wort: 'Perfekte Sicherheit', englisch: 'perfect secrecy', text: 'Der Geheimtext ändert nichts daran, für wie wahrscheinlich man eine Nachricht hält.' },
    { wort: 'Pad', text: 'Der Schlüssel. Früher war das ein Block mit Zufallszahlen, von dem jedes Blatt nach Gebrauch verbrannt wurde.' },
    { wort: 'Schlüsselverteilung', englisch: 'key distribution', text: 'Das eigentliche Problem: Der lange Schlüssel muss vorher sicher zur anderen Person kommen.' },
  ],
  formeln: [
    {
      name: 'Verschlüsseln und Entschlüsseln',
      formel: ['c = m ⊕ k', 'm = c ⊕ k'],
      zeichen: [
        ['m', 'Klartext mit L Bits'],
        ['k', 'Schlüssel mit L Bits'],
        ['c', 'Geheimtext mit L Bits'],
      ],
      gilt: '**Alle** Bedingungen: $k$ ist gleichverteilt zufällig, mindestens so lang wie $m$, wird nur einmal benutzt und bleibt geheim.',
    },
    {
      name: 'Zu jedem Klartext gibt es einen Schlüssel',
      formel: 'k = m ⊕ c',
      zeichen: [
        ['k', 'der Schlüssel, der gerade diesen Klartext ergibt'],
        ['m', 'ein beliebiger Klartext passender Länge'],
        ['c', 'der abgefangene Geheimtext'],
      ],
      gilt: 'Es ist immer genau einer. Alle Klartexte sind also gleich gut möglich.',
    },
    {
      name: 'Perfekte Sicherheit',
      formel: 'P(M = m | C = c) = P(M = m)',
      zeichen: [
        ['P', 'Wahrscheinlichkeit'],
        ['M', 'die Nachricht als Zufallsgröße'],
        ['C', 'der Geheimtext als Zufallsgröße'],
        ['m', 'ein bestimmter Klartext'],
        ['c', 'der gesehene Geheimtext'],
      ],
      gilt: 'Der Strich bedeutet „wenn man schon weiß, dass“. In Worten: Den Geheimtext zu kennen, bringt nichts.',
    },
    {
      name: 'Dasselbe mit Entropie',
      formel: ['H(M | C) = H(M)', 'H(K) ≥ H(M)'],
      zeichen: [
        ['H', 'Entropie, also die Ungewissheit in Bit. Mehr dazu in Woche 4.'],
        ['M', 'die Nachricht als Zufallsgröße'],
        ['C', 'der Geheimtext als Zufallsgröße'],
        ['K', 'der Schlüssel als Zufallsgröße'],
      ],
      gilt: 'Die zweite Zeile folgt aus der ersten, das hat Claude Shannon 1949 bewiesen. Um $n$ beliebige Bits perfekt zu schützen, braucht man also mindestens $n$ Bits Schlüssel. Bessere Ideen ändern daran nichts.',
    },
  ],
  beispiel: {
    titel: 'Ein Geheimtext, zwei Wahrheiten',
    bloecke: [
      text('Die Nachricht ist 10110, das Pad 01101:'),
      mathe('10110_2 ⊕ 01101_2 = 11011_2'),
      text('Ein Angreifer sieht nur 11011. Er vermutet, die Nachricht war 00001, und findet auch dafür ein passendes Pad:'),
      mathe('00001_2 ⊕ 11011_2 = 11010_2'),
      text('Beide Pads sind gleich wahrscheinlich, nämlich mit $frac{1}{2^5} = frac{1}{32}$. Nichts spricht für die eine oder die andere Nachricht.'),
    ],
  },
  mehr: [
    {
      titel: 'Warum nicht alle es benutzen',
      bloecke: [
        liste(
          'Für 1 GB Daten braucht man 1 GB Schlüssel, und der muss vorher sicher übergeben werden.',
          'Beide Seiten müssen genau wissen, welche Stelle des Pads als Nächstes dran ist.',
          'Die Echtheit ist nicht geschützt: Wer ein Bit im Geheimtext umdreht, dreht dasselbe Bit im Klartext um.',
        ),
      ],
    },
    {
      titel: 'Was passiert beim zweiten Mal?',
      bloecke: [
        klappe('Verrät einen Angriff: zwei Nachrichten, ein Pad', [
          text('Verknüpft man die beiden Geheimtexte, hebt sich das Pad auf:'),
          mathe('c_1 ⊕ c_2 = (m_1 ⊕ k) ⊕ (m_2 ⊕ k) = m_1 ⊕ m_2'),
          text('Kein Schlüssel mehr, nur noch Text gegen Text. Jetzt rät man ein Wort aus der einen Nachricht. Passt es an einer Stelle, erscheint dort ein lesbares Stück der anderen. So hangelt man sich weiter.'),
        ]),
      ],
    },
    {
      titel: 'Vergleich mit einer normalen Chiffre',
      bloecke: [
        tabelle(
          ['', 'One-Time-Pad', 'AES'],
          [
            ['Sicherheit', 'bewiesen', 'gut untersucht, kein praktischer Angriff bekannt'],
            ['Schlüssel', 'so lang wie alle Nachrichten zusammen', '128 bis 256 Bit'],
            ['Wiederverwendung', 'verboten', 'erlaubt, mit der richtigen Betriebsart'],
            ['unbegrenzte Rechenzeit', 'hilft nicht', 'würde helfen'],
          ],
        ),
      ],
    },
  ],
  fehler: [
    'Zufall aus `Math.random` oder `java.util.Random` macht noch kein One-Time-Pad. Der Schlüssel muss wirklich unvorhersagbar sein.',
    'Perfekt sicher heißt nur vertraulich. Über Veränderungen sagt der Begriff nichts.',
    'Die Länge der Nachricht bleibt sichtbar. „Ja“ und „Nein“ lassen sich daran unterscheiden.',
  ],
  fragen: [
    {
      frage: 'Warum hilft Durchprobieren aller Schlüssel gegen ein One-Time-Pad nicht?',
      antwort: 'Man bekäme jeden möglichen Text dieser Länge genau einmal. Es gibt keinen Hinweis, welcher davon gemeint war.',
    },
    {
      frage: 'Wie lang muss der Schlüssel für 200 Bytes Nachricht mindestens sein, in Bit?',
      antwort: '$200 · 8 = 1600$ Bit.',
    },
    {
      frage: 'Ein Hersteller wirbt mit „One-Time-Pad mit 256-Bit-Schlüssel“ für beliebig lange Dateien. Was stimmt da nicht?',
      antwort: 'Für Dateien mit mehr als 256 Bit ist der Schlüssel zu kurz. Er muss gestreckt oder wiederholt werden, und dann ist es kein One-Time-Pad mehr.',
    },
  ],
};

export default thema;
