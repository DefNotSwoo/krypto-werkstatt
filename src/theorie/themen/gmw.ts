import { bild, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'XOR auf geteilten Bits ist umsonst, UND ist das eigentliche Problem. Das Protokoll von Goldreich, Micali und Wigderson, kurz GMW, löst es mit einem Baustein, der auf den ersten Blick unmöglich klingt.',
    ),
    text(
      'Stell dir einen Automaten mit vier verschlossenen Fächern vor. Du darfst genau eins öffnen. Wer ihn befüllt hat, erfährt nicht, welches, und du erfährst nichts über die anderen drei. Dieser Automat heißt Oblivious Transfer.',
    ),
  ],
  begriffe: [
    {
      wort: 'Oblivious Transfer',
      englisch: 'OT',
      text: 'Eine Seite hat mehrere Nachrichten, die andere bekommt genau eine davon. Die erste erfährt nicht, welche, die zweite nichts über die übrigen.',
    },
    { wort: 'GMW', text: 'Protokoll, mit dem zwei Personen jeden Schaltkreis aus XOR und UND auf geteilten Bits auswerten.' },
    { wort: 'Leitung', englisch: 'wire', text: 'Verbindung zwischen zwei Gattern. Auf jeder Leitung liegt ein Bit, aufgeteilt in zwei Anteile.' },
  ],
  formeln: [
    {
      name: 'Die vier Nachrichten',
      formel: 'n_{u v} = ((x_1 ⊕ u) ⊙ (y_1 ⊕ v)) ⊕ r',
      zeichen: [
        ['n', 'Nachricht für den Fall, dass die andere Seite die Anteile u und v hat'],
        ['u', 'möglicher Wert von $x_2$, also 0 oder 1'],
        ['v', 'möglicher Wert von $y_2$, also 0 oder 1'],
        ['x', 'Anteil der ersten Eingabe, den Xenia hat'],
        ['y', 'Anteil der zweiten Eingabe, den Xenia hat'],
        ['r', 'Zufallsbit, das nur Xenia kennt'],
      ],
      gilt: 'Xenia kennt $x_2$ und $y_2$ nicht. Sie bereitet deshalb alle vier Fälle vor.',
    },
    {
      name: 'Anteile am Ergebnis',
      formel: ['z_1 = r', 'z_2 = n_{x_2 y_2}', 'z_1 ⊕ z_2 = x ⊙ y'],
      zeichen: [
        ['z', 'Anteile des Ergebnisses. $z_1$ hat Xenia, $z_2$ hat Yusuf.'],
        ['r', 'Zufallsbit von Xenia'],
        ['n', 'die Nachricht, die Yusuf per Oblivious Transfer abholt'],
        ['x', 'erste Eingabe, mit Index 2 der Anteil von Yusuf'],
        ['y', 'zweite Eingabe, mit Index 2 der Anteil von Yusuf'],
      ],
      gilt: 'Das $r$ kommt zweimal vor und hebt sich auf.',
    },
  ],
  beispiel: {
    titel: 'Wollen beide ins Kino?',
    bloecke: [
      text('Xenia und Yusuf möchten nur wissen, ob **beide** wollen. Eine Absage soll niemandem peinlich sein. Gesucht ist also $x ⊙ y$. Xenia will ($x = 1$), Yusuf nicht ($y = 0$).'),
      text('Aufgeteilt wird mit $x_1 = 1$, $x_2 = 0$, $y_1 = 1$ und $y_2 = 1$. Xenia würfelt $r = 1$ und füllt den Automaten:'),
      tabelle(
        ['x₂', 'y₂', 'Rechnung', 'Nachricht'],
        [
          ['0', '0', '(1 ⊙ 1) ⊕ 1', '0'],
          ['0', '1', '(1 ⊙ 0) ⊕ 1', '1'],
          ['1', '0', '(0 ⊙ 1) ⊕ 1', '1'],
          ['1', '1', '(0 ⊙ 0) ⊕ 1', '1'],
        ],
      ),
      bild({
        beschreibung:
          'Xenia kennt x1, y1 und r und legt vier Nachrichten in den Oblivious Transfer. Yusuf kennt x2 und y2, fragt damit eine Nachricht ab und bekommt genau diese.',
        breite: 360,
        hoehe: 175,
        kaesten: [
          { ort: [72, 25], breite: 134, text: 'Xenia: x₁, y₁, r' },
          { ort: [290, 25], breite: 130, text: 'Yusuf: x₂, y₂' },
          { ort: [180, 90], breite: 150, text: 'Oblivious Transfer', betont: true },
          { ort: [72, 155], breite: 134, text: 'Anteil z₁ = r' },
          { ort: [290, 155], breite: 130, text: 'Anteil z₂' },
        ],
        pfeile: [
          [[60, 40], [60, 90], [105, 90]],
          [[310, 40], [310, 82], [255, 82]],
          [[255, 98], [290, 98], [290, 140]],
          [[30, 40], [30, 140]],
        ],
      }),
      text('Yusuf hat $x_2 = 0$ und $y_2 = 1$. Er holt sich die zweite Zeile und bekommt eine 1. Zusammengelegt ergibt das:'),
      mathe('z_1 ⊕ z_2 = 1 ⊕ 1 = 0'),
      text('Kein Kino. Yusuf weiß nicht, ob Xenia gewollt hätte, denn sein eigenes Nein erklärt das Ergebnis schon. Xenia dagegen kann es sich denken: Sie wollte, das Ergebnis ist trotzdem 0. Das verrät das Ergebnis selbst, nicht das Protokoll.'),
    ],
  },
  mehr: [
    {
      titel: 'Warum niemand mehr erfährt',
      bloecke: [
        liste(
          '**Yusuf** sieht eine einzige Nachricht. Sie ist mit dem Zufallsbit $r$ verschleiert, also für ihn eine Münze.',
          '**Xenia** sieht gar nichts, denn der Transfer verrät ihr nicht, welches Fach geöffnet wurde.',
          'Beides gilt, solange sich alle an die Regeln halten. Gegen bösartige Teilnehmer braucht es zusätzliche Kontrollen.',
        ),
      ],
    },
    {
      titel: 'Ein ganzer Schaltkreis',
      bloecke: [
        text('Für größere Rechnungen geht man Gatter für Gatter vor:'),
        liste(
          'Jede Eingabe wird in zwei Anteile zerlegt.',
          'Beide Seiten haben dieselbe Kopie des Schaltkreises und tragen ihre Anteile auf den Leitungen ein.',
          'XOR-Gatter rechnet jede Seite für sich.',
          'Für jedes UND-Gatter gibt es einen Oblivious Transfer.',
          'Erst ganz am Ende legen beide ihre Anteile der Ausgabe zusammen.',
        ),
        text('Dabei gilt auf jeder Leitung immer dieselbe Regel: Das XOR beider Anteile ist der echte Wert. Die Kosten hängen fast nur von der Zahl der UND-Gatter ab.'),
      ],
    },
    {
      titel: 'Wie kann so ein Transfer funktionieren?',
      bloecke: [
        text('Die Grundidee mit Public-Key-Verschlüsselung und zwei Nachrichten: Yusuf schickt zwei öffentliche Schlüssel, besitzt aber nur zu **einem** den privaten. Xenia verschlüsselt jede Nachricht mit dem passenden Schlüssel. Yusuf kann genau eine lesen, und Xenia sieht den Schlüsseln nicht an, zu welchem er den privaten hat.'),
      ],
    },
  ],
  fehler: [
    'Das Zufallsbit $r$ für jedes UND-Gatter neu würfeln. Sonst lassen sich Nachrichten vergleichen.',
    'Zwischenergebnisse nicht zusammenlegen. Aufgedeckt wird nur die Ausgabe.',
    'In der Tabelle stehen Yusufs Anteile $x_2$ und $y_2$, nicht die Eingaben $x$ und $y$.',
  ],
  fragen: [
    {
      frage: 'Xenia hat $x_1 = 0$, $y_1 = 0$ und $r = 0$. Welche Nachricht bekommt Yusuf mit $x_2 = 1$ und $y_2 = 1$?',
      antwort: '$((0 ⊕ 1) ⊙ (0 ⊕ 1)) ⊕ 0 = 1$. Das passt, denn beide Eingaben sind $0 ⊕ 1 = 1$.',
    },
    {
      frage: 'Ein Schaltkreis hat 100 XOR-Gatter und 7 UND-Gatter. Wie viele Oblivious Transfers braucht GMW?',
      antwort: '7, einen je UND-Gatter. Die XOR-Gatter kosten keine Nachricht.',
    },
    {
      frage: 'Was ginge schief, wenn Xenia das $r$ wegließe?',
      antwort: 'Yusuf bekäme das Ergebnis des Gatters im Klartext. Mitten in einer größeren Rechnung wäre das ein Zwischenwert, den niemand sehen soll.',
    },
  ],
};

export default thema;
