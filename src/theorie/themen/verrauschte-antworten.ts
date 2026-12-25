import { liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Statt eine Tabelle herauszugeben, beantwortet man nur Fragen über viele Menschen, zum Beispiel: Wie viele haben Ja gesagt? Doch auch solche Zahlen können Einzelne verraten, wenn man geschickt fragt.',
    ),
    text(
      'Die Lösung ist kontrolliertes Rauschen: Die Antwort ist absichtlich ein bisschen falsch. Für den Überblick macht das kaum etwas aus. Aber jede einzelne Person kann glaubhaft sagen: „Das muss nicht an mir liegen.“',
    ),
  ],
  begriffe: [
    { wort: 'Aggregation', text: 'Viele Werte zu einem zusammenfassen, etwa zu einer Summe oder einem Durchschnitt.' },
    { wort: 'Differenzangriff', englisch: 'differencing attack', text: 'Zwei Fragen stellen, die sich nur um eine Person unterscheiden, und die Antworten voneinander abziehen.' },
    { wort: 'Abstreitbarkeit', englisch: 'plausible deniability', text: 'Zu jeder Antwort gibt es eine glaubhafte andere Erklärung.' },
    {
      wort: 'Differential Privacy',
      text: 'Garantie, dass sich die Antworten kaum ändern, egal ob eine bestimmte Person in den Daten vorkommt.',
    },
    { wort: 'Laplace-Rauschen', text: 'Zufallszahlen, die sich symmetrisch um 0 häufen und nach außen schnell seltener werden.' },
  ],
  formeln: [
    {
      name: 'Differential Privacy',
      formel: 'P(M(D_1) = a) ≤ e^ε · P(M(D_2) = a)',
      zeichen: [
        ['P', 'Wahrscheinlichkeit'],
        ['M', 'das Verfahren, das verrauschte Antworten gibt'],
        ['D', 'zwei Datensätze, die sich nur in **einer** Person unterscheiden'],
        ['a', 'irgendeine mögliche Antwort'],
        ['e', 'Eulersche Zahl, etwa 2,718'],
        ['ε', 'Privatheitsbudget. Je kleiner, desto besser der Schutz.'],
      ],
      gilt: 'Die Ungleichung muss für alle Antworten und in beide Richtungen gelten. Bei stetigem Rauschen steht statt der Wahrscheinlichkeit die Dichte.',
    },
    {
      name: 'Stärke des Laplace-Rauschens',
      formel: 'b = frac{Δ}{ε}',
      zeichen: [
        ['b', 'Breite des Rauschens, zugleich die durchschnittliche Abweichung'],
        ['Δ', 'so stark kann eine einzelne Person die wahre Antwort höchstens ändern'],
        ['ε', 'Privatheitsbudget'],
      ],
      gilt: 'Beim Zählen ist $Δ = 1$, denn eine Person ändert die Anzahl höchstens um 1.',
    },
    {
      name: 'Münzwurf-Umfrage auswerten',
      formel: ['q = frac{1}{4} + frac{p}{2}', 'p = 2 · (q - frac{1}{4})'],
      zeichen: [
        ['q', 'beobachteter Anteil der Ja-Antworten'],
        ['p', 'wahrer Anteil'],
      ],
      gilt: 'Jede Person wirft heimlich eine Münze. Bei Kopf antwortet sie ehrlich. Bei Zahl wirft sie noch einmal und antwortet je nach Münze Ja oder Nein.',
    },
  ],
  beispiel: {
    titel: 'Wer hat schon einmal abgeschrieben?',
    bloecke: [
      text('Niemand gibt das gern zu. Mit der Münzwurf-Umfrage antworten 1000 Personen, 400 davon mit Ja.'),
      text('Von allen antwortet ein Viertel nur wegen der Münze mit Ja. Das rechnet man heraus:'),
      mathe('p = 2 · (0,4 - 0,25) = 0,3'),
      text('Etwa 30 % haben abgeschrieben. Trotzdem beweist ein einzelnes Ja nichts, es kann von der Münze kommen. So wahrscheinlich ist ein Ja:'),
      tabelle(
        ['Wahrheit', 'Wahrscheinlichkeit für „Ja“'],
        [
          ['hat abgeschrieben', '3/4'],
          ['hat nicht abgeschrieben', '1/4'],
        ],
      ),
      mathe('frac{3/4}{1/4} = 3'),
      text('Dieser Faktor 3 ist genau das $e^ε$ aus der Formel, also $ε = ln(3)$, das sind rund 1,1.'),
    ],
  },
  mehr: [
    {
      titel: 'Warum exakte Summen nicht reichen',
      bloecke: [
        text('Zwei harmlos klingende Fragen an die Personalabteilung:'),
        liste(
          'Wie hoch ist die Gehaltssumme aller 20 Leute im Team? Antwort: 64 300 Euro.',
          'Wie hoch ist sie ohne die Teamleitung? Antwort: 58 900 Euro.',
        ),
        mathe('64300 - 58900 = 5400'),
        text('Das Gehalt der Teamleitung steht damit fest, obwohl beide Antworten über viele Personen gingen. Runden hilft nur scheinbar: Fügt man so lange bekannte Fälle hinzu, bis die gerundete Zahl umspringt, verrät genau dieser Sprung den einen Unbekannten.'),
      ],
    },
    {
      titel: 'Das Budget geht zur Neige',
      bloecke: [
        text('Stellt man dieselbe Frage hundertmal und bildet den Durchschnitt, verschwindet das Rauschen. Deshalb zählt man mit:'),
        mathe('ε_{gesamt} = ε_1 + ε_2 + "…" + ε_n'),
        text('Ist das vorher festgelegte Budget verbraucht, gibt es keine weiteren Antworten. Das ist unbequem, aber ehrlich.'),
      ],
    },
  ],
  fehler: [
    'Differential Privacy verspricht nicht, dass man **nichts** über dich lernt. Sie verspricht, dass deine Teilnahme kaum einen Unterschied macht.',
    'Ein kleines ε heißt viel Schutz und viel Rauschen. Das verwechselt man leicht.',
    'Bei wenigen Personen überdeckt das Rauschen das Ergebnis. Das Verfahren braucht große Gruppen.',
  ],
  fragen: [
    {
      frage: 'Bei einer Münzwurf-Umfrage sagen 35 % Ja. Wie hoch ist der wahre Anteil ungefähr?',
      antwort: '$2 · (0,35 - 0,25) = 0,2$, also etwa 20 %.',
    },
    {
      frage: 'Wie breit ist das Laplace-Rauschen beim Zählen mit $ε = 0,1$?',
      antwort: '$frac{1}{0,1} = 10$. Die Antwort weicht im Durchschnitt um 10 ab. Bei 50 000 Gezählten ist das egal, bei 12 nicht.',
    },
    {
      frage: 'Warum genügt es nicht, für jede Antwort neu zu würfeln und unbegrenzt Fragen zuzulassen?',
      antwort: 'Das Rauschen hat den Mittelwert 0. Über viele Wiederholungen mittelt es sich heraus, und der wahre Wert bleibt übrig.',
    },
  ],
};

export default thema;
