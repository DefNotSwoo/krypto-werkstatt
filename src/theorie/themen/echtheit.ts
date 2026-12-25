import { bild, klappe, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Gute Verschlüsselung nützt nichts, wenn man mit der falschen Person spricht. Und eine echte Nachricht kann trotzdem schaden, wenn sie zum zweiten Mal ankommt.',
    ),
    text(
      'Ein Protokoll legt fest, wer wann was schickt. Es muss zwei Fragen beantworten: **Wer** bist du? Und ist das, was du sagst, **frisch**?',
    ),
  ],
  begriffe: [
    { wort: 'Digitale Signatur', englisch: 'digital signature', text: 'Unterschrift mit dem privaten Schlüssel. Prüfen kann sie jeder mit dem öffentlichen.' },
    { wort: 'Zertifikat', englisch: 'certificate', text: 'Eine vertrauenswürdige Stelle bestätigt mit ihrer Signatur, wem ein öffentlicher Schlüssel gehört.' },
    { wort: 'Fingerabdruck', englisch: 'fingerprint', text: 'Kurzer Hash eines Schlüssels, den Menschen über einen zweiten Weg vergleichen können.' },
    { wort: 'Replay-Angriff', englisch: 'replay attack', text: 'Eine echte, aufgezeichnete Nachricht wird später noch einmal geschickt.' },
    { wort: 'Nonce', text: 'Einmaliger Wert, der eine Nachricht an genau einen Vorgang bindet.' },
  ],
  formeln: [
    {
      name: 'Signieren und Prüfen',
      formel: ['s = Sign(sk, m)', 'Verify(vk, m, s) = 1'],
      zeichen: [
        ['s', 'Signatur'],
        ['Sign', 'unterschreiben'],
        ['sk', 'privater Schlüssel der Person, die **unterschreibt**'],
        ['m', 'Nachricht'],
        ['Verify', 'prüfen. Das Ergebnis ist 1 für gültig und 0 für ungültig.'],
        ['vk', 'öffentlicher Schlüssel derselben Person'],
      ],
      gilt: 'Ohne den privaten Schlüssel kann niemand eine gültige Signatur zu einer neuen Nachricht erzeugen.',
    },
    {
      name: 'Beweis durch Aufgabe und Antwort',
      formel: ['r = "Zufall"', 't = MAC(k, r)'],
      zeichen: [
        ['r', 'Nonce, von der prüfenden Seite frisch gewürfelt und verschickt'],
        ['t', 'Antwort der anderen Seite'],
        ['MAC', 'Prüfwert mit Schlüssel'],
        ['k', 'gemeinsamer Schlüssel'],
      ],
      gilt: 'Eine alte Antwort hilft nicht weiter, denn beim nächsten Mal ist $r$ ein anderer Wert.',
    },
  ],
  beispiel: {
    titel: 'Ein Garagentor mit Funkschlüssel',
    bloecke: [
      text('Der Funkschlüssel schickt „auf“ zusammen mit einem MAC. Fälschen kann das niemand. Trotzdem steht das Tor nachts offen: Jemand hat das Signal aufgezeichnet und wieder abgespielt.'),
      tabelle(
        ['Schutz', 'So geht es', 'Schwäche'],
        [
          ['Zähler', 'Jede Nachricht enthält eine höhere Nummer. Das Tor lehnt alte ab.', 'Beide Seiten müssen sich den Stand merken.'],
          ['Zeitstempel', 'Nur Nachrichten der letzten Sekunden gelten.', 'Die Uhren müssen stimmen, und ein kurzes Fenster bleibt.'],
          ['Nonce', 'Das Tor schickt eine Zufallszahl, die Antwort muss dazu passen.', 'Es braucht eine Nachricht mehr.'],
        ],
      ),
      text('Wichtig ist bei allen dreien: Zähler, Zeit oder Nonce gehen **in den MAC mit ein**. Sonst ändert der Angreifer sie einfach.'),
      text('Wie lang muss eine zufällige Nonce sein? Nach dem Geburtstagsparadoxon droht eine Wiederholung bei 64 Bit erst nach so vielen Nachrichten:'),
      mathe('1,18 · sqrt{2^64} ≈ 5,1 · 10^9'),
    ],
  },
  mehr: [
    {
      titel: 'Schlüsselaustausch ohne Echtheit',
      bloecke: [
        text('Diffie-Hellman schützt vor Zuhörern. Gegen jemanden, der die Leitung kontrolliert, braucht es zusätzlich einen Nachweis, von wem die Zahlen stammen.'),
        klappe('Verrät einen Angriff: in der Mitte sitzen', [
          bild({
            beschreibung:
              'Alice hat einen Schlüssel K1 mit Mallory, Bob hat einen anderen Schlüssel K2 mit Mallory. Alice und Bob glauben, direkt miteinander verbunden zu sein.',
            breite: 360,
            hoehe: 110,
            kaesten: [
              { ort: [45, 30], breite: 74, text: 'Alice' },
              { ort: [180, 30], breite: 84, text: 'Mallory', betont: true },
              { ort: [315, 30], breite: 74, text: 'Bob' },
              { ort: [112, 90], breite: 100, text: 'Schlüssel K₁' },
              { ort: [248, 90], breite: 100, text: 'Schlüssel K₂' },
            ],
            pfeile: [
              [[82, 30], [138, 30]],
              [[222, 30], [278, 30]],
              [[112, 75], [112, 34]],
              [[248, 75], [248, 34]],
            ],
          }),
          liste(
            'Mallory fängt beide öffentlichen Zahlen ab und schickt jeweils eine eigene weiter.',
            'Mit jeder Seite entsteht ein eigener Schlüssel.',
            'Jede Nachricht wird entschlüsselt, gelesen, vielleicht geändert und neu verschlüsselt.',
          ),
          text('Ein Losungswort über denselben Kanal hilft nicht, Mallory reicht es einfach weiter. Ein Fingerabdruck hilft nur, wenn er lang genug ist. Mit 3 Hex-Ziffern gibt es nur $16^3 = 4096$ verschiedene, da findet man schnell einen passenden.'),
        ]),
      ],
    },
    {
      titel: 'So lösen es echte Systeme',
      bloecke: [
        liste(
          '**Webseiten (TLS):** Der Server signiert den Austausch. Ein Zertifikat belegt, wem der Schlüssel gehört.',
          '**Messenger:** Man vergleicht eine Sicherheitsnummer oder scannt einen QR-Code, also über einen zweiten Weg.',
          '**SSH:** Beim ersten Mal wird der Fingerabdruck angezeigt. Ändert er sich später, gibt es eine Warnung.',
        ),
      ],
    },
  ],
  fehler: [
    'Signieren ist nicht „Verschlüsseln mit dem privaten Schlüssel“. Eine signierte Nachricht bleibt lesbar.',
    'Ein Zertifikat sagt, wem ein Schlüssel gehört. Ob diese Person vertrauenswürdig ist, sagt es nicht.',
    'Verschlüsselung verhindert kein Replay. Der Angreifer muss eine Nachricht nicht verstehen, um sie zu wiederholen.',
  ],
  fragen: [
    {
      frage: 'Alice schickt Bob eine signierte **und** verschlüsselte Nachricht. Welche Schlüssel benutzt sie?',
      antwort: 'Zum Signieren ihren eigenen privaten, zum Verschlüsseln Bobs öffentlichen.',
    },
    {
      frage: 'Eine Bank nimmt nur signierte Überweisungen an. Was passiert, wenn jemand eine davon zehnmal schickt?',
      antwort: 'Jede ist gültig signiert und würde ausgeführt. Deshalb braucht jede Überweisung eine eindeutige Nummer, die mitsigniert wird und nur einmal gilt.',
    },
    {
      frage: 'Warum reicht es nicht, den öffentlichen Schlüssel einer Person einfach per E-Mail zu bekommen?',
      antwort: 'Wer die E-Mail verändern kann, schickt seinen eigenen Schlüssel. Man muss ihn über einen zweiten Weg oder ein Zertifikat prüfen.',
    },
  ],
};

export default thema;
