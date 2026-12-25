import { liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Wann genau ein Gerät kaputtgeht, weiß niemand. Wie wahrscheinlich es das nächste Jahr übersteht, lässt sich trotzdem berechnen. Dafür reicht im Normalbetrieb eine einzige Zahl: die Ausfallrate.',
    ),
    text(
      'Das Modell dahinter hat eine merkwürdige Eigenschaft: Das Gerät altert nicht. Ein fünf Jahre altes hat dieselbe Chance, den nächsten Tag zu überstehen, wie ein neues. Das passt gut zum flachen Teil der Badewannenkurve und nur dort.',
    ),
  ],
  begriffe: [
    { wort: 'Ausfallrate', englisch: 'failure rate', text: '$λ$, erwartete Ausfälle pro Stunde bei einem laufenden Gerät. Manchmal in **fit** angegeben: Ausfälle in einer Milliarde Stunden.' },
    { wort: 'Überlebenswahrscheinlichkeit', englisch: 'reliability', text: '$R(t)$: Wahrscheinlichkeit, von 0 bis $t$ **ohne Unterbrechung** zu funktionieren.' },
    { wort: 'MTTF', englisch: 'mean time to failure', text: 'Durchschnittliche Zeit bis zum Ausfall, wenn nicht repariert wird.' },
    { wort: 'MTTR', englisch: 'mean time to repair', text: 'Durchschnittliche Zeit, um einen Ausfall zu bemerken und zu beheben.' },
    { wort: 'Verfügbarkeit', englisch: 'availability', text: 'Anteil der Zeit, in der das System funktioniert. Reparaturen sind hier erlaubt.' },
    { wort: 'Seriensystem', text: 'Alle Teile müssen funktionieren, damit das Ganze funktioniert.' },
  ],
  formeln: [
    {
      name: 'Überleben und Ausfallen',
      formel: ['R(t) = e^{-λ · t}', 'F(t) = 1 - R(t)'],
      zeichen: [
        ['R', 'Überlebenswahrscheinlichkeit'],
        ['F', 'Wahrscheinlichkeit, bis zum Zeitpunkt t ausgefallen zu sein'],
        ['e', 'Eulersche Zahl, etwa 2,718'],
        ['λ', 'Ausfallrate'],
        ['t', 'Zeit'],
      ],
      gilt: 'Nur bei **konstanter** Ausfallrate. λ und t brauchen dieselbe Zeiteinheit.',
    },
    {
      name: 'Mittlere Lebensdauer',
      formel: '"MTTF" = frac{1}{λ}',
      zeichen: [['λ', 'konstante Ausfallrate']],
      gilt: 'Allgemein ist die MTTF die Fläche unter der Kurve $R(t)$. Diese Kurzform gilt nur für ein einzelnes Teil oder ein Seriensystem.',
    },
    {
      name: 'Seriensystem',
      formel: ['R = prod_{i=1}^{n} R_i', 'λ = sum_{i=1}^{n} λ_i'],
      zeichen: [
        ['R', 'Überlebenswahrscheinlichkeit, mit Index die eines Teils'],
        ['i', 'Nummer des Teils'],
        ['n', 'Anzahl der Teile'],
        ['λ', 'Ausfallrate, mit Index die eines Teils'],
      ],
      gilt: 'Die Teile fallen unabhängig voneinander aus. Wahrscheinlichkeiten malnehmen, Raten addieren.',
    },
    {
      name: 'Verfügbarkeit auf lange Sicht',
      formel: 'A = frac{"MTTF"}{"MTTF" + "MTTR"}',
      zeichen: [['A', 'Anteil der Zeit, in der das System läuft']],
      gilt: 'MTTF und MTTR in derselben Einheit.',
    },
  ],
  beispiel: {
    titel: 'Ein kleiner Server',
    bloecke: [
      text('Drei Teile müssen alle laufen:'),
      tabelle(
        ['Teil', 'Ausfallrate pro Stunde'],
        [
          ['Netzteil', '0,00001'],
          ['Festplatte', '0,00003'],
          ['Lüfter', '0,00001'],
        ],
      ),
      text('Die Raten addieren sich, und daraus folgt die mittlere Lebensdauer in Stunden:'),
      mathe('λ = 0,00001 + 0,00003 + 0,00001 = 0,00005'),
      mathe('frac{1}{0,00005} = 20000'),
      text('Das sind gut zwei Jahre. Wie sicher übersteht der Server einen Monat mit 720 Stunden?'),
      mathe('0,00005 · 720 = 0,036'),
      mathe('exp(-0,036) ≈ 0,965'),
      text('Also zu etwa 96,5 %. Dauert eine Reparatur im Schnitt 10 Stunden, ist die Verfügbarkeit:'),
      mathe('frac{20000}{20000 + 10} ≈ 0,9995'),
      text('Klingt fast perfekt, bedeutet aber gut vier Stunden Stillstand im Jahr:'),
      mathe('(1 - 0,9995) · 8760 = 4,38'),
    ],
  },
  mehr: [
    {
      titel: 'Rückwärts rechnen',
      bloecke: [
        text('Oft ist die Anforderung gegeben: Nach einer Zeit $t$ sollen noch mindestens $R$ überlebt haben. Gesucht ist die größte erlaubte Ausfallrate. Den Logarithmus auf beiden Seiten nehmen:'),
        mathe('λ ≤ frac{-ln(R)}{t}'),
        text('Für 99 % nach 1000 Stunden also:'),
        mathe('frac{0,01005}{1000} ≈ 1,005 · 10^{-5}'),
        text('Praktisch zum Überschlagen: Für kleine Werte ist $1 - R ≈ λ · t$. Ein Prozent Ausfall in 1000 Stunden sind rund $10^{-5}$ pro Stunde.'),
      ],
    },
    {
      titel: 'Was die MTTF nicht sagt',
      bloecke: [
        text('Nach Ablauf der MTTF lebt nicht etwa noch die Hälfte. Es sind deutlich weniger:'),
        mathe('exp(-1) ≈ 0,368'),
        text('Die Hälfte ist schon früher ausgefallen, nämlich nach dem 0,69-Fachen der MTTF. Einige wenige Geräte halten sehr lange und ziehen den Durchschnitt nach oben.'),
        liste(
          'Eine Festplatte mit 1 Million Stunden MTTF hält nicht 114 Jahre. Die Angabe gilt nur für den Normalbetrieb, vorher setzt die Alterung ein.',
          'Sie bedeutet: Von 1000 solchen Platten fallen pro Jahr etwa 9 aus.',
        ),
        mathe('frac{1000 · 8760}{1000000} = 8,76'),
      ],
    },
  ],
  fehler: [
    'Einheiten mischen. Ein Jahr hat $365 · 24 = 8760$ Stunden.',
    'In einem Seriensystem die MTTF-Werte addieren. Addiert werden die **Raten**, das System ist schlechter als sein schlechtestes Teil.',
    '$R(t)$ und Verfügbarkeit gleichsetzen. Ein System, das jede Woche für eine Sekunde ausfällt, ist fast immer verfügbar und trotzdem unzuverlässig.',
    'Die Formel mit $e^{-λ · t}$ auf alternde oder brandneue Geräte anwenden.',
  ],
  fragen: [
    {
      frage: 'Ein Sensor hat $λ = 0,0002$ pro Stunde. Wie groß ist die Chance, dass er 500 Stunden durchhält?',
      antwort: '$λ · t = 0,1$, also $exp(-0,1) ≈ 0,905$. Rund 90 %.',
    },
    {
      frage: 'Zwei Teile haben 0,9 und 0,8 als Überlebenswahrscheinlichkeit und müssen beide funktionieren. Wie groß ist sie für das System?',
      antwort: '$0,9 · 0,8 = 0,72$.',
    },
    {
      frage: 'Welche MTTR darf ein System mit 5000 Stunden MTTF höchstens haben, um auf 99,9 % Verfügbarkeit zu kommen?',
      antwort: 'Etwa 5 Stunden, denn $frac{5000}{5000 + 5} ≈ 0,999$.',
    },
  ],
};

export default thema;
