import { bild, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Man zerlegt ein Geheimnis so in zwei Teile, dass jeder Teil für sich reiner Zufall ist. Erst zusammen ergeben sie wieder das Ganze, wie eine zerrissene Schatzkarte. Nur verrät hier eine Hälfte allein wirklich gar nichts.',
    ),
    text(
      'Das Erstaunliche: Mit solchen Teilen kann man **rechnen**, ohne sie vorher zusammenzusetzen. Für XOR geht das ganz ohne Austausch. Für UND braucht man einen zusätzlichen Trick.',
    ),
  ],
  begriffe: [
    { wort: 'Geheimnisteilung', englisch: 'secret sharing', text: 'Zerlegen eines Werts in mehrere Anteile.' },
    { wort: 'Anteil', englisch: 'share', text: 'Ein Stück des Geheimnisses. Einzeln ist es gleichverteilt zufällig.' },
    { wort: 'Schaltkreis', englisch: 'circuit', text: 'Eine Berechnung als Netz einfacher Bausteine auf einzelnen Bits.' },
    { wort: 'Gatter', englisch: 'gate', text: 'Ein solcher Baustein, hier XOR ($⊕$) oder UND ($⊙$).' },
  ],
  formeln: [
    {
      name: 'Ein Bit aufteilen',
      formel: ['x_2 = x ⊕ x_1', 'x = x_1 ⊕ x_2'],
      zeichen: [
        ['x', 'das geheime Bit. Mit dem Index 1 oder 2 ist es ein Anteil davon.'],
      ],
      gilt: '$x_1$ wird zufällig gewürfelt. Das ist nichts anderes als ein One-Time-Pad mit $x_1$ als Schlüssel.',
    },
    {
      name: 'XOR rechnet jede Seite allein',
      formel: ['z_1 = x_1 ⊕ y_1', 'z_2 = x_2 ⊕ y_2', 'z_1 ⊕ z_2 = x ⊕ y'],
      zeichen: [
        ['x', 'Eingabe der ersten Person und ihre Anteile'],
        ['y', 'Eingabe der zweiten Person und ihre Anteile'],
        ['z', 'Anteile des Ergebnisses'],
      ],
      gilt: 'Es zählt nur, dass bei XOR die Reihenfolge egal ist. Austauschen muss man dafür nichts.',
    },
    {
      name: 'Warum das bei UND nicht klappt',
      formel: '(x_1 ⊕ x_2) ⊙ (y_1 ⊕ y_2) = (x_1 ⊙ y_1) ⊕ (x_1 ⊙ y_2) ⊕ (x_2 ⊙ y_1) ⊕ (x_2 ⊙ y_2)',
      zeichen: [
        ['x', 'Anteile der ersten Eingabe'],
        ['y', 'Anteile der zweiten Eingabe'],
      ],
      gilt: 'Ausmultiplizieren wie bei Zahlen. Die beiden mittleren Terme mischen Anteile von **beiden** Seiten, die kann niemand allein berechnen.',
    },
  ],
  beispiel: {
    titel: 'Gemeinsames XOR',
    bloecke: [
      text('Xenia hat $x = 1$, Yusuf hat $y = 1$. Xenia würfelt $x_1 = 0$, Yusuf würfelt $y_1 = 1$. Daraus folgen die anderen Anteile:'),
      mathe('x_2 = 1 ⊕ 0 = 1'),
      mathe('y_2 = 1 ⊕ 1 = 0'),
      text('Xenia bekommt die Anteile mit der 1, Yusuf die mit der 2:'),
      bild({
        beschreibung:
          'Xenia hält die Anteile x1 gleich 0 und y1 gleich 1 und berechnet daraus 1. Yusuf hält x2 gleich 1 und y2 gleich 0 und berechnet daraus ebenfalls 1. Das XOR beider Ergebnisse ist 0.',
        breite: 360,
        hoehe: 235,
        kaesten: [
          { ort: [90, 25], breite: 150, text: 'Xenia: x₁ = 0, y₁ = 1' },
          { ort: [270, 25], breite: 150, text: 'Yusuf: x₂ = 1, y₂ = 0' },
          { ort: [90, 85], breite: 100, text: 'XOR', betont: true },
          { ort: [270, 85], breite: 100, text: 'XOR', betont: true },
          { ort: [90, 145], breite: 100, text: 'z₁ = 1' },
          { ort: [270, 145], breite: 100, text: 'z₂ = 1' },
          { ort: [180, 215], breite: 150, text: 'Ergebnis 1 ⊕ 1 = 0' },
        ],
        pfeile: [
          [[90, 40], [90, 70]],
          [[270, 40], [270, 70]],
          [[90, 100], [90, 130]],
          [[270, 100], [270, 130]],
          [[90, 160], [90, 180], [160, 180], [160, 200]],
          [[270, 160], [270, 180], [200, 180], [200, 200]],
        ],
      }),
      text('Kontrolle mit den echten Eingaben: $1 ⊕ 1 = 0$. Erst beim letzten Schritt, dem Zusammenlegen, wird etwas bekannt, und das ist nur das Ergebnis.'),
    ],
  },
  mehr: [
    {
      titel: 'Warum ein Anteil nichts verrät',
      bloecke: [
        tabelle(
          ['Geheimnis x', 'gewürfeltes x₁', 'Anteil x₂'],
          [
            ['0', '0', '0'],
            ['0', '1', '1'],
            ['1', '0', '1'],
            ['1', '1', '0'],
          ],
        ),
        text('Zu jedem Wert von $x_2$ gibt es genau eine Zeile mit $x = 0$ und eine mit $x = 1$, beide gleich wahrscheinlich. Wer nur $x_2$ sieht, weiß danach genauso viel wie vorher.'),
      ],
    },
    {
      titel: 'Alles aus XOR und UND',
      bloecke: [
        text('Mit diesen beiden Gattern und der Konstanten 1 lässt sich jede Funktion auf Bits bauen:'),
        liste(
          'NICHT: $1 ⊕ x$ dreht ein Bit um. Dafür muss nur **eine** Seite ihren Anteil umdrehen.',
          'ODER: $x ∨ y = x ⊕ y ⊕ (x ⊙ y)$. Das erste XOR stimmt fast immer, nur bei zwei Einsen muss das UND korrigieren.',
          'Addieren: Das letzte Bit einer Summe ist ein XOR, der Übertrag ist ein UND.',
        ),
      ],
    },
  ],
  fehler: [
    'Nur einer der beiden Anteile wird gewürfelt. Würfelt man beide, ergibt ihr XOR nicht mehr das Geheimnis.',
    'Für jedes Bit neu würfeln. Benutzt man denselben Zufall für zwei Bits, verrät das XOR der Anteile, ob die Bits gleich sind.',
    'Beim NICHT dreht nur eine Seite um. Drehen beide, hebt sich das auf.',
  ],
  fragen: [
    {
      frage: 'Teile $x = 0$ auf, wenn $x_1 = 1$ gewürfelt wurde.',
      antwort: '$x_2 = 0 ⊕ 1 = 1$. Die Anteile sind also beide 1, und $1 ⊕ 1 = 0$ stimmt.',
    },
    {
      frage: 'Zeige an einem Beispiel, dass man UND nicht einfach auf den Anteilen rechnen darf.',
      antwort: 'Mit $x_1 = 1$, $x_2 = 0$, $y_1 = 0$, $y_2 = 1$ sind beide Eingaben 1, richtig wäre also 1. Getrennt gerechnet kommt $(1 ⊙ 0) ⊕ (0 ⊙ 1) = 0$ heraus.',
    },
    {
      frage: 'Wie teilt man ein ganzes Byte auf?',
      antwort: 'Genauso, Bit für Bit: ein zufälliges Byte würfeln und den Rest per XOR berechnen. Zum Beispiel $"4B"_16 ⊕ "9E"_16 = "D5"_16$.',
    },
  ],
};

export default thema;
