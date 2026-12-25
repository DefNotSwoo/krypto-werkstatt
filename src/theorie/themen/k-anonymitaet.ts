import { liste, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Namen aus einer Tabelle zu streichen macht sie nicht anonym. Wer dein Alter, deine Postleitzahl und dein Geschlecht kennt, findet deine Zeile oft trotzdem. In den USA reichen Postleitzahl, Geschlecht und Geburtsdatum je nach Studie für 63 bis 87 % der Menschen.',
    ),
    text(
      'k-Anonymität ist ein einfacher Gegenentwurf: Jede Zeile soll in einer Gruppe von mindestens $k$ gleich aussehenden Zeilen verschwinden. Wie gut das schützt und wo es versagt, zeigt dieses Thema.',
    ),
  ],
  begriffe: [
    { wort: 'Pseudonymisiert', text: 'Der Name ist durch eine Kennung ersetzt. Mit Zusatzwissen lässt sich die Person wiederfinden.' },
    { wort: 'Anonymisiert', text: 'Die Person ist auch mit Zusatzwissen nicht mehr mit vertretbarem Aufwand zu finden. Das ist viel schwerer zu erreichen.' },
    {
      wort: 'Quasi-Identifikator',
      englisch: 'quasi-identifier',
      text: 'Merkmale, die einzeln harmlos sind, zusammen aber auf eine Person zeigen und anderswo bekannt sein können.',
    },
    { wort: 'Sensibles Attribut', englisch: 'sensitive attribute', text: 'Der Wert, den niemand einer Person zuordnen soll.' },
    { wort: 'Unterdrücken', englisch: 'suppression', text: 'Einen Wert ganz weglassen.' },
    { wort: 'Verallgemeinern', englisch: 'generalization', text: 'Einen Wert gröber machen, etwa 27 zu „20 bis 29“.' },
  ],
  formeln: [
    {
      name: 'k-Anonymität',
      formel: 'k = min_{g} n_g',
      zeichen: [
        ['k', 'Größe der kleinsten Gruppe'],
        ['min', 'der kleinste Wert über alle Gruppen'],
        ['g', 'Gruppe von Zeilen mit denselben Quasi-Identifikatoren'],
        ['n', 'Anzahl der Zeilen in dieser Gruppe'],
      ],
      gilt: 'Es zählen nur die Spalten, die man vorher als Quasi-Identifikatoren festgelegt hat. Eine einzige kleine Gruppe verdirbt das Ergebnis.',
    },
    {
      name: 'l-Diversität',
      formel: 'l = min_{g} d_g',
      zeichen: [
        ['l', 'kleinste Vielfalt über alle Gruppen'],
        ['min', 'der kleinste Wert über alle Gruppen'],
        ['g', 'Gruppe von Zeilen'],
        ['d', 'Anzahl verschiedener sensibler Werte in dieser Gruppe'],
      ],
      gilt: 'Bei $l = 1$ gibt es eine Gruppe, in der alle denselben sensiblen Wert haben. Dort ist die Gruppengröße egal.',
    },
  ],
  beispiel: {
    titel: 'Eine Umfrage in der Firma',
    bloecke: [
      text('Gefragt wurde, wer eine neue Stelle sucht. Alle Daten sind erfunden. Ohne Namen, aber sonst unverändert:'),
      tabelle(
        ['Alter', 'Postleitzahl', 'Antwort'],
        [
          ['24', '10115', 'bleibt'],
          ['27', '10117', 'sucht'],
          ['29', '10119', 'bleibt'],
          ['41', '20095', 'sucht'],
          ['45', '20097', 'sucht'],
          ['48', '20099', 'sucht'],
        ],
      ),
      text('Jede Zeile ist einmalig, also $k = 1$. Wer weiß, dass ein Kollege 27 ist, kennt seine Antwort. Jetzt verallgemeinert:'),
      tabelle(
        ['Alter', 'Postleitzahl', 'Antwort'],
        [
          ['20 bis 29', '101xx', 'bleibt'],
          ['20 bis 29', '101xx', 'sucht'],
          ['20 bis 29', '101xx', 'bleibt'],
          ['40 bis 49', '200xx', 'sucht'],
          ['40 bis 49', '200xx', 'sucht'],
          ['40 bis 49', '200xx', 'sucht'],
        ],
      ),
      text('Es gibt zwei Gruppen mit je 3 Zeilen, also $k = 3$. In der ersten bleibt offen, wer sucht. In der zweiten suchen **alle**. Wer zwischen 40 und 49 ist, wird trotz $k = 3$ verraten, denn hier ist $l = 1$.'),
    ],
  },
  mehr: [
    {
      titel: 'Drei Wege, wie es schiefgeht',
      bloecke: [
        liste(
          '**Gleiche Werte in der Gruppe:** wie im Beispiel. Man muss die genaue Zeile gar nicht kennen.',
          '**Hintergrundwissen:** Bleiben zwei Möglichkeiten übrig und eine davon ist ausgeschlossen, steht die andere fest.',
          '**Querverknüpfung:** Dieselbe Person steckt in zwei veröffentlichten Tabellen. Jede ist für sich k-anonym, aber nur ein Wert kommt in beiden passenden Gruppen vor.',
        ),
        text('Ein bekannter Fall ist der Netflix-Preis: 2006 wurden Filmbewertungen ohne Namen veröffentlicht. Forschende verglichen sie mit öffentlichen Bewertungen auf einer anderen Seite und fanden einzelne Personen wieder.'),
      ],
    },
    {
      titel: 'Nutzen gegen Schutz',
      bloecke: [
        text('Je gröber die Daten, desto besser der Schutz und desto weniger lässt sich damit anfangen. Eine Tabelle, in der überall nur Sternchen stehen, ist perfekt anonym und völlig wertlos.'),
        text('Außerdem muss man vorher raten, was ein Angreifer weiß. Diese Annahme kann morgen falsch sein, die veröffentlichten Daten bleiben aber in der Welt.'),
      ],
    },
  ],
  fehler: [
    'k-Anonymität gilt immer nur **für bestimmte Spalten**. Ohne diese Angabe ist die Aussage unvollständig.',
    'Entscheidend ist die kleinste Gruppe, nicht der Durchschnitt.',
    '„Mindestens k Zeilen“ heißt einschließlich der eigenen. Es müssen also $k - 1$ andere genauso aussehen.',
    'Zeilen nicht mit Personen verwechseln. Steht jemand dreimal in der Tabelle, schützt eine Gruppe aus drei Zeilen gar nichts.',
  ],
  fragen: [
    {
      frage: 'Eine Tabelle hat Gruppen mit 8, 5, 12 und 2 Zeilen. Wie groß ist $k$?',
      antwort: '2, die kleinste Gruppe zählt. Unterdrückt man deren zwei Zeilen, steigt der Wert auf 5.',
    },
    {
      frage: 'Wie erreicht man für jede Tabelle mit 50 Zeilen ein $k$ von 50, und was ist der Preis?',
      antwort: 'Man unterdrückt alle Quasi-Identifikatoren, dann ist alles eine Gruppe. Zusammenhänge etwa mit dem Alter sind danach nicht mehr erkennbar.',
    },
    {
      frage: 'Hilft es, $k$ von 3 auf 10 zu erhöhen, wenn in einer Gruppe alle denselben sensiblen Wert haben?',
      antwort: 'Nur, wenn dadurch andere Werte in die Gruppe kommen. Die Gruppengröße allein ändert nichts, es fehlt an Vielfalt.',
    },
  ],
};

export default thema;
