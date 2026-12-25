import { liste, mathe, quelltext, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Unix, Linux und macOS brauchen für die Rechte an einer Datei nur drei Angaben: wem sie gehört, zu welcher Gruppe sie gehört und zwölf Bits. Damit lässt sich erstaunlich viel regeln, und man kann es mit einem Blick lesen.',
    ),
    text(
      'Der Preis für die Einfachheit: Eine Datei hat genau **eine** Gruppe. Wer feinere Regeln braucht, muss zusätzliche Gruppen anlegen oder echte Zugriffslisten einschalten.',
    ),
  ],
  begriffe: [
    { wort: 'Besitzer, Gruppe, Rest', englisch: 'owner, group, others', text: 'Die drei Klassen. Für jede gibt es eigene Rechte.' },
    { wort: 'r, w, x', text: 'Lesen, schreiben, ausführen. Auf Englisch read, write, execute.' },
    { wort: 'uid und gid', text: 'Nummern von Benutzer und Gruppe. Der Name ist nur eine Übersetzung für Menschen.' },
    { wort: 'root', text: 'Benutzer mit der Nummer 0. Für ihn gelten die Rechte-Bits praktisch nicht.' },
    { wort: 'umask', text: 'Maske, die festlegt, welche Rechte neue Dateien **nicht** bekommen.' },
  ],
  formeln: [
    {
      name: 'Rechte als Ziffer',
      formel: 'z = 4 · r + 2 · w + 1 · x',
      zeichen: [
        ['z', 'Oktalziffer von 0 bis 7'],
        ['r', '1, wenn Lesen erlaubt ist, sonst 0'],
        ['w', '1, wenn Schreiben erlaubt ist, sonst 0'],
        ['x', '1, wenn Ausführen erlaubt ist, sonst 0'],
      ],
      gilt: 'Drei Ziffern hintereinander: Besitzer, Gruppe, Rest. So wird aus `rwxr-x---` die Zahl 750.',
    },
    {
      name: 'Rechte einer neuen Datei',
      formel: 'n = m ∧ ¬u',
      zeichen: [
        ['n', 'Rechte der neuen Datei'],
        ['m', 'Wunsch des Programms, bei Dateien meist 666'],
        ['u', 'umask'],
      ],
      gilt: 'Bit für Bit gerechnet: Jedes Bit, das in der umask gesetzt ist, wird gelöscht.',
    },
  ],
  beispiel: {
    titel: 'Eine Zeile von ls -l lesen',
    bloecke: [
      quelltext(`-rw-r----- 1 lena band 2048 texte.txt`),
      tabelle(
        ['Teil', 'Bedeutung'],
        [
          ['-', 'gewöhnliche Datei, ein d wäre ein Verzeichnis'],
          ['rw-', 'Besitzerin lena darf lesen und schreiben'],
          ['r--', 'Gruppe band darf lesen'],
          ['---', 'alle anderen dürfen nichts'],
        ],
      ),
      text('Als Zahl:'),
      mathe('4 + 2 + 0 = 6'),
      mathe('4 + 0 + 0 = 4'),
      text('Also 640. Setzen kann man das mit `chmod 640 texte.txt`.'),
    ],
  },
  mehr: [
    {
      titel: 'Es zählt genau eine Klasse',
      bloecke: [
        text('Das System prüft der Reihe nach und hört beim **ersten** Treffer auf:'),
        liste(
          'Gehört die Datei dem anfragenden Benutzer? Dann gelten nur die Rechte des Besitzers.',
          'Sonst: Ist er in der Gruppe der Datei? Dann gelten nur die der Gruppe.',
          'Sonst gelten die Rechte für den Rest.',
        ),
        text('Das hat eine überraschende Folge. Eine Datei mit `r--rw-r--` gehört lena, die auch in der Gruppe ist. Die Gruppe darf schreiben, lena trotzdem nicht. Als Besitzerin kann sie die Rechte allerdings jederzeit ändern.'),
      ],
    },
    {
      titel: 'Verzeichnisse sind anders',
      bloecke: [
        tabelle(
          ['Recht', 'bei einer Datei', 'bei einem Verzeichnis'],
          [
            ['r', 'Inhalt lesen', 'Namen darin auflisten'],
            ['w', 'Inhalt ändern', 'Einträge anlegen, löschen und umbenennen'],
            ['x', 'als Programm starten', 'hindurchgehen und Dateien darin öffnen'],
          ],
        ),
        text('Zum **Löschen** einer Datei braucht man also Schreibrecht im Verzeichnis, nicht an der Datei. Mit x, aber ohne r, kann man eine Datei nur öffnen, wenn man ihren Namen kennt.'),
        text('In gemeinsamen Ordnern wie /tmp darf jeder schreiben. Damit nicht jeder fremde Dateien löscht, gibt es dort das **Sticky Bit**: Löschen und umbenennen darf dann nur, wem die Datei oder das Verzeichnis gehört. Man erkennt es am t in `rwxrwxrwt`.'),
      ],
    },
    {
      titel: 'Programme mit fremden Rechten',
      bloecke: [
        text('Normalerweise läuft ein Programm mit den Rechten dessen, der es startet. Mit gesetztem **setuid**-Bit läuft es mit denen des Besitzers. So kann `passwd` dein Passwort in einer Datei ändern, die nur root beschreiben darf.'),
        text('Solche Programme sind ein beliebtes Ziel: Ein Fehler darin verschafft jedem, der es starten darf, die Rechte des Besitzers.'),
      ],
    },
    {
      titel: 'Rechnen mit der umask',
      bloecke: [
        text('Wunsch 666, umask 027. Ziffer für Ziffer:'),
        tabelle(
          ['', 'Besitzer', 'Gruppe', 'Rest'],
          [
            ['Wunsch 666', '110', '110', '110'],
            ['umask 027', '000', '010', '111'],
            ['bleibt übrig', '110', '100', '000'],
          ],
        ),
        text('Das Ergebnis ist 640. Zufällig hätte Abziehen in den ersten beiden Ziffern auch geklappt. Bei der letzten nicht: 6 minus 7 wäre negativ, richtig ist 0.'),
      ],
    },
  ],
  fehler: [
    'Die umask abziehen statt maskieren. Aus 666 und 033 wird 644 und nicht 633.',
    'Die Rechte mehrerer Klassen zusammenzählen. Es gilt immer nur eine.',
    'Glauben, eine schreibgeschützte Datei könne niemand löschen. Darüber entscheidet das Verzeichnis.',
    '`chmod 777` als schnelle Lösung benutzen. Damit darf jeder auf dem Rechner alles mit der Datei machen.',
  ],
  fragen: [
    {
      frage: 'Welche Zahl gehört zu `rwxr-xr-x`?',
      antwort: '755, denn $4 + 2 + 1 = 7$ und $4 + 1 = 5$.',
    },
    {
      frage: 'Ein Verzeichnis hat für dich die Rechte `r--`. Was klappt, was nicht?',
      antwort: 'Du kannst die Namen auflisten. Öffnen kannst du keine Datei darin, denn dafür fehlt x.',
    },
    {
      frage: 'Mit welchen Rechten entsteht eine Datei bei Wunsch 666 und umask 077?',
      antwort: '600. Nur wem sie gehört, darf lesen und schreiben. Für private Schlüssel ist das genau richtig.',
    },
  ],
};

export default thema;
