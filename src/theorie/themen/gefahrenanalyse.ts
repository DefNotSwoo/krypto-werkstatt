import { bild, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Nicht jedes Gerät muss gleich sicher sein. Eine Kaffeemaschine darf öfter versagen als eine Bremse. Eine Gefahrenanalyse klärt, was passieren kann, wie schlimm es wäre und wie viel Aufwand sich lohnt.',
    ),
    text(
      'Zwei Werkzeuge helfen dabei. Das eine fragt vorwärts: „Was, wenn dieses Teil ausfällt?“ Das andere rückwärts: „Wie könnte dieser Unfall zustande kommen?“',
    ),
  ],
  begriffe: [
    { wort: 'Risiko', englisch: 'risk', text: 'Verbindung aus Schwere eines Schadens und Häufigkeit seines Eintretens.' },
    { wort: 'SIL', englisch: 'safety integrity level', text: 'Vier Stufen dafür, wie zuverlässig eine Sicherheitsfunktion sein muss. SIL 4 ist die strengste.' },
    { wort: 'ASIL', text: 'Das Gegenstück für Autos, von A bis D. D ist die strengste Stufe. QM heißt: Normale Qualitätssicherung genügt.' },
    { wort: 'Ereignisbaum', englisch: 'event tree', text: 'Startet bei einem Ereignis und verfolgt vorwärts, wozu es führen kann (bottom-up).' },
    { wort: 'Fehlerbaum', englisch: 'fault tree', text: 'Startet beim Unfall und sucht rückwärts nach Ursachen, verbunden durch UND und ODER (top-down).' },
  ],
  formeln: [
    {
      name: 'UND im Fehlerbaum',
      formel: 'P_{und} = p_1 · p_2',
      zeichen: [
        ['P', 'Wahrscheinlichkeit am Ausgang des Gatters'],
        ['und', 'beide Ursachen müssen eintreten'],
        ['p', 'Wahrscheinlichkeiten der Ursachen'],
      ],
      gilt: 'Die Ursachen sind unabhängig.',
    },
    {
      name: 'ODER im Fehlerbaum',
      formel: 'P_{oder} = 1 - (1 - p_1) · (1 - p_2)',
      zeichen: [
        ['P', 'Wahrscheinlichkeit am Ausgang des Gatters'],
        ['oder', 'eine der Ursachen genügt'],
        ['p', 'Wahrscheinlichkeiten der Ursachen'],
      ],
      gilt: 'Die Ursachen sind unabhängig. Für kleine Werte ist das fast $p_1 + p_2$.',
    },
    {
      name: 'Faustregel für SIL bei Dauerbetrieb',
      formel: 'P_{Stunde} < 10^{-(n + 4)}',
      zeichen: [
        ['P', 'Wahrscheinlichkeit eines gefährlichen Ausfalls'],
        ['Stunde', 'pro Betriebsstunde'],
        ['n', 'SIL-Stufe von 1 bis 4'],
      ],
      gilt: 'Jede Stufe ist zehnmal strenger als die vorige. SIL 4 verlangt also weniger als $10^{-8}$ pro Stunde.',
    },
  ],
  beispiel: {
    titel: 'Der Serverraum überhitzt',
    bloecke: [
      text('Das passiert nur, wenn die Kühlung ausfällt **und** niemand gewarnt wird. Die Kühlung fällt aus, wenn der Strom fehlt **oder** der Kompressor defekt ist:'),
      bild({
        beschreibung:
          'Fehlerbaum. Oben: Raum überhitzt. Darunter ein UND aus Kühlung aus und Alarm versagt. Kühlung aus ist ein ODER aus Strom weg und Kompressor defekt.',
        breite: 360,
        hoehe: 265,
        kaesten: [
          { ort: [200, 20], breite: 130, text: 'Raum überhitzt' },
          { ort: [200, 75], breite: 56, text: 'UND', betont: true },
          { ort: [115, 130], breite: 110, text: 'Kühlung aus' },
          { ort: [290, 130], breite: 120, text: 'Alarm versagt' },
          { ort: [115, 185], breite: 56, text: 'ODER', betont: true },
          { ort: [52, 245], breite: 96, text: 'Strom weg' },
          { ort: [185, 245], breite: 140, text: 'Kompressor defekt' },
        ],
        linien: [
          [[200, 35], [200, 60]],
          [[200, 75], [115, 130]],
          [[200, 75], [290, 130]],
          [[115, 145], [115, 170]],
          [[115, 185], [52, 245]],
          [[115, 185], [185, 245]],
        ],
        pfeile: [],
      }),
      text('Mit erfundenen Werten für ein Jahr: Strom 0,01, Kompressor 0,02, Alarm 0,05. Von unten nach oben:'),
      mathe('P_{Kühlung} = 1 - 0,99 · 0,98 = 0,0298'),
      mathe('P_{überhitzt} = 0,0298 · 0,05 = 0,00149'),
      text('Also etwa 0,15 %. Der Baum zeigt auch, wo sich Geld lohnt: Ein zweiter, unabhängiger Alarm senkt den Wert um den Faktor 20. Ein doppelt so guter Kompressor nur um etwa ein Drittel.'),
    ],
  },
  mehr: [
    {
      titel: 'Wie man die nötige Stufe findet',
      bloecke: [
        text('Man schätzt mehrere Fragen ein und liest das Ergebnis aus einer Tabelle der Norm ab. Bei Autos (ISO 26262) sind es drei:'),
        tabelle(
          ['Frage', 'Kürzel', 'harmlos', 'schlimm'],
          [
            ['Wie schwer sind die Folgen?', 'S', 'keine Verletzung', 'Lebensgefahr'],
            ['Wie oft kommt die Situation vor?', 'E', 'fast nie', 'bei jeder Fahrt'],
            ['Kann der Fahrer es noch abfangen?', 'C', 'leicht', 'kaum'],
          ],
        ),
        text('Nur wenn alle drei schlimm ausfallen, kommt die höchste Stufe heraus. Eine Lenkhilfe landet dort, eine Innenbeleuchtung nicht.'),
        text('Normen anzuwenden ist oft freiwillig. Nach einem Unfall wird aber gefragt, ob man den Stand der Technik eingehalten hat, und den beschreiben sie.'),
      ],
    },
    {
      titel: 'Vorwärts und rückwärts',
      bloecke: [
        tabelle(
          ['', 'Ereignisbaum', 'Fehlerbaum'],
          [
            ['Start', 'ein auslösendes Ereignis', 'ein unerwünschtes Ergebnis'],
            ['Richtung', 'vorwärts, bottom-up', 'rückwärts, top-down'],
            ['Frage', 'Wozu kann das führen?', 'Wie konnte das passieren?'],
            ['Stärke', 'findet unerwartete Folgen', 'findet Kombinationen von Ursachen'],
          ],
        ),
        liste(
          'Beide ergänzen sich. Man benutzt sie nacheinander.',
          'Die Wahrscheinlichkeiten sind oft nur Schätzungen. Der größte Nutzen ist, dass man systematisch nachdenkt.',
        ),
      ],
    },
  ],
  fehler: [
    'Beim ODER einfach addieren. Bei großen Werten kommt sonst mehr als 1 heraus, etwa bei 0,7 und 0,6.',
    'Unabhängigkeit annehmen, wo keine ist. Hängt der Alarm am selben Stromnetz wie die Kühlung, fallen beide zusammen aus.',
    'SIL und ASIL gleichsetzen. Es sind verschiedene Normen, man kann sie nur grob vergleichen.',
    'UND und ODER vertauschen. Kontrolle: UND macht seltener, ODER macht häufiger.',
  ],
  fragen: [
    {
      frage: 'Im Beispiel hängt der Alarm am selben Stromnetz. Was ändert sich?',
      antwort: 'Fällt der Strom aus, versagen Kühlung und Alarm gemeinsam. Allein das passiert schon mit Wahrscheinlichkeit 0,01, das Risiko ist also mehr als sechsmal so groß wie berechnet.',
    },
    {
      frage: 'Zwei unabhängige Ursachen haben 0,1 und 0,2. Wie groß sind UND und ODER?',
      antwort: 'UND: $0,1 · 0,2 = 0,02$. ODER: $1 - 0,9 · 0,8 = 0,28$.',
    },
    {
      frage: 'Eine Sicherheitsfunktion versagt gefährlich mit $5 · 10^{-7}$ pro Stunde. Welche SIL-Stufe erreicht sie höchstens?',
      antwort: 'SIL 2, denn der Wert liegt unter $10^{-6}$, aber nicht unter $10^{-7}$.',
    },
  ],
};

export default thema;
