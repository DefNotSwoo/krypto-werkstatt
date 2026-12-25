import { bild, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Bild } from '../../aufgaben/typen';
import type { Thema } from '../typen';

type Ort = [number, number];

/** Der Graph des Beispiels. Bilder und Tests benutzen dieselben Daten. */
export const KNOTEN: Record<string, { ort: Ort; anteil: number; summe: number }> = {
  a: { ort: [35, 85], anteil: 3, summe: 8 },
  b: { ort: [110, 85], anteil: 5, summe: 14 },
  c: { ort: [180, 30], anteil: 2, summe: 12 },
  d: { ort: [180, 140], anteil: 4, summe: 18 },
  e: { ort: [255, 30], anteil: 1, summe: 1 },
  f: { ort: [325, 85], anteil: -2, summe: 6 },
  g: { ort: [255, 140], anteil: 7, summe: 9 },
};
export const KANTEN = ['ab', 'bc', 'bd', 'cd', 'ce', 'dg', 'ef', 'fg'];
export const GEHEIM = ['b', 'f'];
export const NACHRICHT = 20;

function graph(beschreibung: string, beschriftung: (name: string) => string, betont: string[] = []) {
  const kaesten: Bild['kaesten'] = Object.entries(KNOTEN).map(([name, { ort }]) => ({
    ort,
    breite: 56,
    text: beschriftung(name),
    betont: betont.includes(name),
  }));
  return bild({
    beschreibung,
    breite: 360,
    hoehe: 170,
    kaesten,
    linien: KANTEN.map(([x, y]) => [KNOTEN[x].ort, KNOTEN[y].ort]),
    pfeile: [],
  });
}

const verbindungen = 'Verbunden sind a mit b, b mit c und d, c mit d und e, d mit g, e mit f und f mit g.';

const thema: Thema = {
  worum: [
    text(
      'Kann man einen Schlüssel öffentlich aushängen und trotzdem Geheimnisse empfangen? Dieses Verfahren zeigt mit einem Stadtplan, dass die Idee funktioniert. Zum Verschlüsseln reicht der Plan, zum Entschlüsseln braucht man ein Geheimnis darin.',
    ),
    text(
      'Es ist ein Modell zum Verstehen, kein sicheres Verfahren. Warum es trotz eines schweren Problems geknackt wird, ist der lehrreichste Teil.',
    ),
  ],
  begriffe: [
    { wort: 'Graph', text: 'Punkte (Knoten) und Verbindungen dazwischen (Kanten).' },
    { wort: 'Nachbarschaft', englisch: 'closed neighbourhood', text: 'Hier immer: ein Knoten **selbst** und alle, die direkt mit ihm verbunden sind.' },
    {
      wort: 'Perfect Code',
      englisch: 'perfect dominating set',
      text: 'Auswahl von Knoten, sodass in jeder Nachbarschaft **genau ein** ausgewählter liegt.',
    },
    { wort: 'Lineares Gleichungssystem', text: 'Mehrere Gleichungen, in denen die Unbekannten nur addiert und mit Zahlen malgenommen werden.' },
  ],
  formeln: [
    {
      name: 'Nachricht zerlegen',
      formel: 'm = sum_{v} b_v',
      zeichen: [
        ['m', 'Nachricht, eine Zahl'],
        ['v', 'läuft über alle Knoten'],
        ['b', 'zufälliger Anteil an diesem Knoten, darf auch negativ sein'],
      ],
      gilt: 'Alle Anteile bis auf einen werden gewürfelt. Der letzte gleicht aus.',
    },
    {
      name: 'Verschlüsseln',
      formel: 't_v = sum_{w ∈ N(v)} b_w',
      zeichen: [
        ['t', 'veröffentlichte Summe an diesem Knoten'],
        ['v', 'Knoten'],
        ['w', 'läuft über die Nachbarschaft'],
        ['N', 'Nachbarschaft des Knotens, er selbst gehört dazu'],
        ['b', 'Anteile'],
      ],
      gilt: 'Verschickt werden nur die Summen. Die Anteile löscht man.',
    },
    {
      name: 'Entschlüsseln',
      formel: 'm = sum_{v ∈ S} t_v',
      zeichen: [
        ['m', 'Nachricht'],
        ['S', 'der geheime Perfect Code'],
        ['v', 'läuft nur über die geheimen Knoten'],
        ['t', 'Summen aus dem Geheimtext'],
      ],
      gilt: 'Jeder Anteil liegt in genau einer Nachbarschaft eines geheimen Knotens. Er wird also genau einmal mitgezählt.',
    },
  ],
  beispiel: {
    titel: 'Die Nachricht 20',
    bloecke: [
      text('Der öffentliche Schlüssel ist dieser Graph. Darin stehen schon die zufälligen Anteile, die zusammen 20 ergeben:'),
      graph(
        `Graph mit sieben Knoten. ${verbindungen} Die Anteile sind a 3, b 5, c 2, d 4, e 1, f minus 2, g 7.`,
        (n) => `${n}: ${String(KNOTEN[n].anteil).replace('-', '−')}`,
      ),
      mathe('3 + 5 + 2 + 4 + 1 - 2 + 7 = 20'),
      text('Jeder Knoten addiert jetzt seinen Anteil und die seiner Nachbarn. Für d mit den Nachbarn b, c und g:'),
      mathe('t_d = 4 + 5 + 2 + 7 = 18'),
      text('Nur diese Summen werden verschickt. Die geheimen Knoten b und f sind hervorgehoben:'),
      graph(
        `Derselbe Graph mit den Summen a 8, b 14, c 12, d 18, e 1, f 6, g 9. Die geheimen Knoten b und f sind hervorgehoben.`,
        (n) => `${n}: ${KNOTEN[n].summe}`,
        GEHEIM,
      ),
      text('Wer das Geheimnis kennt, addiert zwei Zahlen und ist fertig:'),
      mathe('m = t_b + t_f = 14 + 6 = 20'),
    ],
  },
  mehr: [
    {
      titel: 'So baut man den Schlüssel',
      bloecke: [
        liste(
          'Zuerst die geheimen Knoten zeichnen.',
          'Jeden weiteren Knoten mit **genau einem** geheimen verbinden.',
          'Zum Schluss viele Verbindungen zwischen den nicht geheimen Knoten ergänzen, um das Muster zu verstecken.',
        ),
        text('Rückwärts, also aus dem fertigen Graphen die geheimen Knoten zu finden, ist im Allgemeinen NP-vollständig. So sieht eine Falltür aus.'),
      ],
    },
    {
      titel: 'Warum es trotzdem unsicher ist',
      bloecke: [
        text('Der Angreifer sucht die geheimen Knoten gar nicht. Er schreibt die Summen als Gleichungen auf, mit den Anteilen als Unbekannten:'),
        tabelle(
          ['Knoten', 'Gleichung'],
          [
            ['a', 'a + b = 8'],
            ['b', 'a + b + c + d = 14'],
            ['c', 'b + c + d + e = 12'],
            ['d', 'b + c + d + g = 18'],
            ['e', 'c + e + f = 1'],
            ['f', 'e + f + g = 6'],
            ['g', 'd + f + g = 9'],
          ],
        ),
        text('Sieben Gleichungen, sieben Unbekannte. Durch Abziehen bleibt immer weniger übrig:'),
        liste(
          'Zeile b minus a: $c + d = 6$. Damit wird Zeile c zu $b + e = 6$ und Zeile d zu $b + g = 12$.',
          'Zeile f minus e: $g - c = 5$. Zeile g minus f: $d - e = 3$.',
          'Alles durch $e$ ausgedrückt: $b = 6 - e$, $g = 6 + e$, $c = 1 + e$ und $d = 3 + e$.',
          'Eingesetzt in $c + d = 6$ ergibt sich $4 + 2 · e = 6$, also $e = 1$.',
          'Der Rest folgt: $b = 5$, $g = 7$, $c = 2$, $d = 4$, $a = 3$ und $f = -2$.',
        ),
        text('Die Summe ist 20. Das Gauß-Verfahren macht das auch für tausend Knoten schnell, der Aufwand wächst nur wie $n^3$.'),
      ],
    },
    {
      titel: 'Was fehlt: eine Reduktion',
      bloecke: [
        text('Das schwere Problem ist wirklich schwer. Es ist nur nicht das, was der Angreifer lösen muss. Nötig wäre ein Beweis dieser Form gewesen:'),
        text('**Wenn jemand das Verfahren bricht, kann er damit auch das schwere Problem lösen.**'),
        text('Dann wäre jeder Angriff zugleich ein Durchbruch bei dem Problem. Hier gilt das nicht, denn der Angriff kommt ganz ohne den Perfect Code aus.'),
      ],
    },
  ],
  fehler: [
    'Den Knoten selbst bei der Summe vergessen. Zur Nachbarschaft gehört er immer dazu.',
    'Einen Code wählen, bei dem ein Knoten **zwei** geheime Nachbarn hat. Sein Anteil würde doppelt gezählt, und das Ergebnis wäre falsch.',
    'Die Richtung der Reduktion umdrehen. „Wer das Problem löst, bricht das Verfahren“ sagt nichts über Sicherheit.',
  ],
  fragen: [
    {
      frage: 'Ein Weg aus drei Knoten: x ist mit y verbunden, y mit z. Welche Knoten bilden einen Perfect Code?',
      antwort: 'Nur y. Er liegt in jeder der drei Nachbarschaften genau einmal. Mit x und z zusammen hätte y zwei geheime Nachbarn.',
    },
    {
      frage: 'Auf diesem Weg sind die Anteile 4, 1 und 6. Was wird verschickt, und wie entschlüsselt man?',
      antwort: 'Die Summen sind $4 + 1 = 5$, $4 + 1 + 6 = 11$ und $1 + 6 = 7$. Der geheime Knoten y liefert sofort 11.',
    },
    {
      frage: 'Warum darf man für zwei Nachrichten nicht dieselben zufälligen Anteile benutzen?',
      antwort: 'Dann unterscheiden sich die Geheimtexte nur dort, wo der ausgleichende letzte Anteil eingeht. Aus dieser Differenz liest man die Differenz der Nachrichten direkt ab.',
    },
  ],
};

export default thema;
