import type { Zufall } from '../../../zufall/zufall';
import { js, klappe, liste, text } from '../../typen';
import type { Aufgabe, Block, Stufe } from '../../typen';
import type { Kette, Station } from './kette';
import * as leicht from './leicht';
import * as mittel from './mittel';
import * as schwer from './schwer';

const ERZEUGER: Record<Stufe, (zufall: Zufall) => Kette> = { leicht: leicht.leicht, mittel: mittel.mittel, schwer: schwer.schwer };
const BEFEHLE = { leicht: leicht.BEFEHLE, mittel: mittel.BEFEHLE, schwer: schwer.BEFEHLE };

/** Ein Hinweis besteht aus einem eingeklappten Teil je Station. */
const jeStation = (w: Kette, teil: (s: Station) => Block[]) => w.stationen.map((s) => klappe(s.titel, teil(s)));

/** In der Erklärung steht alles offen, mit dem Titel als Zwischenzeile. */
const offen = (w: Kette, teil: (s: Station) => Block[]) => w.stationen.flatMap((s) => [text(`**${s.titel}**`), ...teil(s)]);

const HINWEIS_VORAB = text('Klappe nur die Station auf, an der du gerade bist.');

const aufgabe: Aufgabe<Kette> = {
  id: 'meisterstueck',
  version: 1,
  titel: 'Das Meisterstück',
  kurz: 'Mehrere Schwachstellen hintereinander. Jede gelöste öffnet die nächste.',
  kategorie: 'finale',
  reihenfolge: 1,
  vorwissen: ['Mindestens eine Aufgabe aus jeder Kategorie'],
  punkte: { leicht: 300, mittel: 450, schwer: 650 },
  symbol: 'M14 5h20v4h8c0 9-4 14-10 15-1.500 3-3.500 4.500-5.500 5v6h7v8h-19v-8h7v-6c-2-.5-4-2-5.500-5-6-1-10-6-10-15h8zM10 12c.5 4 2 6.500 4.500 7.800-.5-2.300-.5-5-.5-7.800zM38 12h-4c0 2.800 0 5.500-.5 7.800C36 18.500 37.500 16 38 12z',

  erzeuge: (zufall, stufe) => ERZEUGER[stufe](zufall),
  flag: (w) => w.flag,

  geschichte: (w) => [
    text('Die Meisterin geht in den Ruhestand. Wer ihre Werkstatt übernehmen will, muss vorher zeigen, dass alle Handgriffe sitzen. Am Schwarzen Brett hängt ein einzelner verschlüsselter Zettel. Er führt zur nächsten Tür, und dahinter liegt schon das nächste Rätsel.'),
    text(`Es sind **${w.stationen.length} Stationen**. Jede hat eine andere Schwachstelle, und keine sagt dir vorher, welche.`),
  ],

  ziel: () => [text('Arbeite dich vom Zettel bis zur letzten Nachricht der Meisterin vor. Darin steht die Flag. Was du an einer Station herausfindest, brauchst du an der nächsten. Lies jede Antwort genau.')],

  material: (w) => w.material,
  orakel: (stufe) => BEFEHLE[stufe],

  hinweise: (w) => [
    [HINWEIS_VORAB, ...jeStation(w, (s) => s.denkanstoss)],
    [HINWEIS_VORAB, ...jeStation(w, (s) => s.ansatz)],
    [HINWEIS_VORAB, ...jeStation(w, (s) => s.schritt)],
    [...jeStation(w, (s) => s.ergebnis), text('Der ganze Weg in einem Programm:'), js(w.code), text(`Die Flag ist \`${w.flag}\`.`)],
  ],

  erklaerung: (w) => ({
    schwachstelle: [
      text(`${w.stationen.length} Fehler hintereinander. Jeder für sich wirkt klein, aber jeder gibt genau das heraus, was der nächste Schritt braucht. So laufen auch echte Angriffe oft ab.`),
      ...offen(w, (s) => s.schwachstelle),
    ],
    mathematik: offen(w, (s) => s.mathematik),
    angriff: [...offen(w, (s) => s.angriff), text(`Ergebnis: \`${w.flag}\``)],
    absicherung: [
      liste(...w.stationen.map((s) => s.absicherung)),
      text('Und für das Ganze: Sicherheit in mehreren Schichten bauen. Ein einzelner Fehler darf nicht gleich die nächste Tür öffnen. Geheimnisse gehören nicht in Nachrichten, die mit einem anderen schwachen Verfahren geschützt sind.'),
    ],
  }),
};

export default aufgabe;
