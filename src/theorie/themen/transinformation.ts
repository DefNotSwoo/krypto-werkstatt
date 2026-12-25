import { bild, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Ein Angreifer bekommt selten das Geheimnis selbst, aber oft einen Hinweis: wie lange eine Rechnung dauert, wie eine Taste klingt, welche Zeile einer Tabelle gelesen wurde. Die Frage ist, wie viel so ein Hinweis wert ist.',
    ),
    text(
      'Transinformation beantwortet das in Bit. Sie vergleicht die Ungewissheit vor und nach dem Hinweis. Die Differenz ist das, was man gelernt hat.',
    ),
  ],
  begriffe: [
    {
      wort: 'Bedingte Wahrscheinlichkeit',
      englisch: 'conditional probability',
      text: '$P(X = x | Y = y)$: Wahrscheinlichkeit für $x$, wenn man schon weiß, dass $y$ eingetreten ist.',
    },
    { wort: 'Bedingte Entropie', englisch: 'conditional entropy', text: 'Ungewissheit über X, die im Durchschnitt übrig bleibt, wenn man Y kennt.' },
    { wort: 'Transinformation', englisch: 'mutual information', text: 'Was Y im Durchschnitt über X verrät, in Bit.' },
    { wort: 'Seitenkanal', englisch: 'side channel', text: 'Unbeabsichtigter Hinweis aus dem Verhalten eines Geräts, etwa Zeit, Strom oder Geräusch.' },
  ],
  formeln: [
    {
      name: 'Bedingte Entropie',
      formel: 'H(X | Y) = sum_{y} P(Y = y) · H(X | Y = y)',
      zeichen: [
        ['H', 'Entropie'],
        ['X', 'das Geheimnis'],
        ['Y', 'der Hinweis'],
        ['y', 'ein bestimmter Hinweis'],
        ['P', 'Wahrscheinlichkeit'],
      ],
      gilt: 'Für jeden möglichen Hinweis die Entropie der übrigen Fälle ausrechnen und den gewichteten Durchschnitt bilden.',
    },
    {
      name: 'Transinformation',
      formel: ['MI(X; Y) = H(X) - H(X | Y)', 'MI(X; Y) = H(Y) - H(Y | X)'],
      zeichen: [
        ['MI', 'Transinformation in Bit'],
        ['X', 'erste Zufallsgröße'],
        ['Y', 'zweite Zufallsgröße'],
        ['H', 'Entropie'],
      ],
      gilt: 'Beide Zeilen ergeben denselben Wert: X verrät über Y genauso viel wie Y über X. Er ist nie negativ, und 0 bedeutet, dass beide unabhängig sind.',
    },
    {
      name: 'Gemeinsame Entropie',
      formel: 'H(X, Y) = H(X) + H(Y | X)',
      zeichen: [
        ['H', 'Entropie'],
        ['X', 'erste Zufallsgröße'],
        ['Y', 'zweite Zufallsgröße'],
      ],
      gilt: 'Erst X erfahren, dann das, was an Y noch neu ist.',
    },
  ],
  beispiel: {
    titel: 'Ein Tastenfeld, das man hören kann',
    bloecke: [
      text('Ein Tastenfeld hat 16 Tasten in 4 Reihen zu je 4 Tasten. Ein Mikrofon kann nur die Reihe unterscheiden. Alle Tasten sind gleich wahrscheinlich.'),
      text('Vorher sind 16 Tasten möglich, nachher noch 4:'),
      mathe('H(X) = log_2(16) = 4'),
      mathe('H(X | Y) = 4 · frac{1}{4} · log_2(4) = 2'),
      mathe('MI(X; Y) = 4 - 2 = 2'),
      text('Jeder Tastendruck verrät 2 Bit. Ein Code aus 6 Tasten hat statt $6 · 4 = 24$ nur noch $6 · 2 = 12$ Bit. Aus rund 16,8 Millionen Möglichkeiten werden 4096.'),
      bild({
        beschreibung:
          'Drei Felder nebeneinander: links die Entropie von X, die trotz Y übrig bleibt, in der Mitte die Transinformation, rechts die Entropie von Y, die trotz X übrig bleibt. Linkes und mittleres Feld zusammen ergeben H von X, mittleres und rechtes ergeben H von Y.',
        breite: 360,
        hoehe: 120,
        kaesten: [
          { ort: [65, 60], breite: 110, text: 'H(X | Y)' },
          { ort: [180, 60], breite: 110, text: 'MI(X; Y)', betont: true },
          { ort: [295, 60], breite: 110, text: 'H(Y | X)' },
          { ort: [122, 15], breite: 60, text: 'H(X)' },
          { ort: [238, 105], breite: 60, text: 'H(Y)' },
        ],
        linien: [
          [[92, 15], [10, 15]],
          [[10, 15], [10, 45]],
          [[152, 15], [235, 15]],
          [[235, 15], [235, 45]],
          [[208, 105], [125, 105]],
          [[125, 105], [125, 75]],
          [[268, 105], [350, 105]],
          [[350, 105], [350, 75]],
        ],
        pfeile: [],
      }),
    ],
  },
  mehr: [
    {
      titel: 'Wenn Hinweise verschieden viel wert sind',
      bloecke: [
        text('Eine Ziffer von 0 bis 9 ist geheim. Der Angreifer erfährt nur, ob sie kleiner als 2 ist.'),
        tabelle(
          ['Hinweis', 'Wahrscheinlichkeit', 'übrige Ziffern', 'Rest in Bit'],
          [
            ['kleiner als 2', '0,2', '2', '1'],
            ['2 oder größer', '0,8', '8', '3'],
          ],
        ),
        mathe('H(X | Y) = 0,2 · 1 + 0,8 · 3 = 2,6'),
        mathe('MI(X; Y) = log_2(10) - 2,6 ≈ 0,72'),
        text('Der erste Hinweis ist viel wert, kommt aber selten. Im Durchschnitt bleibt weniger als ein Bit, denn auf eine Ja-Nein-Frage passt höchstens ein Bit Antwort.'),
      ],
    },
    {
      titel: 'Warum das für Verschlüsselung zählt',
      bloecke: [
        text('Perfekte Sicherheit heißt in dieser Sprache: Der Geheimtext verrät 0 Bit über die Nachricht.'),
        mathe('MI(M; C) = 0'),
        text('Bei einem Seitenkanal addieren sich kleine Lecks. Verrät jede Messung nur ein Zehntel Bit, reichen für einen Schlüssel mit 128 Bit im günstigsten Fall trotzdem 1280 Messungen.'),
      ],
    },
  ],
  fehler: [
    '$H(X | Y)$ ist ein **Durchschnitt**. Ein einzelner Hinweis kann mehr oder weniger verraten, einer kann die Ungewissheit sogar erhöhen.',
    '$H(X | Y)$ und $H(Y | X)$ sind meistens verschieden. Nur die Transinformation ist in beide Richtungen gleich.',
    'Bei der bedingten Entropie das Gewicht $P(Y = y)$ vergessen.',
  ],
  fragen: [
    {
      frage: 'Ein geheimes Byte ist gleichverteilt. Der Angreifer erfährt, ob es gerade oder ungerade ist. Wie groß ist die Transinformation?',
      antwort: 'Vorher 8 Bit, nachher bleiben 128 Werte, also $log_2(128) = 7$ Bit. Gelernt hat er $8 - 7 = 1$ Bit.',
    },
    {
      frage: 'X ist ein Münzwurf, Y ein davon unabhängiger Würfel. Wie groß sind $H(X | Y)$ und $MI(X; Y)$?',
      antwort: 'Der Würfel sagt nichts über die Münze. $H(X | Y)$ bleibt 1 Bit, und die Transinformation ist 0.',
    },
    {
      frage: 'Wie groß ist $MI(X; X)$?',
      antwort: '$H(X)$. Wer X kennt, hat keine Ungewissheit mehr über X, also $H(X | X) = 0$.',
    },
  ],
};

export default thema;
