import { bild, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      '**Zusatz aus alten Klausuren.** Auf den aktuellen Folien kommt dieses Thema nicht vor, in früheren Prüfungen gab es dafür regelmäßig Punkte.',
    ),
    text(
      'Zwei Fragen aus dem laufenden Betrieb: Merkt jemand, wenn etwas schiefläuft? Und wenn ja, welches Teil ist schuld? Das ist wie bei einer Taschenlampe, die nicht leuchtet: Batterie, Schalter oder Birne?',
    ),
  ],
  begriffe: [
    { wort: 'Runtime Verification', text: 'Der gerade stattfindende Lauf eines Systems wird gegen eine formale Spezifikation geprüft.' },
    { wort: 'Monitor', text: 'Programm, das mitliest und meldet, ob die Eigenschaft erfüllt oder verletzt ist oder noch nichts feststeht.' },
    { wort: 'Monitor-Synthese', englisch: 'monitor synthesis', text: 'Der Monitor wird **automatisch** aus der Formel erzeugt, statt ihn von Hand zu schreiben.' },
    { wort: 'Systembeschreibung', englisch: 'system description, SD', text: 'Formel, die sagt, wie sich gesunde Bauteile verhalten.' },
    { wort: 'Beobachtung', englisch: 'observation, OBS', text: 'Was man tatsächlich sieht.' },
    { wort: 'Diagnose', englisch: 'diagnosis', text: 'Menge von Bauteilen, deren Ausfall die Beobachtung erklärt. **Minimal** ist sie, wenn man kein Bauteil weglassen kann.' },
  ],
  formeln: [
    {
      name: 'Ein Bauteil beschreiben',
      formel: '(e ∧ ¬C) → a',
      zeichen: [
        ['e', 'am Eingang liegt ein richtiges Signal an'],
        ['C', 'das Bauteil C ist **defekt**'],
        ['a', 'am Ausgang liegt ein richtiges Signal an'],
      ],
      gilt: 'In Worten: Guter Eingang und heiles Bauteil ergeben einen guten Ausgang. Über defekte Bauteile sagt die Formel nichts.',
    },
    {
      name: 'Wann eine Menge eine Diagnose ist',
      formel: '"SD" ∧ "OBS" ∧ D "ist erfüllbar"',
      zeichen: [['D', 'Annahme, dass genau diese Bauteile defekt sind und alle anderen heil']],
      gilt: 'Erfüllbar heißt: Es gibt eine Belegung der übrigen Variablen, bei der alles gleichzeitig wahr ist.',
    },
  ],
  beispiel: {
    titel: 'Zwei Lampen an einer Batterie',
    bloecke: [
      bild({
        beschreibung: 'Die Batterie B versorgt den Schalter S. Von dort führen zwei Leitungen zu den Lampen L1 und L2.',
        breite: 360,
        hoehe: 130,
        kaesten: [
          { ort: [40, 65], breite: 60, text: 'B' },
          { ort: [160, 65], breite: 60, text: 'S' },
          { ort: [300, 25], breite: 60, text: 'L₁' },
          { ort: [300, 105], breite: 60, text: 'L₂' },
        ],
        texte: [
          { ort: [100, 50], text: 'p' },
          { ort: [212, 50], text: 'q' },
        ],
        pfeile: [
          [[70, 65], [130, 65]],
          [[190, 65], [230, 65], [230, 25], [270, 25]],
          [[190, 65], [230, 65], [230, 105], [270, 105]],
        ],
      }),
      text('Die Systembeschreibung, mit $p$ und $q$ für Strom auf den Leitungen und $h_1$, $h_2$ für „Lampe hell“:'),
      mathe('(¬B → p) ∧ ((p ∧ ¬S) → q)'),
      mathe('((q ∧ ¬L_1) → h_1) ∧ ((q ∧ ¬L_2) → h_2)'),
      text('Beobachtet wird: Beide Lampen sind dunkel, also $¬h_1 ∧ ¬h_2$. Welche Mengen von Defekten erklären das?'),
      tabelle(
        ['Annahme', 'Erklärt sie die Beobachtung?', 'minimal?'],
        [
          ['nichts defekt', 'nein, dann wären beide hell', ''],
          ['L₁', 'nein, L₂ müsste hell sein', ''],
          ['B', 'ja, es kommt kein Strom', 'ja'],
          ['S', 'ja, hinter dem Schalter ist nichts', 'ja'],
          ['L₁ und L₂', 'ja, beide Lampen kaputt', 'ja'],
          ['B und S', 'ja', 'nein, eins genügt'],
        ],
      ),
      text('Die minimalen Diagnosen sind also $B$ allein, $S$ allein und das Paar aus $L_1$ und $L_2$.'),
    ],
  },
  mehr: [
    {
      titel: 'Die Formel weiß nur, was darinsteht',
      bloecke: [
        text('Angenommen, nur die zweite Lampe leuchtet. Der gesunde Menschenverstand sagt: Strom ist da, also ist $L_1$ kaputt. Aus den Formeln oben folgt das aber **nicht**. Auch $B$ und $S$ bleiben mögliche Diagnosen, denn nirgends steht, dass eine Lampe ohne Strom dunkel bleibt.'),
        text('Dieses Wissen muss man ergänzen:'),
        mathe('(h_1 → q) ∧ (h_2 → q) ∧ (q → p)'),
        text('Leuchtet jetzt die zweite Lampe, muss $q$ gelten, und nur $L_1$ erklärt die Dunkelheit der ersten. In der Klausur gilt immer die Beschreibung, die dasteht, auch wenn sie dem Alltag widerspricht.'),
      ],
    },
    {
      titel: 'Rechenweg für die Klausur',
      bloecke: [
        liste(
          'Beobachtung einsetzen und die Formel vereinfachen.',
          'Jedes $x → y$ als $¬x ∨ y$ schreiben.',
          'Für die unbekannten Leitungen alle Fälle durchgehen und notieren, welche Bauteile jeweils defekt sein **müssen**.',
          'Am Ende alle Mengen streichen, die eine kleinere Diagnose enthalten.',
        ),
      ],
    },
    {
      titel: 'Was ein Monitor sagen kann',
      bloecke: [
        tabelle(
          ['Formel', 'Bisher gesehen', 'Urteil'],
          [
            ['□ ¬ a', '{b}{}{a}', 'verletzt, das lässt sich nicht mehr reparieren'],
            ['□ ¬ a', '{b}{}{b}', 'offen, ein a kann noch kommen'],
            ['♢ a', '{b}{}{a}', 'erfüllt, egal was noch passiert'],
            ['□ ♢ a', 'irgendein Anfang', 'immer offen, so etwas kann kein Monitor entscheiden'],
          ],
        ),
        text('Ein Monitor sieht nur den Anfang eines Laufs. Anders als beim Model Checking prüft er nicht alle Abläufe, sondern diesen einen, dafür am echten System.'),
      ],
    },
  ],
  fehler: [
    'In der Formel steht $C$ für „defekt“. $¬C$ ist also ein **heiles** Bauteil.',
    'Eine minimale Diagnose muss nicht die kleinste sein. $L_1$ und $L_2$ zusammen sind minimal, obwohl es Diagnosen mit nur einem Bauteil gibt.',
    'Aus einem defekten Bauteil folgt nicht, dass sein Ausgang falsch ist. Die Beschreibung lässt das offen.',
  ],
  fragen: [
    {
      frage: 'Zwei Sensoren $C_1$ und $C_2$ liefern beide an eine Anzeige $C_3$, der **ein** gutes Signal genügt. Alle Eingänge sind gut, die Anzeige bleibt dunkel. Welche minimalen Diagnosen gibt es?',
      antwort: '$C_3$ allein, oder $C_1$ und $C_2$ zusammen. Ein einzelner Sensor reicht nicht, denn der andere würde die Anzeige noch versorgen.',
    },
    {
      frage: 'Unterschied zwischen Monitor und Test?',
      antwort: 'Ein Test bringt eigene Eingaben mit und läuft vor dem Einsatz. Ein Monitor beobachtet, was im Betrieb ohnehin passiert.',
    },
    {
      frage: 'Im Beispiel wird zusätzlich gemessen, dass hinter dem Schalter Strom ankommt, also $q$ gilt. Was bleibt übrig?',
      antwort: 'Nur $L_1$ und $L_2$ zusammen. Mit Strom auf der Leitung können Batterie und Schalter die Dunkelheit nicht mehr erklären.',
    },
  ],
};

export default thema;
