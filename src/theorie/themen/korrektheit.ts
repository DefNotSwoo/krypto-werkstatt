import { liste, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Tut ein Programm, was vereinbart war, nennt man es korrekt. Diese Vereinbarung heißt Spezifikation. Ohne sie ist die Frage „Ist das richtig?“ gar nicht zu beantworten.',
    ),
    text(
      'Ein Taschenrechner, der 7 geteilt durch 2 mit 3 beantwortet, ist korrekt, wenn ganze Zahlen vereinbart waren. Ob das jemand haben wollte, ist eine andere Frage. Für beide gibt es einen eigenen Namen.',
    ),
  ],
  begriffe: [
    { wort: 'Spezifikation', englisch: 'specification', text: 'Genaue Beschreibung, was ein System leisten soll.' },
    { wort: 'Korrektheit', englisch: 'correctness', text: 'Das Programm erfüllt seine Spezifikation. Korrekt ist es also immer nur **bezüglich** einer Spezifikation.' },
    { wort: 'Verifikation', englisch: 'verification', text: 'Prüft gegen die Spezifikation: Bauen wir das Produkt **richtig**?' },
    { wort: 'Validierung', englisch: 'validation', text: 'Prüft gegen die wirklichen Bedürfnisse: Bauen wir das **richtige** Produkt?' },
    { wort: 'Statisch und dynamisch', text: 'Statische Verfahren untersuchen das Programm, ohne es auszuführen. Dynamische lassen es laufen.' },
  ],
  formeln: [],
  beispiel: {
    titel: 'Ein Fahrkartenautomat',
    bloecke: [
      text('In der Spezifikation steht: „Nach 20 Sekunden ohne Eingabe wird der Vorgang abgebrochen.“'),
      tabelle(
        ['Beobachtung', 'Frage dahinter', 'Name'],
        [
          ['Eine Stoppuhr zeigt, dass der Abbruch nach 20 Sekunden kommt.', 'Stimmt es mit der Vorgabe überein?', 'Verifikation'],
          ['Ältere Menschen schaffen die Eingabe in 20 Sekunden nicht.', 'Hilft es den Leuten?', 'Validierung'],
          ['Ein Programm sucht im Quelltext nach nie benutzten Variablen.', 'Werden Regeln eingehalten?', 'Verifikation, statisch'],
          ['Der Auftraggeber probiert den Automaten am Bahnhof aus.', 'Ist es das, was wir wollten?', 'Validierung'],
        ],
      ),
      text('Der Automat ist korrekt und trotzdem schlecht. Der Fehler steckt in der Spezifikation. Verifikation kann so etwas grundsätzlich nicht finden.'),
    ],
  },
  mehr: [
    {
      titel: 'Welche Verfahren gibt es?',
      bloecke: [
        tabelle(
          ['Verfahren', 'Idee', 'Kann Korrektheit beweisen?'],
          [
            ['Testen', 'ausführen und Ergebnis vergleichen', 'nein'],
            ['Code-Review', 'Menschen lesen den Quelltext', 'nein'],
            ['Statische Analyse', 'ein Werkzeug sucht typische Fehlermuster', 'nur für einzelne Eigenschaften'],
            ['Model Checking', 'alle Abläufe eines Modells werden geprüft', 'ja, für das Modell und die Formel'],
            ['Beweisen', 'mathematischer Beweis, oft mit Hilfe des Rechners', 'ja'],
            ['Runtime Verification', 'ein Beobachter prüft den laufenden Betrieb', 'nein, aber er meldet Verstöße'],
          ],
        ),
      ],
    },
    {
      titel: 'Warum das zur Sicherheit gehört',
      bloecke: [
        liste(
          'Die meisten Sicherheitslücken sind gewöhnliche Programmierfehler an ungewöhnlicher Stelle.',
          'Ein Angreifer sucht gezielt die Eingabe, an die niemand gedacht hat. Er testet also besser als das Team.',
          'Bei Verschlüsselung sieht ein falsches Ergebnis genauso zufällig aus wie ein richtiges. Ohne Vergleichswerte fällt der Fehler nicht auf.',
        ),
      ],
    },
  ],
  fehler: [
    'Verifikation und Validierung vertauschen. Merkhilfe: Veri**fik**ation prüft gegen die Spezi**fik**ation.',
    '„Korrekt“ und „brauchbar“ gleichsetzen. Ein Programm kann das eine ohne das andere sein.',
    'Eine lückenhafte Spezifikation für harmlos halten. Zu allem, was nicht darinsteht, ist jedes Verhalten korrekt.',
  ],
  fragen: [
    {
      frage: 'Kann ein Programm, das bei jeder Eingabe abstürzt, korrekt sein?',
      antwort: 'Ja, falls die Spezifikation das erlaubt oder gar nichts fordert. Sinnvoll ist es deshalb noch lange nicht.',
    },
    {
      frage: 'Ein Team lässt eine Bedienoberfläche von fünf Testpersonen ausprobieren und schaut zu, wo sie hängen bleiben. Was ist das?',
      antwort: 'Validierung. Geprüft wird nicht die Übereinstimmung mit einem Dokument, sondern ob Menschen damit zurechtkommen.',
    },
    {
      frage: 'Ist ein Integrationstest Verifikation oder Validierung?',
      antwort: 'Verifikation, denn er prüft, ob Bausteine über ihre vereinbarten Schnittstellen richtig zusammenarbeiten.',
    },
  ],
};

export default thema;
