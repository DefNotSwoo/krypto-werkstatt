import { bild, liste, quelltext, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Beim Testen probiert man einige Abläufe aus. Model Checking untersucht **alle**, sogar die unendlich langen. Das klingt unmöglich, klappt aber, weil das untersuchte Modell nur endlich viele verschiedene Zustände hat.',
    ),
    text(
      'Der Vergleich mit einem Labyrinth passt gut: Man muss nicht jeden möglichen Spaziergang gehen. Es genügt, jeden Raum und jede Tür einmal anzusehen.',
    ),
  ],
  begriffe: [
    { wort: 'Modell', englisch: 'model', text: 'Vereinfachte Beschreibung des Systems: Zustände, Übergänge und ein Startzustand.' },
    { wort: 'Kripke-Struktur', text: 'Graph aus Zuständen und Übergängen. An jedem Zustand steht, welche Aussagen dort gelten.' },
    { wort: 'Gegenbeispiel', englisch: 'counterexample', text: 'Ein konkreter Ablauf, der die Formel verletzt. Das nützlichste Ergebnis überhaupt.' },
    { wort: 'Zustandsexplosion', englisch: 'state explosion', text: 'Die Zahl der Zustände wächst exponentiell mit der Zahl der Bestandteile.' },
  ],
  formeln: [
    {
      name: 'Die Frage',
      formel: 'K ⊨ φ',
      zeichen: [
        ['K', 'Kripke-Struktur, also das Modell des Systems'],
        ['φ', 'LTL-Formel, also die Spezifikation'],
      ],
      gilt: 'Gelesen: „K erfüllt φ“. Das stimmt nur, wenn **jeder** Lauf von K die Formel erfüllt.',
    },
    {
      name: 'Zustandsexplosion',
      formel: 'Z ≤ 2^n',
      zeichen: [
        ['Z', 'Anzahl der erreichbaren Zustände'],
        ['n', 'Anzahl der Wahr-Falsch-Variablen im Modell'],
      ],
      gilt: 'Jede weitere Variable kann die Zahl verdoppeln.',
    },
  ],
  beispiel: {
    titel: 'Ein Aufzug',
    bloecke: [
      text('Zwei Variablen: $o$ für „Tür offen“ und $f$ für „fährt“. Gefordert ist $□ ¬ (o ∧ f)$. So sieht das Modell in Promela aus, der Sprache des Werkzeugs Spin:'),
      quelltext(`
bool offen = true, faehrt = false;

init {
  do
  :: offen = true       /* Tür öffnen    */
  :: offen = false      /* Tür schließen */
  :: faehrt = true      /* losfahren     */
  :: faehrt = false     /* anhalten      */
  od
}

ltl sicher { [] !(offen && faehrt) }`),
      text('Die Schleife wählt in jedem Schritt irgendeine der vier Zeilen. Der Model Checker findet sofort ein Gegenbeispiel: Die Tür ist am Anfang offen, dann wählt er „losfahren“. Fertig, ein Schritt genügt.'),
      text('Repariert wird das mit Bedingungen. Eine Zeile darf nur gewählt werden, wenn der Teil vor dem Pfeil stimmt:'),
      quelltext(`
  :: !faehrt -> offen = true
  :: offen   -> offen = false
  :: !offen  -> faehrt = true
  :: faehrt  -> faehrt = false`),
      text('Jetzt sind nur noch drei Zustände erreichbar, und in keinem gelten $o$ und $f$ zusammen:'),
      bild({
        beschreibung:
          'Drei Zustände: Tür offen und steht, Tür zu und steht, Tür zu und fährt. Vom ersten kommt man in den zweiten und zurück, vom zweiten in den dritten und zurück. Der Start ist der erste Zustand.',
        breite: 360,
        hoehe: 110,
        kaesten: [
          { ort: [55, 65], breite: 80, text: '{o}' },
          { ort: [180, 65], breite: 80, text: '{ }' },
          { ort: [305, 65], breite: 80, text: '{f}' },
        ],
        texte: [
          { ort: [55, 12], text: 'Start' },
          { ort: [118, 46], text: 'zu' },
          { ort: [118, 88], text: 'auf' },
          { ort: [243, 46], text: 'los' },
          { ort: [243, 88], text: 'halt' },
        ],
        pfeile: [
          [[55, 22], [55, 50]],
          [[95, 60], [140, 60]],
          [[140, 72], [95, 72]],
          [[220, 60], [265, 60]],
          [[265, 72], [220, 72]],
        ],
      }),
      text('Findet der Model Checker hier keinen Fehler, ist das ein Beweis für dieses Modell und diese Formel.'),
    ],
  },
  mehr: [
    {
      titel: 'Testen und Model Checking im Vergleich',
      bloecke: [
        tabelle(
          ['', 'Testen', 'Model Checking'],
          [
            ['Geprüft wird', 'das echte Programm', 'ein Modell davon'],
            ['Abläufe', 'einige ausgewählte', 'alle'],
            ['Kein Fehler gefunden', 'Fehler sind weiter möglich', 'die Formel gilt im Modell'],
            ['Fehler gefunden', 'falsches Ergebnis', 'genauer Weg zum Fehler'],
            ['Grenze', 'Fantasie beim Auswählen', 'Zahl der Zustände'],
          ],
        ),
      ],
    },
    {
      titel: 'Wo man aufpassen muss',
      bloecke: [
        liste(
          'Das Modell kann das Programm falsch abbilden. Dann ist der Beweis richtig und trotzdem nutzlos.',
          'Die Formel kann zu schwach sein. Ein Aufzug, der nie fährt, erfüllt die Forderung oben auch. Man ergänzt deshalb Wünsche wie $□ ♢ f$: Er fährt immer wieder.',
          'Für diese zweite Formel gibt es hier ein Gegenbeispiel, in dem nur die Tür auf und zu geht. Solche Abläufe schließt man mit Fairness-Annahmen aus.',
        ),
        text('Man unterscheidet dabei **Sicherheitseigenschaften** (etwas Schlechtes passiert nie) und **Lebendigkeitseigenschaften** (etwas Gutes passiert irgendwann).'),
      ],
    },
  ],
  fehler: [
    '„Der Model Checker hat nichts gefunden, also ist das Programm fehlerfrei“ geht zu weit. Bewiesen ist nur diese Formel für dieses Modell.',
    'Ein Gegenbeispiel widerlegt die Formel für das **ganze** System. Dass andere Läufe sie erfüllen, hilft nicht.',
    'Aus „K erfüllt φ nicht“ folgt nicht „K erfüllt ¬φ“. Oft gibt es Läufe von beiden Sorten.',
  ],
  fragen: [
    {
      frage: 'Ein Modell hat 20 Wahr-Falsch-Variablen. Wie viele Zustände sind höchstens möglich?',
      antwort: '$2^20 = 1048576$. Oft sind davon viel weniger erreichbar.',
    },
    {
      frage: 'Erfüllt der reparierte Aufzug die Formel $♢ f$?',
      antwort: 'Nein. Der Lauf, in dem immer nur die Tür auf- und zugeht, erreicht den Zustand `{f}` nie.',
    },
    {
      frage: 'Warum ist ein Gegenbeispiel oft mehr wert als die Antwort „Formel verletzt“?',
      antwort: 'Es zeigt Schritt für Schritt, wie der Fehler entsteht. Damit lässt er sich nachstellen und beheben.',
    },
  ],
};

export default thema;
