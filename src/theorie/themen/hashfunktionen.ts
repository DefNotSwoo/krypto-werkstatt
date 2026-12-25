import { bild, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Eine Hashfunktion macht aus beliebig vielen Daten einen kurzen Fingerabdruck fester Länge. Ein ganzer Film und ein einzelner Buchstabe ergeben bei SHA-256 beide genau 256 Bit.',
    ),
    text(
      'Wie beim echten Fingerabdruck gilt: Man kann damit wiedererkennen, aber aus dem Abdruck keinen Menschen nachbauen. Hashfunktionen stecken in Signaturen, gespeicherten Passwörtern, Git und Bitcoin.',
    ),
  ],
  begriffe: [
    { wort: 'Hashwert', englisch: 'digest', text: 'Das Ergebnis, meist als Hex geschrieben.' },
    { wort: 'Einwegeigenschaft', englisch: 'preimage resistance', text: 'Zu einem Hashwert $y$ findet niemand eine Eingabe $x$ mit $H(x) = y$.' },
    {
      wort: 'Schwache Kollisionsresistenz',
      englisch: 'second preimage resistance',
      text: 'Zu einer **gegebenen** Eingabe findet niemand eine zweite mit demselben Hashwert.',
    },
    {
      wort: 'Kollisionsresistenz',
      englisch: 'collision resistance',
      text: 'Niemand findet **irgendwelche** zwei verschiedenen Eingaben mit demselben Hashwert.',
    },
  ],
  formeln: [
    {
      name: 'Aufwand beim Probieren',
      formel: ['A_{Urbild} ≈ 2^n', 'A_{Zweites} ≈ 2^n', 'A_{Kollision} ≈ 2^{frac{n}{2}}'],
      zeichen: [
        ['A', 'ungefähre Anzahl der Versuche'],
        ['Urbild', 'eine Eingabe zu einem gegebenen Hashwert finden'],
        ['Zweites', 'eine zweite Eingabe zu einer gegebenen finden'],
        ['Kollision', 'irgendein Paar mit gleichem Hashwert finden'],
        ['n', 'Länge des Hashwerts in Bit'],
      ],
      gilt: 'Es gibt keinen besseren Angriff als Probieren. Bei Kollisionen von MD5 und SHA-1 stimmt das nicht mehr.',
    },
    {
      name: 'Geburtstagsparadoxon',
      formel: ['P = 1 - prod_{i=0}^{k-1} (1 - frac{i}{N})', 'k_{halb} ≈ 1,18 · sqrt{N}'],
      zeichen: [
        ['P', 'Wahrscheinlichkeit für mindestens einen Treffer'],
        ['i', 'läuft über alle bisherigen Werte'],
        ['k', 'Anzahl der gezogenen Werte'],
        ['halb', 'so viele Werte, dass P etwa 50 % ist'],
        ['N', 'Anzahl der möglichen Werte, beim Hash also $2^n$'],
      ],
      gilt: 'Alle Werte sind gleich wahrscheinlich.',
    },
    {
      name: 'Verarbeitung in Blöcken',
      formel: ['h_0 = "Startwert"', 'h_i = F(h_{i-1}, b_i)'],
      zeichen: [
        ['h', 'innerer Zustand, bei SHA-256 sind das 256 Bit'],
        ['i', 'Nummer des Blocks'],
        ['F', 'Kompressionsfunktion'],
        ['b', 'Blöcke der aufgefüllten Nachricht, bei SHA-256 je 64 Bytes'],
      ],
      gilt: 'So arbeiten MD5, SHA-1 und SHA-2. SHA-3 ist anders aufgebaut.',
    },
  ],
  beispiel: {
    titel: 'Ein Zeichen anders, alles anders',
    bloecke: [
      tabelle(
        ['Eingabe', 'SHA-256, die ersten 32 von 64 Hex-Ziffern'],
        [
          ['KISTE 1', 'c02cec9e 77c147e4 64bd031b eb9fcd96'],
          ['KISTE 0', '7dd3c184 c0bff6b5 dae395fa a7acb6c4'],
        ],
      ),
      text('Von allen 256 Bits unterscheiden sich 128, also genau die Hälfte. Zum Geburtstagsparadoxon: Wie viele Menschen braucht man, damit zwei wahrscheinlich am selben Tag Geburtstag haben?'),
      mathe('1,18 · sqrt{365} ≈ 22,5'),
      text('Es genügen 23, dann liegt die Wahrscheinlichkeit bei knapp 51 %. Das wirkt wenig, weil man **alle Paare** vergleicht, und davon gibt es viele:'),
      mathe('frac{23 · 22}{2} = 253'),
    ],
  },
  mehr: [
    {
      titel: 'Wie SHA-256 lange Nachrichten verarbeitet',
      bloecke: [
        bild({
          beschreibung:
            'Der Startwert und Block 1 gehen in die Funktion F. Ihr Ergebnis und Block 2 gehen in die nächste Funktion F. Deren Ergebnis ist der Hashwert.',
          breite: 360,
          hoehe: 130,
          kaesten: [
            { ort: [40, 90], breite: 76, text: 'Startwert' },
            { ort: [130, 25], breite: 70, text: 'Block b₁' },
            { ort: [130, 90], breite: 44, text: 'F', betont: true },
            { ort: [220, 25], breite: 70, text: 'Block b₂' },
            { ort: [220, 90], breite: 44, text: 'F', betont: true },
            { ort: [315, 90], breite: 80, text: 'Hashwert' },
          ],
          pfeile: [
            [[78, 90], [108, 90]],
            [[130, 40], [130, 75]],
            [[152, 90], [198, 90]],
            [[220, 40], [220, 75]],
            [[242, 90], [275, 90]],
          ],
        }),
        liste(
          'Zuerst wird aufgefüllt: ein Bit 1, dann Nullen, am Ende die Länge der Nachricht mit 64 Bit.',
          'Danach geht ein Block nach dem anderen durch dieselbe Funktion.',
          'Man braucht also nie die ganze Datei im Speicher, nur den aktuellen Zustand.',
        ),
      ],
    },
    {
      titel: 'Welche Hashfunktion heute?',
      bloecke: [
        tabelle(
          ['Verfahren', 'Länge', 'Einschätzung'],
          [
            ['MD5', '128 Bit', 'gebrochen, Kollisionen in Sekunden'],
            ['SHA-1', '160 Bit', 'gebrochen, Kollisionen seit 2017 vorgeführt'],
            ['SHA-256', '256 Bit', 'gut'],
            ['SHA-3', '224 bis 512 Bit', 'gut, anderer Aufbau'],
          ],
        ),
        text('Für 128 Bit Sicherheit gegen Kollisionen braucht man 256 Bit Länge, denn $frac{256}{2} = 128$.'),
      ],
    },
  ],
  fehler: [
    'Kollisionen **gibt** es immer, denn es gibt mehr Eingaben als Hashwerte. Gefordert ist nur, dass sie niemand **findet**.',
    'Hashen ist kein Verschlüsseln. Es gibt keinen Schlüssel und kein Zurück.',
    'Ein Hash neben einer Datei schützt nicht vor Absicht. Wer die Datei austauscht, tauscht auch den Hash.',
    'Kollision und zweites Urbild verwechseln: Beim einen darf der Angreifer beide Eingaben wählen, beim anderen ist eine vorgegeben.',
  ],
  fragen: [
    {
      frage: 'Ist $H(x) = x mod 1000$ eine gute Hashfunktion für die Sicherheit?',
      antwort: 'Nein. Zu jedem Wert ist sofort eine Eingabe bekannt, nämlich der Wert selbst. Und 5 und 1005 sind eine Kollision.',
    },
    {
      frage: 'Wie viele Versuche braucht man ungefähr für eine Kollision bei einem Hash mit 40 Bit?',
      antwort: 'Etwa $2^20 = 1048576$, also eine Million. Ein Rechner schafft das sofort.',
    },
    {
      frage: 'Warum reicht es, statt eines ganzen Vertrags nur seinen Hashwert zu unterschreiben?',
      antwort: 'Weil niemand einen zweiten Vertrag mit demselben Hashwert findet. Dafür muss die Funktion kollisionsresistent sein.',
    },
  ],
};

export default thema;
