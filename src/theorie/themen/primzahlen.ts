import { klappe, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Die Sicherheit von RSA steht und fällt mit zwei Primzahlen. Sie müssen groß sein, unabhängig voneinander und wirklich zufällig. Das klingt einfach, ging in der Praxis aber schon oft schief.',
    ),
    text(
      'Stell dir einen Tresor mit zwei Zahlen als Kombination vor. Wer beide aus dem eigenen Geburtsdatum ableitet, hat zwar zwei Zahlen, aber nur ein Geheimnis.',
    ),
  ],
  begriffe: [
    { wort: 'Primzahl', englisch: 'prime', text: 'Eine Zahl größer als 1, die nur durch 1 und sich selbst teilbar ist.' },
    { wort: 'Faktorisieren', englisch: 'factoring', text: 'Eine Zahl in ihre Primfaktoren zerlegen.' },
    {
      wort: 'Primzahltest',
      englisch: 'primality test',
      text: 'Stellt schnell fest, **ob** eine Zahl prim ist. Bei zusammengesetzten Zahlen sagt er nicht, welche Faktoren sie hat.',
    },
    { wort: 'Subexponentiell', text: 'Langsamer wachsend als $2^n$, aber schneller als jede feste Potenz von $n$. So verhalten sich die besten bekannten Verfahren zum Faktorisieren.' },
  ],
  formeln: [
    {
      name: 'Wie weit man suchen muss',
      formel: 'p ≤ sqrt{n}',
      zeichen: [
        ['p', 'der kleinste Primfaktor'],
        ['n', 'eine zusammengesetzte Zahl'],
      ],
      gilt: 'Wären beide Faktoren größer als die Wurzel, wäre ihr Produkt größer als $n$.',
    },
    {
      name: 'Wie viele Primzahlen gibt es?',
      formel: 'A(x) ≈ frac{x}{ln(x)}',
      zeichen: [
        ['A', 'Anzahl der Primzahlen bis x'],
        ['x', 'obere Grenze'],
        ['ln', 'natürlicher Logarithmus'],
      ],
      gilt: 'Unter den Zahlen mit 1024 Bit ist etwa jede 710. prim. Es gibt also mehr als genug, und man findet sie schnell durch Probieren.',
    },
  ],
  beispiel: {
    titel: '2491 zerlegen',
    bloecke: [
      text('Die Wurzel liegt knapp unter 50. Man müsste also höchstens die Primzahlen bis 47 testen:'),
      mathe('sqrt{2491} ≈ 49,9'),
      text('Die letzte davon passt:'),
      mathe('47 · 53 = 2491'),
      text('Bei einer Zahl mit 2048 Bit hat die Wurzel 1024 Bit. Durchprobieren ist aussichtslos, auch mit allen Rechnern der Welt.'),
    ],
  },
  mehr: [
    {
      titel: 'Wie groß ist groß genug?',
      bloecke: [
        tabelle(
          ['Länge von n', 'Einordnung'],
          [
            ['64 Bit', 'auf jedem Laptop in Sekunden zerlegt'],
            ['512 Bit', 'mit gemieteten Rechnern in Stunden bis Tagen machbar'],
            ['829 Bit', 'größte allgemeine RSA-Zahl, die bis 2020 öffentlich zerlegt wurde'],
            ['2048 Bit', 'heute das übliche Minimum'],
            ['3072 Bit', 'etwa so stark wie AES mit 128 Bit'],
          ],
        ),
        text('Das Faktorisieren ist nicht beweisbar schwer. Man weiß nur, dass trotz langer Suche niemand ein schnelles Verfahren gefunden hat. Ein großer Quantencomputer könnte es mit dem Algorithmus von Shor.'),
      ],
    },
    {
      titel: 'Was bei der Wahl schiefgeht',
      bloecke: [
        klappe('Verrät einen Angriff: kleine oder gemeinsame Primzahlen', [
          liste(
            '**Kleines n:** durchprobieren oder ein Verfahren wie Pollards Rho. Das braucht nur etwa $sqrt{p}$ Schritte, bei $p$ mit 32 Bit also rund $2^16$.',
            '**Gemeinsame Primzahl:** Haben zwei Geräte beim Einschalten zu wenig Zufall, wählen sie manchmal dieselbe Primzahl. Dann verrät der ggT der beiden Moduln sie sofort.',
          ),
          text('Zum Beispiel mit 2491 und 3149:'),
          mathe('ggT(2491, 3149) = 47'),
          text('Der ggT ist auch für riesige Zahlen in einem Augenblick berechnet.'),
        ]),
        klappe('Verrät einen Angriff: Primzahlen, die zu nah beieinander liegen', [
          text('Pierre de Fermat schrieb eine Zahl als Differenz zweier Quadrate:'),
          mathe('n = a^2 - b^2 = (a - b) · (a + b)'),
          text('Man beginnt mit $a$ direkt über der Wurzel und prüft, ob $a^2 - n$ eine Quadratzahl ist. Bei 2491 klappt schon der erste Versuch:'),
          mathe('50^2 - 2491 = 9 = 3^2'),
          text('Die Faktoren sind also $50 - 3 = 47$ und $50 + 3 = 53$. Liegen $p$ und $q$ weit auseinander, dauert das ewig. Der Trick klappt auch, wenn sie in einem festen kleinen Verhältnis stehen.'),
        ]),
      ],
    },
  ],
  fehler: [
    'Die zweite Primzahl nie aus der ersten ableiten, etwa als „nächste Primzahl danach“. Beide unabhängig würfeln.',
    'Ein bestandener Primzahltest sagt nur „prim“. Ob $n$ dadurch gut ist, hängt an Größe und Zufall.',
    'Schlüssel direkt nach dem ersten Einschalten eines Geräts zu erzeugen ist riskant. Oft hat es dann noch zu wenig Zufall gesammelt.',
  ],
  fragen: [
    {
      frage: 'Ist 91 eine Primzahl?',
      antwort: 'Nein, $7 · 13 = 91$. Zum Prüfen reichen Teiler bis $sqrt{91} ≈ 9,5$, also 2, 3, 5 und 7.',
    },
    {
      frage: 'Woran erkennt man sofort, dass die Binärzahl aus acht Einsen keine Primzahl ist?',
      antwort: 'Sie ist $2^8 - 1 = 255$ und endet auf 5. Allgemein gilt $2^{2 · k} - 1 = (2^k - 1) · (2^k + 1)$, hier also $255 = 15 · 17$.',
    },
    {
      frage: 'Warum ist es kein Widerspruch, dass Primzahltests schnell sind und Faktorisieren langsam?',
      antwort:
        'Ein Test prüft Eigenschaften, die jede Primzahl hat, zum Beispiel aus dem kleinen Satz von Fermat. Verletzt eine Zahl sie, ist sie sicher nicht prim. Ihre Faktoren kennt man damit noch nicht.',
    },
  ],
};

export default thema;
