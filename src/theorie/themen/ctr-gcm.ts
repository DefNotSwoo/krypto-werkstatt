import { bild, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'CTR benutzt AES nicht mehr für die Nachricht, sondern als Schlüsselstrom-Maschine: Man verschlüsselt fortlaufende Nummern und verknüpft das Ergebnis per XOR mit dem Text. Padding ist nicht nötig.',
    ),
    text(
      'GCM ergänzt CTR um ein Siegel. Wie das Wachs auf einem Brief zeigt es, ob unterwegs jemand etwas verändert hat. In modernen Programmen ist GCM oder etwas Vergleichbares die richtige Wahl.',
    ),
  ],
  begriffe: [
    { wort: 'Nonce', englisch: 'number used once', text: 'Eine Zahl, die mit demselben Schlüssel nur ein einziges Mal vorkommen darf. Sie ist nicht geheim.' },
    { wort: 'Zähler', englisch: 'counter', text: 'Nummeriert die Blöcke innerhalb einer Nachricht.' },
    { wort: 'Tag', text: 'Prüfwert mit 16 Bytes, den nur berechnen kann, wer den Schlüssel hat.' },
    { wort: 'AEAD', englisch: 'authenticated encryption with associated data', text: 'Verschlüsselung mit Echtheitsprüfung. Zusätzliche Kopfdaten bleiben lesbar, werden aber mitgeprüft.' },
  ],
  formeln: [
    {
      name: 'CTR',
      formel: ['s_i = E_k(N ‖ i)', 'c_i = m_i ⊕ s_i', 'm_i = c_i ⊕ s_i'],
      zeichen: [
        ['s', 'Blöcke des Schlüsselstroms'],
        ['E', 'AES verschlüsseln, auch beim Entschlüsseln der Nachricht'],
        ['k', 'Schlüssel'],
        ['N', 'Nonce'],
        ['i', 'Zähler'],
        ['m', 'Klartextblöcke'],
        ['c', 'Geheimtextblöcke'],
      ],
      gilt: 'Der Doppelstrich bedeutet: hintereinanderhängen. Nonce und Zähler ergeben zusammen einen Block und dürfen sich mit demselben Schlüssel **nie** wiederholen.',
    },
    {
      name: 'GCM',
      formel: ['(c, T) = Enc(k, N, A, m)', 'm = Dec(k, N, A, c, T)'],
      zeichen: [
        ['m', 'Klartext'],
        ['c', 'Geheimtext, genauso lang wie der Klartext'],
        ['T', 'Tag mit 16 Bytes'],
        ['k', 'Schlüssel'],
        ['N', 'Nonce mit 12 Bytes'],
        ['A', 'Kopfdaten, die lesbar bleiben, zum Beispiel eine Empfängeradresse'],
        ['Enc', 'verschlüsseln mit CTR und Tag berechnen'],
        ['Dec', 'erst das Tag prüfen, dann entschlüsseln'],
      ],
      gilt: 'Passt das Tag nicht, gibt es **keinen** Klartext, sondern nur einen Fehler.',
    },
    {
      name: 'Tag erraten',
      formel: 'P = frac{1}{2^128}',
      zeichen: [['P', 'Wahrscheinlichkeit, dass ein geratenes Tag stimmt']],
    },
  ],
  beispiel: {
    titel: 'Eine Nachricht mit 40 Bytes',
    bloecke: [
      text('So entsteht der Geheimtext bei CTR:'),
      bild({
        beschreibung:
          'CTR: Nonce und Zähler 1 gehen durch AES und ergeben einen Schlüsselstromblock. Dieser wird per XOR mit Klartextblock 1 zu Geheimtextblock 1. Daneben passiert dasselbe mit Zähler 2 und Block 2, unabhängig davon.',
        breite: 360,
        hoehe: 220,
        kaesten: [
          { ort: [115, 25], breite: 110, text: 'Nonce, 1' },
          { ort: [115, 85], breite: 110, text: 'AES mit k', betont: true },
          { ort: [32, 140], breite: 44, text: 'm₁' },
          { ort: [115, 195], breite: 110, text: 'Geheimtext c₁' },
          { ort: [295, 25], breite: 110, text: 'Nonce, 2' },
          { ort: [295, 85], breite: 110, text: 'AES mit k', betont: true },
          { ort: [212, 140], breite: 44, text: 'm₂' },
          { ort: [295, 195], breite: 110, text: 'Geheimtext c₂' },
        ],
        xor: [[115, 140], [295, 140]],
        pfeile: [
          [[115, 40], [115, 70]],
          [[115, 100], [115, 130]],
          [[54, 140], [105, 140]],
          [[115, 150], [115, 180]],
          [[295, 40], [295, 70]],
          [[295, 100], [295, 130]],
          [[234, 140], [285, 140]],
          [[295, 150], [295, 180]],
        ],
      }),
      text('GCM rechnet aus Kopfdaten und Geheimtext zusätzlich das Tag:'),
      bild({
        beschreibung:
          'GCM: Klartext geht durch CTR und wird Geheimtext. Kopfdaten und Geheimtext gehen zusammen in eine Prüfsumme mit Schlüssel. Heraus kommt das Tag.',
        breite: 360,
        hoehe: 180,
        kaesten: [
          { ort: [95, 25], breite: 110, text: 'Klartext m' },
          { ort: [95, 90], breite: 110, text: 'CTR mit k', betont: true },
          { ort: [95, 155], breite: 110, text: 'Geheimtext c' },
          { ort: [275, 25], breite: 110, text: 'Kopfdaten A' },
          { ort: [275, 90], breite: 150, text: 'Prüfsumme mit k', betont: true },
          { ort: [275, 155], breite: 110, text: 'Tag T' },
        ],
        pfeile: [
          [[95, 40], [95, 75]],
          [[95, 105], [95, 140]],
          [[150, 155], [175, 155], [175, 90], [200, 90]],
          [[275, 40], [275, 75]],
          [[275, 105], [275, 140]],
        ],
      }),
      text('Bei 40 Bytes Klartext ist der Geheimtext mit CTR 40 Bytes lang, mit GCM kommen 16 Bytes Tag dazu. CBC muss auffüllen:'),
      mathe('⌈frac{40}{16}⌉ · 16 = 48'),
      text('IV oder Nonce werden bei allen dreien zusätzlich mitgeschickt.'),
    ],
  },
  mehr: [
    {
      titel: 'Alle Betriebsarten im Vergleich',
      bloecke: [
        tabelle(
          ['', 'ECB', 'CBC', 'CTR', 'GCM'],
          [
            ['Schützt den Inhalt', 'nein, Muster bleiben', 'ja', 'ja', 'ja'],
            ['Erkennt Änderungen', 'nein', 'nein', 'nein', 'ja'],
            ['Braucht', 'nichts', 'zufälligen IV', 'einmalige Nonce', 'einmalige Nonce'],
            ['Padding', 'ja', 'ja', 'nein', 'nein'],
            ['Typischer Fehler', 'überhaupt benutzt', 'fester IV, Padding-Fehler verraten', 'Nonce wiederholt', 'Nonce wiederholt'],
            ['Folge', 'Wiederholungen sichtbar', 'gleiche Anfänge sichtbar, Text auslesbar', 'zwei Texte, ein Schlüsselstrom', 'dazu lassen sich Tags fälschen'],
          ],
        ),
      ],
    },
    {
      titel: 'Warum Verschlüsselung keine Echtheit bringt',
      bloecke: [
        text('Bei CTR ist es am deutlichsten. Wer im Geheimtext ein Bit umdreht, dreht dasselbe Bit im Klartext um:'),
        mathe('(c_i ⊕ x) ⊕ s_i = m_i ⊕ x'),
        text('Der Angreifer liest dabei nichts und richtet trotzdem Schaden an. Erst ein Prüfwert mit Schlüssel deckt das auf.'),
        liste(
          'Entweder ein Verfahren nehmen, das beides kann: AES-GCM oder ChaCha20-Poly1305.',
          'Oder erst verschlüsseln, dann einen MAC über den Geheimtext bilden, mit einem zweiten Schlüssel.',
        ),
      ],
    },
  ],
  fehler: [
    'Eine Nonce muss einmalig sein, nicht geheim. Ein einfacher Zähler reicht, solange er nie zurückspringt.',
    'Nach einem Neustart wieder bei Nonce 0 anzufangen, ist ein klassischer Fehler. Dann läuft derselbe Schlüsselstrom noch einmal.',
    'Den Klartext nie verwenden, bevor das Tag geprüft ist.',
    'Ein Hash ohne Schlüssel ersetzt das Tag nicht. Einen Hash kann jeder nach einer Änderung neu berechnen.',
  ],
  fragen: [
    {
      frage: 'Warum braucht man bei CTR die AES-Entschlüsselung nie?',
      antwort: 'Beide Seiten berechnen denselben Schlüsselstrom, und dazu wird nur verschlüsselt. Den Rest erledigt XOR.',
    },
    {
      frage: 'Wie lang sind Geheimtext und Tag zusammen, wenn man 100 Bytes mit AES-GCM verschlüsselt?',
      antwort: '$100 + 16 = 116$ Bytes. Dazu kommt noch die Nonce mit 12 Bytes.',
    },
    {
      frage: 'Zwei Nachrichten wurden mit demselben Schlüssel und derselben Nonce verschlüsselt. An welches Verfahren erinnert das?',
      antwort: 'An ein doppelt benutztes One-Time-Pad. Der Schlüsselstrom ist beide Male gleich und damit kein Geheimnis mehr, auf das man sich verlassen kann.',
    },
  ],
};

export default thema;
