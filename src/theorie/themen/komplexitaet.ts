import { liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Das One-Time-Pad ist perfekt sicher, aber unpraktisch. Also gibt man etwas auf: Ein Angriff darf möglich sein, solange er länger dauert, als das Weltall alt ist. Statt „unmöglich“ genügt „viel zu langsam“.',
    ),
    text(
      'Dafür braucht man schwere Probleme. Komplexitätstheorie sortiert Probleme danach, wie schnell der Aufwand wächst, wenn die Eingabe größer wird.',
    ),
  ],
  begriffe: [
    { wort: 'Effizient', englisch: 'efficient, polynomial time', text: 'Der Aufwand wächst höchstens wie eine feste Potenz der Eingabelänge, etwa $n^2$ oder $n^3$.' },
    { wort: 'Exponentiell', englisch: 'exponential', text: 'Jedes weitere Zeichen der Eingabe vervielfacht den Aufwand, etwa $2^n$.' },
    { wort: 'P', text: 'Alle Ja-Nein-Fragen, die sich effizient **beantworten** lassen.' },
    { wort: 'NP', text: 'Alle Ja-Nein-Fragen, bei denen sich eine vorgelegte Lösung effizient **prüfen** lässt. Ob das auch heißt, dass man sie effizient findet, ist ungeklärt.' },
    { wort: 'Falltürfunktion', englisch: 'trapdoor function', text: 'Leicht zu berechnen, schwer umzukehren, außer man kennt ein Geheimnis.' },
    { wort: 'Reduktion', englisch: 'reduction', text: 'Nachweis der Form: Wer A löst, kann damit auch B lösen.' },
  ],
  formeln: [
    {
      name: 'Alle Teilmengen probieren',
      formel: 'A(n) = 2^n',
      zeichen: [
        ['A', 'Anzahl der Teilmengen'],
        ['n', 'Anzahl der Elemente'],
      ],
      gilt: 'Jedes Element ist entweder dabei oder nicht. Mit einem Element mehr verdoppelt sich die Zahl.',
    },
    {
      name: 'Der Kern von Verschlüsselung heute',
      formel: ['T_{ehrlich}(n) ≈ n^3', 'T_{Angriff}(n) ≈ 2^n'],
      zeichen: [
        ['T', 'Rechenzeit'],
        ['ehrlich', 'für alle, die den Schlüssel haben'],
        ['Angriff', 'für alle ohne Schlüssel'],
        ['n', 'Sicherheitsparameter, zum Beispiel die Schlüssellänge'],
      ],
      gilt: 'Die genauen Funktionen hängen vom Verfahren ab. Entscheidend ist, dass sich beide immer weiter voneinander entfernen.',
    },
  ],
  beispiel: {
    titel: 'Wohin mit den Ladesäulen?',
    bloecke: [
      text('Eine Stadt hat Kreuzungen, die durch Straßen verbunden sind. Von jeder Kreuzung aus soll man nach höchstens einer Straße an einer Ladesäule sein. Reichen dafür die Säulen, die schon gekauft sind?'),
      text('Einen Vorschlag zu **prüfen** ist leicht: Man geht alle Kreuzungen einmal durch. Einen zu **finden** ist schwer. Bei 30 Kreuzungen gibt es so viele Teilmengen:'),
      mathe('2^30 = 1073741824'),
      text('Das schafft ein Rechner noch. Bei 100 Kreuzungen nicht mehr. So wächst der Aufwand mit einer Milliarde Schritten pro Sekunde:'),
      tabelle(
        ['n', 'n hoch 2 Schritte', '2 hoch n Schritte'],
        [
          ['10', 'sofort', 'sofort'],
          ['50', 'sofort', '13 Tage'],
          ['100', 'sofort', '40 Billionen Jahre'],
        ],
      ),
      text('Ein tausendmal schnellerer Rechner hilft kaum: Er schafft in derselben Zeit nur etwa 10 Kreuzungen mehr, denn $2^10 = 1024$.'),
    ],
  },
  mehr: [
    {
      titel: 'P gleich NP?',
      bloecke: [
        text('Das ist die bekannteste offene Frage der Informatik, und für eine Antwort sind eine Million Dollar ausgesetzt. Fast alle vermuten, dass Finden wirklich schwerer ist als Prüfen.'),
        liste(
          'Das Ladesäulen-Problem gehört zu den **schwersten** in NP, man nennt sie NP-vollständig. Ein effizientes Verfahren dafür würde P = NP beweisen.',
          'Wäre P = NP, wäre es mit Public-Key-Verschlüsselung im heutigen Sinn vorbei.',
          'Umgekehrt reicht P ≠ NP nicht aus. Ein Problem kann im schlimmsten Fall schwer sein und in den üblichen Fällen trotzdem leicht.',
        ),
      ],
    },
    {
      titel: 'Welche Probleme benutzt man wirklich?',
      bloecke: [
        tabelle(
          ['Problem', 'leichte Richtung', 'schwere Richtung', 'benutzt von'],
          [
            ['Faktorisieren', 'malnehmen', 'Primfaktoren finden', 'RSA'],
            ['Diskreter Logarithmus', 'potenzieren', 'Exponenten finden', 'Diffie-Hellman'],
            ['Gitterprobleme', 'mit kleinen Fehlern rechnen', 'Fehler herausfinden', 'Verfahren gegen Quantencomputer'],
          ],
        ),
        text('Für keins davon ist bewiesen, dass es schwer ist. Faktorisieren und diskreter Logarithmus gelten auch nicht als NP-vollständig. Man vertraut ihnen, weil Generationen von Fachleuten gescheitert sind.'),
      ],
    },
  ],
  fehler: [
    'NP heißt nicht „nicht polynomiell“. Es steht für „nichtdeterministisch polynomiell“, und alles aus P liegt auch in NP.',
    '„Es gibt $2^n$ Möglichkeiten“ beweist nicht, dass ein Problem schwer ist. Vielleicht gibt es einen klugen Weg, der nicht alle durchgeht.',
    'Effizient heißt nicht schnell. $n^13$ ist polynomiell und in der Praxis unbrauchbar.',
    'Von „im schlimmsten Fall schwer“ auf „mein Schlüssel ist sicher“ schließen.',
  ],
  fragen: [
    {
      frage: 'Sortieren von n Zahlen durch Vergleichen aller Paare: effizient oder nicht?',
      antwort: 'Effizient. Es gibt $frac{n · (n - 1)}{2}$ Paare, das wächst wie $n^2$.',
    },
    {
      frage: 'Ein Angriff braucht $2^n$ Schritte und dauert bei n = 60 einen Tag. Wie lange dauert er bei n = 80?',
      antwort: '$2^20 = 1048576$-mal so lange, also rund 2900 Jahre.',
    },
    {
      frage: 'Warum kann eine Verschlüsselung mit kurzem Schlüssel nie perfekt sicher sein, wohl aber praktisch sicher?',
      antwort: 'Ein Angreifer mit unbegrenzter Zeit probiert einfach alle Schlüssel. Praktisch sicher ist sie, wenn das niemand in brauchbarer Zeit schafft.',
    },
  ],
};

export default thema;
