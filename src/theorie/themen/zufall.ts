import { klappe, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Ein Computer rechnet immer gleich. „Zufallszahlen“ aus einem Programm sind deshalb berechnet: gleicher Startwert, gleiche Folge. Für ein Spiel ist das gut genug, für Schlüssel nicht.',
    ),
    text(
      'Ein Würfel, der heimlich eine feste Liste abspielt, wirkt zufällig, bis jemand die Liste kennt. In der Kryptografie zählt nicht, ob Zahlen zufällig **aussehen**, sondern ob man die nächste **vorhersagen** kann.',
    ),
  ],
  begriffe: [
    { wort: 'Pseudozufall', englisch: 'pseudorandomness', text: 'Berechnete Zahlen, die zufällig aussehen.' },
    { wort: 'Startwert', englisch: 'seed', text: 'Legt die gesamte Folge fest.' },
    { wort: 'Zustand', englisch: 'state', text: 'Was sich der Generator zwischen zwei Zahlen merkt.' },
    {
      wort: 'Kryptografisch sicherer Generator',
      englisch: 'CSPRNG',
      text: 'Auch wer beliebig viele Ausgaben kennt, kann die nächste nicht besser erraten als durch Raten.',
    },
    { wort: 'LCG', englisch: 'linear congruential generator', text: 'Linearer Kongruenzgenerator: der einfachste Generator, eine Multiplikation und eine Addition.' },
  ],
  formeln: [
    {
      name: 'Linearer Kongruenzgenerator',
      formel: 'x_{n+1} = (a · x_n + c) mod m',
      zeichen: [
        ['x', 'Zustand und zugleich die Ausgabe. $x_0$ ist der Startwert.'],
        ['n', 'Nummer der Zahl in der Folge'],
        ['a', 'Multiplikator'],
        ['c', 'Summand'],
        ['m', 'Modul. Alle Zahlen liegen zwischen 0 und $m - 1$.'],
      ],
      gilt: 'Spätestens nach $m$ Zahlen wiederholt sich die Folge, denn mehr Zustände gibt es nicht.',
    },
  ],
  beispiel: {
    titel: 'Ein winziger Generator',
    bloecke: [
      text('Mit $a = 5$, $c = 3$, $m = 16$ und Startwert $x_0 = 7$:'),
      mathe('x_1 = (5 · 7 + 3) mod 16 = 38 mod 16 = 6'),
      mathe('x_2 = (5 · 6 + 3) mod 16 = 33 mod 16 = 1'),
      mathe('x_3 = (5 · 1 + 3) mod 16 = 8'),
      mathe('x_4 = (5 · 8 + 3) mod 16 = 43 mod 16 = 11'),
      text('Die Folge 7, 6, 1, 8, 11 sieht zufällig aus. Wer aber $a$, $c$ und $m$ kennt, braucht nur **eine** Zahl und weiß alle folgenden.'),
    ],
  },
  mehr: [
    {
      titel: 'Welcher Generator wofür?',
      bloecke: [
        tabelle(
          ['Sprache', 'nur für Spiele und Simulation', 'für Schlüssel, Passwörter, Nonces'],
          [
            ['Java', 'java.util.Random', 'java.security.SecureRandom'],
            ['JavaScript', 'Math.random', 'crypto.getRandomValues'],
            ['Python', 'random', 'secrets'],
          ],
        ),
        text('Diese Seite erzeugt ihre Aufgaben absichtlich mit vorhersagbarem Zufall. Nur so ergibt derselbe Link immer dieselbe Aufgabe.'),
      ],
    },
    {
      titel: 'Wie sicher ist ein LCG?',
      bloecke: [
        klappe('Verrät einen Angriff: aus Ausgaben den Generator berechnen', [
          text('Sind $a$ und $c$ geheim, aber $m$ bekannt, genügen drei Ausgaben hintereinander. Beim Abziehen fällt $c$ weg:'),
          mathe('x_2 - x_1 ≡ a · (x_1 - x_0) mod m'),
          text('Im Beispiel von oben mit 7, 6 und 1:'),
          mathe('1 - 6 ≡ 5 · (6 - 7) mod 16'),
          liste(
            'Teilen heißt hier: mit dem Inversen modulo $m$ malnehmen. Das gibt es nur, wenn $x_1 - x_0$ und $m$ keinen gemeinsamen Teiler haben.',
            'Danach folgt $c = (x_1 - a · x_0) mod m$.',
            'Werden nur einige Bits ausgegeben, probiert man die fehlenden durch und prüft sie an der nächsten Zahl.',
          ),
        ]),
      ],
    },
  ],
  fehler: [
    'Die Uhrzeit ist kein guter Startwert. Eine Stunde hat nur 3,6 Millionen Millisekunden, die sind sofort durchprobiert.',
    'Statistische Tests beweisen keine Sicherheit. Auch ein LCG kann viele davon bestehen.',
    'Ein guter Generator mit schlechtem Startwert bleibt vorhersagbar.',
  ],
  fragen: [
    { frage: 'Berechne $x_5$ im Beispiel oben.', antwort: '$x_5 = (5 · 11 + 3) mod 16 = 58 mod 16 = 10$.' },
    {
      frage: 'Ein Generator hat 48 Bit Zustand. Wie lange braucht eine Milliarde Versuche pro Sekunde für alle?',
      antwort: '$frac{2^48}{10^9} ≈ 281475$ Sekunden, das sind gut drei Tage. Für Schlüssel ist das viel zu wenig.',
    },
    {
      frage: 'Warum nimmt man für Simulationen trotzdem oft einfache Generatoren?',
      antwort: 'Sie sind schnell, und der gleiche Startwert macht einen Versuch wiederholbar. Einen Gegner, der etwas vorhersagen will, gibt es dort nicht.',
    },
  ],
};

export default thema;
