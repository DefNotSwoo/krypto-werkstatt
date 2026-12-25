import { liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Eine Gruppe ist eine Menge mit einer Rechenvorschrift, bei der man jeden Schritt wieder rückgängig machen kann. Drehungen einer Uhr sind ein gutes Bild: Zwei Drehungen ergeben wieder eine Drehung, und jede lässt sich zurückdrehen.',
    ),
    text(
      'Wozu der Aufwand? Diffie-Hellman funktioniert in **jeder** passenden Gruppe. Findet jemand eine bessere, muss man nur die Gruppe tauschen und nicht das Verfahren. Genau das passiert bei elliptischen Kurven.',
    ),
  ],
  begriffe: [
    { wort: 'Abgeschlossen', englisch: 'closed', text: 'Das Ergebnis der Rechnung liegt wieder in der Menge.' },
    { wort: 'Neutrales Element', englisch: 'identity', text: 'Ändert beim Rechnen nichts, wie die 0 beim Addieren oder die 1 beim Malnehmen.' },
    { wort: 'Inverses Element', englisch: 'inverse', text: 'Macht ein Element rückgängig: Zusammen ergeben sie das neutrale.' },
    { wort: 'Zyklisch', englisch: 'cyclic', text: 'Alle Elemente entstehen, indem man ein einziges immer wieder mit sich selbst verknüpft.' },
    { wort: 'Generator', text: 'Ein Element, das auf diese Weise die ganze Gruppe erzeugt.' },
    { wort: 'Ordnung', englisch: 'order', text: 'Bei einer Gruppe die Anzahl der Elemente. Bei einem Element die Anzahl der Schritte, bis man wieder beim neutralen ankommt.' },
  ],
  formeln: [
    {
      name: 'Die Regeln einer Gruppe',
      formel: ['a ⋆ (b ⋆ c) = (a ⋆ b) ⋆ c', 'n ⋆ a = a ⋆ n = a', 'a ⋆ i = i ⋆ a = n'],
      zeichen: [
        ['a', 'beliebiges Element'],
        ['b', 'beliebiges Element'],
        ['c', 'beliebiges Element'],
        ['n', 'neutrales Element, es gibt genau eins'],
        ['i', 'Inverses von a, zu jedem Element gibt es genau eins'],
      ],
      gilt: 'Der Stern steht für irgendeine Rechenvorschrift. Dazu muss die Menge abgeschlossen sein.',
    },
    {
      name: 'Zwei Schreibweisen für dasselbe',
      formel: ['g^k = g · g · "…" · g', '[k] ⋆ g = g ⋆ g ⋆ "…" ⋆ g'],
      zeichen: [
        ['g', 'ein Element der Gruppe'],
        ['k', 'wie oft es vorkommt'],
      ],
      gilt: 'Die obere Form benutzt man, wenn malgenommen wird, die untere geht immer.',
    },
    {
      name: 'Die Gruppe modulo einer Primzahl',
      formel: 'a ⋆ b = (a · b) mod p',
      zeichen: [
        ['a', 'Zahl von 1 bis $p - 1$'],
        ['b', 'Zahl von 1 bis $p - 1$'],
        ['p', 'Primzahl'],
      ],
      gilt: 'Man nennt sie $ℤ_p^*$. Sie hat $p - 1$ Elemente und ist zyklisch. Die 0 gehört nicht dazu, sie hat kein Inverses.',
    },
    {
      name: 'Ist g ein Generator?',
      formel: 'g^{(p - 1) / r} mod p ≠ 1',
      zeichen: [
        ['g', 'der Kandidat'],
        ['p', 'Primzahl'],
        ['r', 'jeder Primfaktor von $p - 1$ der Reihe nach'],
      ],
      gilt: 'Gilt das für **alle** Primfaktoren $r$, ist $g$ ein Generator. So spart man sich, alle Potenzen auszurechnen.',
    },
  ],
  beispiel: {
    titel: 'Die Zahlen modulo 11',
    bloecke: [
      text('Die Gruppe hat 10 Elemente. Wir testen die 2 und die 3 als Generator und schreiben ihre Potenzen auf:'),
      tabelle(
        ['Exponent', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
        [
          ['Potenz von 2', '2', '4', '8', '5', '10', '9', '7', '3', '6', '1'],
          ['Potenz von 3', '3', '9', '5', '4', '1', '3', '9', '5', '4', '1'],
        ],
      ),
      text('Die 2 erreicht jede Zahl von 1 bis 10, sie ist ein Generator. Die 3 läuft schon nach 5 Schritten im Kreis, sie erzeugt nur eine Untergruppe.'),
      text('Schneller geht es mit dem Test. $10 = 2 · 5$ hat die Primfaktoren 2 und 5, also reichen zwei Potenzen:'),
      mathe('2^5 mod 11 = 10'),
      mathe('2^2 mod 11 = 4'),
      text('Beide sind nicht 1, die 2 besteht. Bei der 3 fällt der Test durch, denn $3^5 mod 11 = 1$.'),
    ],
  },
  mehr: [
    {
      titel: 'Gruppe oder nicht?',
      bloecke: [
        tabelle(
          ['Menge', 'Rechnung', 'Gruppe?', 'Warum?'],
          [
            ['ganze Zahlen', '+', 'ja', 'neutral ist 0, Inverses von 5 ist −5'],
            ['ganze Zahlen', '·', 'nein', '2 hat kein ganzzahliges Inverses'],
            ['0 bis 25', '+ modulo 26', 'ja', 'das ist Caesar'],
            ['1 bis 5', '· modulo 6', 'nein', '2 · 3 ergibt 0, und die fehlt in der Menge'],
            ['1 und 5', '· modulo 6', 'ja', '5 · 5 = 25 ergibt 1'],
          ],
        ),
      ],
    },
    {
      titel: 'So zeigst du, dass etwas eine Gruppe ist',
      bloecke: [
        liste(
          '**Abgeschlossen:** Zwei beliebige Elemente nehmen, verknüpfen und zeigen, dass das Ergebnis die Bedingung der Menge erfüllt.',
          '**Assoziativ:** Oft reicht der Hinweis, dass die Rechnung auf bekanntem Addieren oder Malnehmen beruht.',
          '**Neutrales Element:** Eins konkret angeben und einsetzen.',
          '**Inverse:** Zu einem beliebigen Element eins angeben, einsetzen und prüfen, dass es in der Menge liegt.',
        ),
        text('Zum Beispiel die geraden Zahlen mit Addition: $2 · a + 2 · b = 2 · (a + b)$ ist wieder gerade, neutral ist 0, und das Inverse von $2 · a$ ist $-2 · a$, ebenfalls gerade. Fertig.'),
        text('Sind Menge und Rechnung endlich und klein, darf man auch einfach alle Fälle in eine Tabelle schreiben.'),
      ],
    },
    {
      titel: 'Modulo einer zusammengesetzten Zahl',
      bloecke: [
        text('Ist der Modul keine Primzahl, nimmt man nur die Zahlen, die teilerfremd zu ihm sind. Bei RSA mit $n = p · q$ sind das $φ(n) = (p - 1) · (q - 1)$ Stück. Auch das ist eine Gruppe, geschrieben $ℤ_n^*$, aber bei zwei verschiedenen ungeraden Primzahlen ist sie nicht zyklisch.'),
        liste('Die Anzahl der Elemente ist hier das Geheimnis.', 'Wer sie kennt, kann RSA entschlüsseln.'),
      ],
    },
  ],
  fehler: [
    'Beim Beweis die Abgeschlossenheit vergessen. Sie steckt oft versteckt in der Schreibweise und gehört trotzdem dazu.',
    'Nicht jedes Element ist ein Generator. Die 1 ist es nie, sobald die Gruppe mehr als ein Element hat.',
    'Zum Widerlegen reicht **ein** Gegenbeispiel. Zum Beweisen muss die Regel für alle Elemente gezeigt werden.',
  ],
  fragen: [
    {
      frage: 'Welche Ordnung hat die 10 in der Gruppe modulo 11?',
      antwort: '2, denn $10^2 mod 11 = 1$. Die 10 ist dort dasselbe wie −1.',
    },
    {
      frage: 'Welche Ordnungen können Elemente der Gruppe modulo 11 haben?',
      antwort: 'Nur Teiler von 10, also 1, 2, 5 oder 10. Die Ordnung eines Elements teilt immer die Größe der Gruppe.',
    },
    {
      frage: 'Ist die Menge der ungeraden Zahlen mit Addition eine Gruppe?',
      antwort: 'Nein. $3 + 5 = 8$ ist gerade, die Menge ist also nicht abgeschlossen. Außerdem fehlt die 0.',
    },
  ],
};

export default thema;
