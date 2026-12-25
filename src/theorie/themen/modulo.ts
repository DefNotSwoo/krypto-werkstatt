import { liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Rechnen modulo n ist Rechnen auf einer Uhr mit n Stunden. Nach der letzten Stunde geht es vorn wieder los. Zehn Uhr plus fünf Stunden ist drei Uhr, weil nur der Rest zählt.',
    ),
    text(
      'RSA und Diffie-Hellman arbeiten genau so, nur mit Uhren, deren Stundenzahl Hunderte Stellen hat. Drei Werkzeuge reichen dafür: größter gemeinsamer Teiler, Inverses und schnelles Potenzieren.',
    ),
  ],
  begriffe: [
    { wort: 'Kongruent', englisch: 'congruent', text: 'Zwei Zahlen haben beim Teilen durch $n$ denselben Rest. Man schreibt $a ≡ b mod n$.' },
    { wort: 'ggT', englisch: 'gcd', text: 'Größter gemeinsamer Teiler zweier Zahlen.' },
    { wort: 'Teilerfremd', englisch: 'coprime', text: 'Der ggT ist 1, es gibt also keinen gemeinsamen Teiler außer 1.' },
    { wort: 'Inverses', englisch: 'modular inverse', text: 'Die Zahl, die mit $a$ malgenommen den Rest 1 ergibt. Damit kann man modulo $n$ „teilen“.' },
  ],
  formeln: [
    {
      name: 'Zwischendurch den Rest nehmen',
      formel: ['(a + b) mod n = ((a mod n) + (b mod n)) mod n', '(a · b) mod n = ((a mod n) · (b mod n)) mod n'],
      zeichen: [
        ['a', 'erste ganze Zahl'],
        ['b', 'zweite ganze Zahl'],
        ['n', 'Modul, eine positive ganze Zahl'],
      ],
      gilt: 'So bleiben die Zahlen klein, auch bei riesigen Potenzen.',
    },
    {
      name: 'Euklidischer Algorithmus',
      formel: ['ggT(a, b) = ggT(b, a mod b)', 'ggT(a, 0) = a'],
      zeichen: [
        ['ggT', 'größter gemeinsamer Teiler'],
        ['a', 'die größere Zahl'],
        ['b', 'die kleinere Zahl'],
      ],
      gilt: 'Man wiederholt die erste Zeile, bis die zweite Zahl 0 ist.',
    },
    {
      name: 'Erweiterter Euklid',
      formel: 's · a + t · b = ggT(a, b)',
      zeichen: [
        ['a', 'erste Zahl'],
        ['b', 'zweite Zahl'],
        ['s', 'ganze Zahl, darf negativ sein'],
        ['t', 'ganze Zahl, darf negativ sein'],
        ['ggT', 'größter gemeinsamer Teiler'],
      ],
      gilt: 'Solche $s$ und $t$ gibt es immer. Man findet sie, indem man den Algorithmus rückwärts einsetzt.',
    },
    {
      name: 'Inverses',
      formel: 'a · x ≡ 1 mod n',
      zeichen: [
        ['a', 'die Zahl, durch die man teilen möchte'],
        ['x', 'ihr Inverses, geschrieben $a^{-1}$'],
        ['n', 'Modul'],
      ],
      gilt: 'Ein Inverses gibt es genau dann, wenn $a$ und $n$ teilerfremd sind.',
    },
  ],
  beispiel: {
    titel: 'Das Inverse von 7 modulo 40',
    bloecke: [
      text('Zuerst der Euklidische Algorithmus, immer mit Rest teilen:'),
      mathe('40 = 5 · 7 + 5'),
      mathe('7 = 1 · 5 + 2'),
      mathe('5 = 2 · 2 + 1'),
      text('Der letzte Rest ist 1, also sind 7 und 40 teilerfremd. Jetzt rückwärts einsetzen:'),
      mathe('1 = 5 - 2 · 2'),
      mathe('1 = 3 · 5 - 2 · 7'),
      mathe('1 = 3 · 40 - 17 · 7'),
      text('Modulo 40 fällt der erste Teil weg. Das Inverse ist also −17, und das ist dasselbe wie 23:'),
      mathe('7 · 23 = 161 ≡ 1 mod 40'),
    ],
  },
  mehr: [
    {
      titel: 'Schnell potenzieren',
      bloecke: [
        text('Für $5^13 mod 23$ braucht man keine 12 Multiplikationen. Man quadriert immer weiter und nimmt am Ende nur, was man braucht:'),
        tabelle(
          ['Potenz', 'Rechnung', 'Rest modulo 23'],
          [
            ['5 hoch 1', '5', '5'],
            ['5 hoch 2', '5 · 5 = 25', '2'],
            ['5 hoch 4', '2 · 2 = 4', '4'],
            ['5 hoch 8', '4 · 4 = 16', '16'],
          ],
        ),
        text('13 ist binär 1101, also $13 = 8 + 4 + 1$. Damit:'),
        mathe('5^13 mod 23 = (16 · 4 · 5) mod 23 = 320 mod 23 = 21'),
        liste(
          'Pro Bit des Exponenten sind es höchstens zwei Multiplikationen. Bei 2048 Bit also rund 4000 statt $2^2048$.',
          'In Java erledigt das `BigInteger.modPow`, das Inverse berechnet `modInverse`.',
        ),
      ],
    },
  ],
  fehler: [
    'Modulo $n$ darf man nicht einfach durch eine Zahl teilen. Man multipliziert mit dem Inversen, und das gibt es nicht immer.',
    'Exponenten darf man nicht modulo $n$ verkleinern. Für sie gilt ein anderer Modul, bei RSA ist das $φ(n)$.',
    'Wer erst potenziert und dann den Rest nimmt, bekommt riesige Zahlen. Nach jedem Schritt den Rest bilden.',
  ],
  fragen: [
    {
      frage: 'Bestimme $ggT(84, 30)$.',
      antwort: '$84 mod 30 = 24$, $30 mod 24 = 6$ und $24 mod 6 = 0$. Der letzte Rest vor der 0 ist das Ergebnis: $ggT(84, 30) = 6$.',
    },
    {
      frage: 'Hat 6 ein Inverses modulo 9?',
      antwort: 'Nein, denn $ggT(6, 9) = 3$. Jedes Vielfache von 6 hat beim Teilen durch 9 den Rest 0, 3 oder 6, aber nie 1.',
    },
    { frage: 'Welche Zahl ist das Inverse von 3 modulo 11?', antwort: '4, denn $3 · 4 = 12 ≡ 1 mod 11$.' },
  ],
};

export default thema;
