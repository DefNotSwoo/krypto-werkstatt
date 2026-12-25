import { bild, klappe, liste, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'ECB ist die einfachste Betriebsart: Nachricht in Blöcke schneiden, jeden Block einzeln verschlüsseln, fertig. Das ist wie ein Stempelkasten, bei dem jedes Motiv immer denselben Abdruck macht.',
    ),
    text('Einfach, aber falsch: Wer Abdrücke vergleicht, sieht, wo sich etwas wiederholt. ECB gehört deshalb in kein echtes Programm.'),
  ],
  begriffe: [
    { wort: 'ECB', englisch: 'electronic codebook', text: 'Der Name kommt vom Codebuch: Zu jedem Block gibt es genau einen festen Eintrag.' },
    { wort: 'Deterministisch', text: 'Gleiche Eingabe, gleiche Ausgabe. Es kommt kein Zufall dazu.' },
    { wort: 'Blockgrenze', text: 'Stelle, an der ein neuer Block beginnt, also alle 16 Bytes oder 32 Hex-Ziffern.' },
  ],
  formeln: [
    {
      name: 'Verschlüsseln und Entschlüsseln',
      formel: ['c_i = E_k(m_i)', 'm_i = D_k(c_i)'],
      zeichen: [
        ['i', 'Nummer des Blocks'],
        ['m', 'Klartextblöcke zu 16 Bytes'],
        ['c', 'Geheimtextblöcke zu 16 Bytes'],
        ['E', 'AES verschlüsseln'],
        ['D', 'AES entschlüsseln'],
        ['k', 'Schlüssel, für alle Blöcke derselbe'],
      ],
      gilt: 'In der Formel kommt kein anderer Block vor. Genau das ist das Problem.',
    },
  ],
  beispiel: {
    titel: 'Drei Blöcke, zwei gleiche',
    bloecke: [
      bild({
        beschreibung:
          'ECB: Klartextblock 1 geht durch AES und wird Geheimtextblock 1. Daneben geht Klartextblock 2 genauso durch AES und wird Geheimtextblock 2. Zwischen beiden gibt es keine Verbindung.',
        breite: 360,
        hoehe: 180,
        kaesten: [
          { ort: [95, 25], breite: 110, text: 'Klartext m₁' },
          { ort: [95, 90], breite: 110, text: 'AES mit k', betont: true },
          { ort: [95, 155], breite: 110, text: 'Geheimtext c₁' },
          { ort: [265, 25], breite: 110, text: 'Klartext m₂' },
          { ort: [265, 90], breite: 110, text: 'AES mit k', betont: true },
          { ort: [265, 155], breite: 110, text: 'Geheimtext c₂' },
        ],
        pfeile: [
          [[95, 40], [95, 75]],
          [[95, 105], [95, 140]],
          [[265, 40], [265, 75]],
          [[265, 105], [265, 140]],
        ],
      }),
      text('Schlüssel ist wieder „WERKSTATTSCHLOSS“:'),
      tabelle(
        ['Block', 'Klartext', 'Geheimtext in Hex'],
        [
          ['1', 'KISTE 1 IST LEER', 'f0538479 0c7fb9a5 b6918c10 f786c186'],
          ['2', 'KISTE 0 IST LEER', 'd1df2d65 f84e2b54 4cf354d2 b78e0af6'],
          ['3', 'KISTE 1 IST LEER', 'f0538479 0c7fb9a5 b6918c10 f786c186'],
        ],
      ),
      text('Ohne den Schlüssel erkennt man sofort: Block 1 und Block 3 haben denselben Inhalt.'),
    ],
  },
  mehr: [
    {
      titel: 'Wie sicher ist das?',
      bloecke: [
        klappe('Verrät einen Angriff: ECB erkennen und auslesen', [
          text('**Erkennen:** Geheimtext in Stücke zu 32 Hex-Ziffern schneiden und auf Doppelte prüfen. Bei guter Verschlüsselung kommen sie praktisch nie vor.'),
          text('**Auslesen:** Hängt ein Server ein Geheimnis hinter die eigene Eingabe, kann man es Byte für Byte holen:'),
          liste(
            'Die Eingabe ein Byte kürzer machen als einen Block. Das erste Byte des Geheimnisses rutscht in diesen Block.',
            'Alle 256 Möglichkeiten für dieses letzte Byte selbst schicken und die Blöcke vergleichen.',
            'Mit dem gefundenen Byte weitermachen.',
          ),
          text('Für 16 Bytes sind das höchstens $16 · 256 = 4096$ Versuche statt $256^16$.'),
        ]),
      ],
    },
  ],
  fehler: [
    'In Java bedeutet `Cipher.getInstance("AES")` bei den üblichen Anbietern AES mit ECB. Die Betriebsart immer ausdrücklich angeben.',
    'Ein stärkerer Schlüssel hilft nicht. Auch AES-256 macht aus gleichen Blöcken gleiche Blöcke.',
    'Keine doppelten Blöcke zu sehen heißt nicht, dass es kein ECB ist. Vielleicht hat sich im Klartext nur nichts wiederholt.',
  ],
  fragen: [
    {
      frage: 'Warum erkennt man in einem mit ECB verschlüsselten Bild oft noch das Motiv?',
      antwort: 'Einfarbige Flächen bestehen aus vielen gleichen Blöcken. Sie werden alle zum selben Geheimtextblock, und die Umrisse bleiben sichtbar.',
    },
    {
      frage: 'Ein Angreifer vertauscht zwei Geheimtextblöcke. Was passiert beim Entschlüsseln mit ECB?',
      antwort: 'Die beiden Klartextblöcke sind vertauscht, sonst nichts. Kein Fehler, keine Warnung. ECB schützt also auch die Reihenfolge nicht.',
    },
    {
      frage: 'Ein Geheimtext hat 160 Hex-Ziffern. Wie viele Blöcke sind das?',
      antwort: '$frac{160}{32} = 5$ Blöcke.',
    },
  ],
};

export default thema;
