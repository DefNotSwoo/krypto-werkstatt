import { klappe, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Jeder Buchstabe bekommt einen festen Stellvertreter, und zwar beliebig durcheinander statt nur verschoben. Das ist wie eine Geheimschrift aus der Schulzeit, bei der jedes Zeichen für einen Buchstaben steht.',
    ),
    text(
      'Hier lernt man eine wichtige Lektion: Riesig viele Schlüssel machen ein Verfahren noch nicht sicher, wenn der Geheimtext Muster übrig lässt.',
    ),
  ],
  begriffe: [
    {
      wort: 'Monoalphabetisch',
      text: 'Im ganzen Text gilt dieselbe Ersetzungstabelle. Caesar ist ein Sonderfall davon.',
    },
    { wort: 'Permutation', text: 'Eine Umordnung, bei der jeder Buchstabe genau einmal als Ziel vorkommt. Nur so lässt sich eindeutig entschlüsseln.' },
    { wort: 'Häufigkeitsanalyse', englisch: 'frequency analysis', text: 'Zählen, wie oft jedes Zeichen vorkommt, und mit der Sprache vergleichen.' },
  ],
  formeln: [
    {
      name: 'Verschlüsseln und Entschlüsseln',
      formel: ['c = π(m)', 'm = π^{-1}(c)'],
      zeichen: [
        ['m', 'Klartextbuchstabe'],
        ['c', 'Geheimtextbuchstabe'],
        ['π', 'die Ersetzungstabelle, also der Schlüssel. Hier hat das Zeichen nichts mit der Kreiszahl zu tun.'],
      ],
      gilt: '$π^{-1}$ heißt: die Tabelle rückwärts lesen.',
    },
    {
      name: 'Anzahl der Schlüssel',
      formel: ['26! = 26 · 25 · "…" · 2 · 1', 'log_2(26!) ≈ 88,4'],
      zeichen: [['log', 'Logarithmus zur Basis 2, also die Schlüssellänge in Bit']],
      gilt: 'Für A gibt es 26 Möglichkeiten, für B noch 25, und so weiter.',
    },
    {
      name: 'Relative Häufigkeit',
      formel: 'h_x = frac{n_x}{N}',
      zeichen: [
        ['h', 'Anteil des Buchstabens, eine Zahl von 0 bis 1'],
        ['x', 'der betrachtete Buchstabe'],
        ['n', 'wie oft er vorkommt'],
        ['N', 'Anzahl aller Buchstaben im Text'],
      ],
    },
  ],
  beispiel: {
    titel: 'Schlüsselwort HOBEL',
    bloecke: [
      text('Eine Tabelle kann man sich über ein Wort merken: erst das Wort, dann alle übrigen Buchstaben der Reihe nach.'),
      tabelle(
        ['Klar', 'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z'],
        [['Geheim', 'H O B E L A C D F G I J K M N P Q R S T U V W X Y Z']],
      ),
      text('Aus „BESEN“ wird „OLSLM“. Beide E sind zu L geworden. Dieses Muster bleibt sichtbar, egal welche Tabelle man nimmt.'),
      text('Das L kommt 2-mal unter 5 Buchstaben vor:'),
      mathe('h_L = frac{2}{5} = 0,4'),
      text('Nebenbei zeigt die Tabelle eine Schwäche von Schlüsselwörtern: Am Ende bleiben oft Buchstaben unverändert, hier P bis Z.'),
    ],
  },
  mehr: [
    {
      titel: 'Wie sicher ist das?',
      bloecke: [
        klappe('Verrät einen Angriff: mit Statistik zum Schlüssel', [
          text('Die Häufigkeiten wandern einfach mit. In deutschen Texten gilt ungefähr:'),
          tabelle(
            ['Buchstabe', 'E', 'N', 'I', 'S', 'R', 'A'],
            [['Anteil', '17 %', '10 %', '8 %', '7 %', '7 %', '7 %']],
          ),
          liste(
            'Das häufigste Zeichen ist vermutlich E.',
            'Kurze Wörter und Doppelbuchstaben geben weitere Hinweise, ebenso häufige Paare wie EN, ER und CH.',
            'Ein Programm startet mit einer zufälligen Tabelle, vertauscht immer zwei Buchstaben und behält jede Verbesserung. Bewertet wird, wie deutsch der Text klingt.',
          ),
        ]),
      ],
    },
  ],
  fehler: [
    'Ein großer Schlüsselraum ist nötig, aber nicht genug. $26!$ ist größer als $2^88$, und trotzdem reicht ein Blatt Papier.',
    'Statistik braucht Text. Bei 20 Buchstaben können die Häufigkeiten stark vom Üblichen abweichen.',
    'Deutsche und englische Häufigkeiten unterscheiden sich. Im Englischen liegt nach E das T vorn, im Deutschen das N.',
  ],
  fragen: [
    {
      frage: 'Warum hat die Substitution $26!$ Schlüssel und nicht $26^26$?',
      antwort:
        'Jeder Stellvertreter darf nur einmal vorkommen, sonst wäre das Entschlüsseln nicht eindeutig. Deshalb sinkt die Auswahl mit jedem Buchstaben: 26, 25, 24 und so weiter.',
    },
    {
      frage: 'In einem langen deutschen Geheimtext kommt X mit 17 % am häufigsten vor. Was vermutest du?',
      antwort: 'X steht wahrscheinlich für E. Sicher ist das nicht, aber ein guter Anfang.',
    },
    {
      frage: 'Hilft es, einen Text zweimal mit verschiedenen Tabellen zu verschlüsseln?',
      antwort: 'Nein. Zwei Tabellen hintereinander ergeben wieder eine einzige Tabelle. Die Häufigkeiten bleiben genauso sichtbar.',
    },
  ],
};

export default thema;
