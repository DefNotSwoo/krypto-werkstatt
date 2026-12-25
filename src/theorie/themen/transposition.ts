import { klappe, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Hier wird kein Buchstabe ersetzt, sie tauschen nur die Plätze. Das ist wie ein Puzzle: Alle Teile sind da, aber durcheinander.',
    ),
    text(
      'Bei der Spaltentransposition schreibt man den Text zeilenweise in eine Tabelle und liest ihn spaltenweise wieder aus. Der Schlüssel ist die Reihenfolge der Spalten. Moderne Chiffren wie AES kombinieren beide Ideen: ersetzen **und** vertauschen, viele Runden lang.',
    ),
  ],
  begriffe: [
    { wort: 'Breite', text: 'Anzahl der Spalten $b$.' },
    { wort: 'Spaltenreihenfolge', text: 'Der Schlüssel. Oft wird er aus einem Wort abgeleitet, indem man dessen Buchstaben alphabetisch sortiert.' },
    { wort: 'Konfusion', englisch: 'confusion', text: 'Zeichen werden ersetzt, damit der Zusammenhang mit dem Schlüssel undurchsichtig wird.' },
    { wort: 'Diffusion', englisch: 'diffusion', text: 'Information wird über den ganzen Text verteilt. Vertauschen ist die einfachste Form davon.' },
  ],
  formeln: [
    {
      name: 'Platz in der Tabelle',
      formel: ['z = ⌊frac{i}{b}⌋', 's = i mod b', 'i = z · b + s'],
      zeichen: [
        ['i', 'Stelle im Klartext, gezählt ab 0'],
        ['b', 'Breite der Tabelle'],
        ['z', 'Zeile, gezählt ab 0'],
        ['s', 'Spalte, gezählt ab 0'],
      ],
      gilt: 'Die eckigen Klammern ohne Dach bedeuten: abrunden.',
    },
    {
      name: 'Anzahl der Schlüssel',
      formel: 'S = b!',
      zeichen: [
        ['S', 'Anzahl der Spaltenreihenfolgen'],
        ['b', 'Breite der Tabelle'],
      ],
    },
    {
      name: 'Unvollständige letzte Zeile',
      formel: 'r = L mod b',
      zeichen: [
        ['r', 'so viele Spalten, von links gezählt, haben einen Buchstaben mehr'],
        ['L', 'Länge des Textes'],
        ['b', 'Breite der Tabelle'],
      ],
      gilt: 'Ist $r = 0$, sind alle Spalten gleich lang.',
    },
  ],
  beispiel: {
    titel: '„HOBELBANK“ in drei Spalten',
    bloecke: [
      tabelle(
        ['Spalte 0', 'Spalte 1', 'Spalte 2'],
        [
          ['H', 'O', 'B'],
          ['E', 'L', 'B'],
          ['A', 'N', 'K'],
        ],
      ),
      text('Gelesen wird in der Reihenfolge Spalte 1, dann 2, dann 0. Heraus kommt „OLNBBKHEA“.'),
      text('Wo landet das N? Es steht im Klartext an Stelle 7, also in dieser Zeile und Spalte:'),
      mathe('⌊frac{7}{3}⌋ = 2'),
      mathe('7 mod 3 = 1'),
      text('Bei drei Spalten gibt es nur $3! = 6$ Reihenfolgen, bei zehn schon $10! = 3628800$.'),
    ],
  },
  mehr: [
    {
      titel: 'Wie sicher ist das?',
      bloecke: [
        klappe('Verrät einen Angriff: Spalten wieder zusammenlegen', [
          text('Die Buchstabenhäufigkeiten sind unverändert. Daran erkennt man das Verfahren überhaupt: Sie sehen nach normalem Deutsch aus, der Text ist trotzdem unlesbar.'),
          liste(
            'Breite raten und den Geheimtext in Spalten zerlegen.',
            'Zwei Spalten nebeneinanderlegen und prüfen, ob typische Paare wie EN, ER und CH entstehen.',
            'So die Reihenfolge Schritt für Schritt verbessern, statt alle $b!$ zu probieren.',
          ),
        ]),
      ],
    },
  ],
  fehler: [
    'Geht die Länge nicht auf, sind die vorderen Spalten länger. Wer beim Entschlüsseln alle gleich lang macht, bekommt ab dort Unsinn.',
    'Normale Buchstabenhäufigkeiten heißen nicht, dass der Text unverschlüsselt ist. Sie sprechen für eine Transposition.',
    'Gelesen wird spaltenweise, geschrieben zeilenweise. Beim Entschlüsseln ist es genau umgekehrt.',
  ],
  fragen: [
    {
      frage: 'Ein Text mit 23 Buchstaben steht in 5 Spalten. Wie viele Spalten sind länger als die anderen?',
      antwort: '$23 mod 5 = 3$. Die ersten drei Spalten haben 5 Buchstaben, die letzten beiden 4.',
    },
    {
      frage: 'Der Koinzidenzindex eines Geheimtexts liegt bei 0,076. Welche Verfahren kommen infrage?',
      antwort:
        'Transposition, Caesar oder eine einfache Substitution. Alle drei erhalten, wie oft die Buchstaben vorkommen, nur bei der Transposition sind es auch noch dieselben Buchstaben. Vigenère würde den Wert senken.',
    },
    { frage: 'Wie viele Schlüssel gibt es bei 6 Spalten?', antwort: '$6! = 720$, die probiert ein Rechner sofort durch.' },
  ],
};

export default thema;
