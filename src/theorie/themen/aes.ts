import { liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'AES ist die meistbenutzte Chiffre der Welt. Sie steckt im WLAN, in Webseiten und in verschlüsselten Festplatten. Sie macht aus genau 16 Bytes Klartext genau 16 Bytes Geheimtext.',
    ),
    text(
      'Denk an eine Maschine mit fester Öffnung: Es passt immer nur ein Block hinein. Wie man längere Nachrichten verarbeitet, legt die **Betriebsart** fest. Dort passieren die meisten Fehler, nicht in AES selbst.',
    ),
  ],
  begriffe: [
    { wort: 'Blockchiffre', englisch: 'block cipher', text: 'Verschlüsselt Blöcke fester Länge. Jeder Schlüssel wählt dabei eine andere umkehrbare Zuordnung.' },
    { wort: 'Runde', englisch: 'round', text: 'Eine Folge einfacher Schritte. Erst viele Runden hintereinander machen AES stark.' },
    { wort: 'Rundenschlüssel', englisch: 'round key', text: 'Wird aus dem eigentlichen Schlüssel berechnet, für jede Runde ein anderer.' },
    { wort: 'Betriebsart', englisch: 'mode of operation', text: 'Regel, wie aus vielen Blöcken eine ganze Nachricht wird. Beispiele sind ECB, CBC, CTR und GCM.' },
  ],
  formeln: [
    {
      name: 'Ein Block',
      formel: ['c = E_k(m)', 'm = D_k(c)'],
      zeichen: [
        ['E', 'AES verschlüsseln'],
        ['D', 'AES entschlüsseln'],
        ['k', 'Schlüssel mit 128, 192 oder 256 Bit'],
        ['m', 'Klartextblock mit 128 Bit'],
        ['c', 'Geheimtextblock mit 128 Bit'],
      ],
      gilt: 'Gleicher Schlüssel und gleicher Block ergeben immer dasselbe Ergebnis.',
    },
    {
      name: 'Anzahl der Blöcke',
      formel: 'N = ⌈frac{L}{16}⌉',
      zeichen: [
        ['N', 'Anzahl der Blöcke'],
        ['L', 'Länge der Nachricht in Bytes'],
      ],
      gilt: 'Die Klammern mit Dach bedeuten: aufrunden. Kommt Padding dazu, kann es ein Block mehr werden.',
    },
  ],
  beispiel: {
    titel: 'Ein Bit Unterschied',
    bloecke: [
      text('Zwei Nachrichten mit je 16 Zeichen, Schlüssel ist „WERKSTATTSCHLOSS“. Die Zeichen 0 und 1 unterscheiden sich nur in einem einzigen Bit:'),
      tabelle(
        ['Klartext', 'Geheimtext in Hex'],
        [
          ['KISTE 1 IST LEER', 'f0538479 0c7fb9a5 b6918c10 f786c186'],
          ['KISTE 0 IST LEER', 'd1df2d65 f84e2b54 4cf354d2 b78e0af6'],
        ],
      ),
      text('Von 128 Bits im Geheimtext sind 54 anders, also fast die Hälfte. Genau das soll passieren: Aus einem ähnlichen Geheimtext darf man nicht auf einen ähnlichen Klartext schließen.'),
      mathe('frac{54}{128} ≈ 0,42'),
    ],
  },
  mehr: [
    {
      titel: 'Was in einer Runde passiert',
      bloecke: [
        text('Die 16 Bytes stehen in einer Tabelle mit 4 mal 4 Feldern. Jede Runde besteht aus vier Schritten:'),
        liste(
          '**SubBytes:** Jedes Byte wird über eine feste Tabelle ersetzt.',
          '**ShiftRows:** Die Zeilen werden verschieden weit verschoben.',
          '**MixColumns:** Die vier Bytes jeder Spalte werden miteinander verrechnet. In der letzten Runde fällt das weg.',
          '**AddRoundKey:** Der Rundenschlüssel kommt per XOR dazu.',
        ),
        text('Das ist dieselbe Mischung wie bei den klassischen Verfahren, ersetzen und vertauschen, nur viel gründlicher.'),
        tabelle(
          ['Schlüssel', 'Runden', 'mögliche Schlüssel'],
          [
            ['128 Bit', '10', 'etwa 3 mal 10 hoch 38'],
            ['192 Bit', '12', 'etwa 6 mal 10 hoch 57'],
            ['256 Bit', '14', 'etwa 1 mal 10 hoch 77'],
          ],
        ),
      ],
    },
  ],
  fehler: [
    'AES-256 heißt nicht, dass die Blöcke 256 Bit haben. Die Zahl meint den Schlüssel, der Block hat immer 128 Bit.',
    '„Wir benutzen AES“ sagt noch nichts über die Sicherheit. Ohne Betriebsart ist die Angabe unvollständig.',
    'Ein Passwort ist kein AES-Schlüssel. Man leitet den Schlüssel mit einem langsamen Verfahren wie PBKDF2 oder Argon2 daraus ab.',
    'AES niemals für echte Programme selbst schreiben. Schon unterschiedliche Rechenzeiten können den Schlüssel verraten.',
  ],
  fragen: [
    { frage: 'Wie viele Blöcke braucht eine Nachricht mit 100 Bytes mindestens?', antwort: '$⌈frac{100}{16}⌉ = 7$ Blöcke.' },
    {
      frage: 'Ist AES symmetrisch oder asymmetrisch?',
      antwort: 'Symmetrisch. Derselbe Schlüssel verschlüsselt und entschlüsselt.',
    },
    {
      frage: 'Zwei Kunden benutzen denselben Schlüssel und verschlüsseln denselben Block. Was fällt auf?',
      antwort: 'Beide Geheimtextblöcke sind gleich. AES allein kennt keinen Zufall, den muss die Betriebsart mitbringen.',
    },
  ],
};

export default thema;
