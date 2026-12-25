import { liste, mathe, quelltext, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Testen heißt: ein Programm mit ausgesuchten Eingaben ausführen und das Ergebnis mit dem erwarteten vergleichen. Das Ziel ist nicht, gut dazustehen, sondern Fehler zu **finden**.',
    ),
    text(
      'Alle Eingaben auszuprobieren geht fast nie. Die Kunst besteht darin, wenige zu wählen, die viel verraten. Fehler sitzen gern an den Rändern, wie Krümel in den Ecken.',
    ),
  ],
  begriffe: [
    { wort: 'Testfall', englisch: 'test case', text: 'Eine Eingabe **zusammen mit** dem erwarteten Ergebnis.' },
    { wort: 'Testsuite', englisch: 'test suite', text: 'Sammlung von Testfällen.' },
    { wort: 'Äquivalenzklasse', englisch: 'equivalence class', text: 'Eingaben, die das Programm gleich behandeln sollte. Eine davon zu testen steht für alle.' },
    { wort: 'Randwert', englisch: 'boundary value', text: 'Erster oder letzter Wert einer Klasse und seine direkten Nachbarn.' },
    { wort: 'Negativer Test', text: 'Prüft, ob eine **ungültige** Eingabe richtig abgelehnt wird.' },
  ],
  formeln: [
    {
      name: 'Warum man nicht alles testen kann',
      formel: 'T = frac{2^b}{v}',
      zeichen: [
        ['T', 'Zeit in Sekunden für alle Eingaben'],
        ['b', 'Länge der Eingabe in Bit'],
        ['v', 'Tests pro Sekunde'],
      ],
      gilt: 'Zwei Parameter vom Typ `int` sind zusammen schon 64 Bit. Bei einer Milliarde Tests pro Sekunde dauert das rund 585 Jahre.',
    },
  ],
  beispiel: {
    titel: 'Was kostet das Paket?',
    bloecke: [
      text('Spezifikation: Bis 100 g kostet der Versand 1 Euro, bis 500 g 2 Euro. Bei allem anderen, auch bei 0 oder weniger, ist das Ergebnis −1.'),
      quelltext(`
static int porto(int gramm) {
    if (gramm <= 0)  return -1;
    if (gramm < 100) return 1;
    if (gramm <= 500) return 2;
    return -1;
}`),
      text('Es gibt vier Klassen: zu klein, leicht, schwer, zu groß. Getestet wird an jeder Grenze auf beiden Seiten:'),
      tabelle(
        ['Eingabe', 'erwartet', 'geliefert', 'Warum dieser Wert?'],
        [
          ['-5', '-1', '-1', 'mitten in „zu klein“'],
          ['0', '-1', '-1', 'letzter ungültiger Wert'],
          ['1', '1', '1', 'erster gültiger Wert'],
          ['100', '1', '2', 'letzter leichter Wert'],
          ['101', '2', '2', 'erster schwerer Wert'],
          ['500', '2', '2', 'letzter gültiger Wert'],
          ['501', '-1', '-1', 'erster zu großer Wert'],
        ],
      ),
      text('Ein Test schlägt fehl: Bei genau 100 g kommt 2 statt 1 heraus. Im Quelltext steht `<` statt `<=`. Wer nur 50, 300 und 900 getestet hätte, hätte nichts bemerkt.'),
    ],
  },
  mehr: [
    {
      titel: 'Was ein bestandener Test bedeutet',
      bloecke: [
        liste(
          'Schlägt ein Test fehl, ist ein Fehler **sicher** da. Er kann allerdings auch im Test selbst stecken.',
          'Bestehen alle, gibt es zwei Möglichkeiten: Das Programm ist korrekt, oder die Testsuite ist zu klein.',
          'Testen zeigt also die Anwesenheit von Fehlern, nie ihre Abwesenheit. Ausnahme: Man probiert wirklich alle Eingaben.',
        ),
        text('Diese Website nutzt beides. Die Chiffren werden mit vielen zufälligen Eingaben getestet. Kleine Beispiele wie das UND-Gatter aus Woche 2 prüft ein Test für alle Fälle:'),
        mathe('2^5 = 32'),
        text('Fünf Bits, 32 Kombinationen, keine Lücke. Für dieses eine Gatter ist das ein echter Beweis.'),
      ],
    },
    {
      titel: 'Teststufen (Zusatz aus alten Klausuren)',
      bloecke: [
        text('Zu jeder Phase der Entwicklung passt eine Teststufe. Man nennt das V-Modell:'),
        tabelle(
          ['Teststufe', 'prüft gegen', 'Beispiel'],
          [
            ['Unit-Test', 'Entwurf eines einzelnen Moduls', 'die Methode porto'],
            ['Integrationstest', 'Zusammenspiel und Schnittstellen', 'Porto und Warenkorb gemeinsam'],
            ['Systemtest', 'Anforderungen an das ganze System', 'eine Bestellung von Anfang bis Ende'],
            ['Akzeptanztest', 'Wünsche des Kunden', 'der Kunde arbeitet einen Tag damit'],
          ],
        ),
      ],
    },
  ],
  fehler: [
    'Einen Testfall ohne erwartetes Ergebnis aufschreiben. Dann ist es nur ein Ausprobieren.',
    'Das erwartete Ergebnis aus dem Programm ablesen. Es muss aus der **Spezifikation** kommen, sonst testet sich der Fehler selbst.',
    'Nur gültige Eingaben testen. Angreifer schicken die anderen.',
    'In einem negativen Test mehrere Fehler auf einmal einbauen. Dann weiß man nicht, welcher erkannt wurde.',
  ],
  fragen: [
    {
      frage: 'Ein Feld nimmt Monate von 1 bis 12 an. Welche Randwerte testest du?',
      antwort: '0, 1, 12 und 13. Dazu einen mittleren Wert wie 6 und eine negative Zahl.',
    },
    {
      frage: 'Eine Testsuite mit 10 000 Fällen läuft fehlerfrei durch. Alle Eingaben liegen zwischen 10 und 90. Was sagst du dazu?',
      antwort: 'Viele Fälle aus derselben Klasse bringen kaum mehr als einer. Es fehlen Ränder und ungültige Werte.',
    },
    {
      frage: 'Wie viele Tests brauchst du, um eine Methode mit drei `boolean`-Parametern vollständig zu prüfen?',
      antwort: '$2^3 = 8$. Hier lohnt es sich, wirklich alle zu schreiben.',
    },
  ],
};

export default thema;
