import { bild, liste, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

/** Badewanne als Linienzug: fallend, flach, steigend. */
const WANNE = Array.from({ length: 57 }, (_, i): [number, number] => {
  const x = i / 56;
  const hoehe = 0.18 + 0.75 * Math.exp(-14 * x) + 0.75 * Math.exp(-14 * (1 - x));
  return [Math.round(45 + 290 * x), Math.round(170 - 150 * hoehe)];
});

const thema: Thema = {
  worum: [
    text(
      'Bisher war der Gegner ein Mensch mit Absicht. Hier ist es der Zufall: Bauteile altern, Drähte brechen, und Programme enthalten Fehler. Ein System soll trotzdem niemanden gefährden.',
    ),
    text(
      'Das Wort „Fehler“ ist dafür zu ungenau. Zwischen einem defekten Bauteil und einem Unfall liegen mehrere Schritte. Wer sie auseinanderhält, weiß, wo man die Kette unterbrechen kann.',
    ),
  ],
  begriffe: [
    { wort: 'Fehlerursache', englisch: 'fault', text: 'Der Defekt selbst. Er kann lange unbemerkt schlafen (dormant) und wird irgendwann aktiv.' },
    { wort: 'Fehlerzustand', englisch: 'error', text: 'Ein Teil des Systems ist in einem Zustand, der nicht der Spezifikation entspricht, etwa ein falscher Wert.' },
    { wort: 'Ausfall', englisch: 'failure', text: 'Die verlangte Funktion wird nach außen hin nicht oder falsch erbracht.' },
    { wort: 'Funktionale Sicherheit', englisch: 'functional safety', text: 'Auch bei einem Ausfall bleibt das System in einem sicheren Zustand oder geht in ihn über.' },
    { wort: 'Zufälliger Fehler', text: 'Tritt durch Alterung oder äußere Einflüsse auf. Man kann ihn nicht verhindern, nur damit rechnen.' },
    { wort: 'Systematischer Fehler', text: 'Steckt im Entwurf, im Programm oder in der Fertigung. Er tritt unter gleichen Bedingungen immer wieder auf.' },
  ],
  formeln: [],
  beispiel: {
    titel: 'Ein Heizlüfter, drei Schritte',
    bloecke: [
      tabelle(
        ['Schritt', 'Was passiert'],
        [
          ['Fehlerursache', 'Im Temperaturfühler ist ein Draht gebrochen.'],
          ['Fehlerzustand', 'Die Steuerung liest dauerhaft 0 Grad.'],
          ['Ausfall', 'Der Lüfter heizt immer weiter und schaltet nie ab.'],
        ],
      ),
      text('An jeder Stelle kann man eingreifen. Ein besserer Draht vermeidet die Ursache. Eine Prüfung „0 Grad im Wohnzimmer ist unglaubwürdig“ erkennt den Zustand. Und eine Schmelzsicherung verhindert, dass aus dem Ausfall ein Brand wird.'),
      text('Solange niemand heizt, schläft der Fehler. Der Draht ist gebrochen, aber es gibt noch keinen falschen Wert und keinen Ausfall.'),
    ],
  },
  mehr: [
    {
      titel: 'Die Badewannenkurve',
      bloecke: [
        bild({
          beschreibung:
            'Verlauf der Ausfallrate über die Zeit: am Anfang hoch und schnell fallend, dann lange niedrig und fast gleichbleibend, am Ende wieder steigend. Die drei Abschnitte heißen Frühausfälle, Normalbetrieb und Alterung.',
          breite: 360,
          hoehe: 215,
          kaesten: [],
          kurven: [{ punkte: WANNE }],
          texte: [
            { ort: [26, 14], text: 'λ(t)' },
            { ort: [340, 184], text: 't' },
            { ort: [82, 200], text: 'früh' },
            { ort: [190, 200], text: 'normal' },
            { ort: [298, 200], text: 'Alter' },
          ],
          linien: [
            [[118, 20], [118, 170]],
            [[262, 20], [262, 170]],
          ],
          pfeile: [
            [[45, 170], [350, 170]],
            [[45, 170], [45, 8]],
          ],
        }),
        liste(
          '**Frühausfälle:** Fertigungsfehler zeigen sich bald. Deshalb lässt man wichtige Geräte vor der Auslieferung eine Weile laufen.',
          '**Normalbetrieb:** Es fällt selten und rein zufällig etwas aus. Die Ausfallrate ist fast konstant.',
          '**Alterung:** Verschleiß lässt die Rate wieder steigen. Rechtzeitig austauschen.',
        ),
        text('Auf der senkrechten Achse steht die **Ausfallrate** λ(t), nicht die Ausfallwahrscheinlichkeit. Letztere kann mit der Zeit nur steigen, sie sähe nie wie eine Wanne aus.'),
      ],
    },
    {
      titel: 'Vermeiden oder tolerieren?',
      bloecke: [
        liste(
          '**Fehlervermeidung:** sorgfältig entwerfen, prüfen, testen. Der wichtigste Weg bei Software.',
          '**Fehlertoleranz:** Reserven einbauen, sodass das System trotz Fehlern weiterläuft. Der übliche Weg bei Hardware.',
        ),
        text('Reserven helfen nur gegen zufällige Fehler. Zwei Rechner mit **demselben** Programmfehler versagen gleichzeitig. Genau das geschah 1996 beim ersten Flug der Ariane 5: Beide Navigationsrechner scheiterten mit gleicher Software an demselben zu großen Wert.'),
      ],
    },
  ],
  fehler: [
    'Fehlerursache (fault) und Ausfall (failure) vertauschen. Reihenfolge merken: Ursache, Zustand, Ausfall.',
    'Annehmen, dass jeder Defekt zum Ausfall führt. Viele bleiben folgenlos oder werden abgefangen.',
    'Die Badewannenkurve als Ausfallwahrscheinlichkeit beschriften.',
    'Safety und Security verwechseln. Hier geht es um Schutz vor Unfällen, nicht vor Angreifern.',
  ],
  fragen: [
    {
      frage: 'Ein Navi zeigt eine gesperrte Straße als frei an, weil die Karte alt ist. Du stehst vor einer Baustelle. Ordne die drei Begriffe zu.',
      antwort: 'Ursache: Die Karte wurde nicht aktualisiert. Zustand: Der gespeicherte Wert für die Straße ist falsch. Ausfall: Das Navi führt dich nicht ans Ziel.',
    },
    {
      frage: 'Ein Programm rechnet bei jedem Schaltjahr falsch. Zufällig oder systematisch?',
      antwort: 'Systematisch. Unter gleichen Bedingungen tritt der Fehler immer auf. Ein zweiter Rechner mit demselben Programm hilft nicht.',
    },
    {
      frage: 'Warum testen Hersteller Festplatten manchmal tagelang vor dem Verkauf?',
      antwort: 'Um die Frühausfälle im eigenen Haus zu haben. Verkauft wird dann aus dem flachen Teil der Badewannenkurve.',
    },
  ],
};

export default thema;
