import { bild, klappe, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'CBC verkettet die Blöcke. Vor dem Verschlüsseln wird jeder Block mit dem vorigen Geheimtextblock vermischt. Gleiche Klartextblöcke sehen dadurch verschieden aus.',
    ),
    text(
      'Der erste Block hat keinen Vorgänger, deshalb bekommt er einen zufälligen Startblock, den IV. Und weil nur volle Blöcke in AES passen, wird das Ende aufgefüllt, das nennt man Padding.',
    ),
  ],
  begriffe: [
    { wort: 'CBC', englisch: 'cipher block chaining', text: 'Verkettung der Geheimtextblöcke.' },
    { wort: 'IV', englisch: 'initialization vector', text: 'Zufälliger Startblock. Er ist nicht geheim und wird mitgeschickt, muss aber für jede Nachricht neu und unvorhersagbar sein.' },
    { wort: 'Padding', text: 'Auffüllen auf ein Vielfaches von 16 Bytes.' },
    { wort: 'PKCS#7', text: 'Übliche Regel: Fehlen $p$ Bytes, hängt man $p$-mal das Byte mit dem Wert $p$ an.' },
  ],
  formeln: [
    {
      name: 'Verschlüsseln',
      formel: ['c_0 = "IV"', 'c_i = E_k(m_i ⊕ c_{i-1})'],
      zeichen: [
        ['c', 'Geheimtextblöcke. Der nullte ist der IV.'],
        ['m', 'Klartextblöcke, gezählt ab 1'],
        ['i', 'Nummer des Blocks'],
        ['E', 'AES verschlüsseln'],
        ['k', 'Schlüssel'],
      ],
      gilt: 'Der IV ist zufällig und wird nie wiederverwendet.',
    },
    {
      name: 'Entschlüsseln',
      formel: 'm_i = D_k(c_i) ⊕ c_{i-1}',
      zeichen: [
        ['m', 'Klartextblöcke'],
        ['c', 'Geheimtextblöcke'],
        ['i', 'Nummer des Blocks'],
        ['D', 'AES entschlüsseln'],
        ['k', 'Schlüssel'],
      ],
      gilt: 'Das XOR kommt hier **nach** AES, beim Verschlüsseln kommt es davor.',
    },
    {
      name: 'Länge des Paddings',
      formel: 'p = 16 - (L mod 16)',
      zeichen: [
        ['p', 'Anzahl der angehängten Bytes, zugleich ihr Wert'],
        ['L', 'Länge der Nachricht in Bytes'],
      ],
      gilt: 'Es wird **immer** aufgefüllt. Geht die Länge schon auf, kommt ein ganzer Block dazu.',
    },
  ],
  beispiel: {
    titel: 'Verkettung und Padding',
    bloecke: [
      bild({
        beschreibung:
          'CBC: Klartextblock 1 wird per XOR mit dem IV verknüpft, geht durch AES und wird Geheimtextblock 1. Dieser wird per XOR mit Klartextblock 2 verknüpft, das Ergebnis geht durch AES und wird Geheimtextblock 2.',
        breite: 360,
        hoehe: 225,
        kaesten: [
          { ort: [25, 75], breite: 36, text: 'IV' },
          { ort: [105, 25], breite: 110, text: 'Klartext m₁' },
          { ort: [105, 135], breite: 110, text: 'AES mit k', betont: true },
          { ort: [105, 200], breite: 110, text: 'Geheimtext c₁' },
          { ort: [290, 25], breite: 110, text: 'Klartext m₂' },
          { ort: [290, 135], breite: 110, text: 'AES mit k', betont: true },
          { ort: [290, 200], breite: 110, text: 'Geheimtext c₂' },
        ],
        xor: [[105, 75], [290, 75]],
        pfeile: [
          [[43, 75], [95, 75]],
          [[105, 40], [105, 65]],
          [[105, 85], [105, 120]],
          [[105, 150], [105, 185]],
          [[160, 200], [195, 200], [195, 75], [280, 75]],
          [[290, 40], [290, 65]],
          [[290, 85], [290, 120]],
          [[290, 150], [290, 185]],
        ],
      }),
      text('„HAMMER“ hat 6 Bytes, es fehlen also 10. Angehängt wird zehnmal das Byte 0A, denn 10 ist in Hex A:'),
      mathe('p = 16 - (6 mod 16) = 10'),
      tabelle(
        ['Text', 'Länge', 'Padding in Hex'],
        [
          ['HAMMER', '6', '10-mal 0A'],
          ['WERKSTATTLICHT!', '15', '1-mal 01'],
          ['WERKSTATTSCHLOSS', '16', '16-mal 10, ein ganzer Block'],
        ],
      ),
      text('Warum auch beim letzten Fall? Sonst wüsste man beim Entschlüsseln nicht, ob ein 01 am Ende zur Nachricht gehört oder zum Padding.'),
    ],
  },
  mehr: [
    {
      titel: 'Was CBC nicht schützt',
      bloecke: [
        text('CBC sorgt für Vertraulichkeit. Ob jemand den Geheimtext unterwegs geändert hat, merkt es nicht. Dafür braucht man zusätzlich einen MAC oder gleich GCM.'),
        klappe('Verrät einen Angriff: Bits gezielt umdrehen', [
          text('In der Formel zum Entschlüsseln steht $c_{i-1}$ ganz außen. Ändert man dort etwas, ändert sich im Klartext von Block $i$ genau dasselbe:'),
          mathe('D_k(c_i) ⊕ (c_{i-1} ⊕ x) = m_i ⊕ x'),
          text('Aus einem bekannten Zeichen macht man so ein gewünschtes: $x$ ist das XOR aus beiden. Der Block davor wird dabei zu Unsinn. Trifft es den IV, geht gar nichts kaputt.'),
        ]),
        klappe('Verrät einen Angriff: der Server verrät das Padding', [
          text('Antwortet ein Server verschieden, je nachdem ob das Padding stimmt, reicht dieses eine Bit Information.'),
          liste(
            'Den vorigen Block so verändern, dass das letzte Byte nach dem Entschlüsseln 01 wird. Höchstens 256 Versuche.',
            'Aus dem Treffer folgt der Wert vor dem XOR und damit das echte Klartextbyte.',
            'Dann auf 02 02 zielen, danach auf 03 03 03, bis der Block gelesen ist.',
          ),
          text('Abhilfe: erst die Echtheit prüfen, dann entschlüsseln. Bei jedem Fehler genau dieselbe Antwort geben.'),
        ]),
      ],
    },
  ],
  fehler: [
    'Ein fester IV, etwa lauter Nullen, macht den Anfang wieder vergleichbar: Beginnen zwei Nachrichten gleich, beginnen auch die Geheimtexte gleich.',
    'Der IV muss nicht geheim sein. Er wird einfach vorn an den Geheimtext gehängt.',
    'Beim Verschlüsseln hängt jeder Block von allen vorigen ab. Beim Entschlüsseln braucht man nur den Block selbst und den davor.',
  ],
  fragen: [
    { frage: 'Welches Padding bekommt eine Nachricht mit 45 Bytes?', antwort: '$16 - (45 mod 16) = 3$, also dreimal das Byte 03.' },
    {
      frage: 'Eine Nachricht hat genau 32 Bytes. Wie lang ist der Geheimtext ohne IV?',
      antwort: 'Das Padding ist $16 - (32 mod 16) = 16$ Bytes lang, also ein ganzer Block. Zusammen sind es $32 + 16 = 48$ Bytes.',
    },
    {
      frage: 'Warum sehen gleiche Klartextblöcke bei CBC verschieden aus?',
      antwort: 'Vor AES kommt der vorige Geheimtextblock dazu. Der ist praktisch zufällig, also ist auch die Eingabe von AES jedes Mal eine andere.',
    },
  ],
};

export default thema;
