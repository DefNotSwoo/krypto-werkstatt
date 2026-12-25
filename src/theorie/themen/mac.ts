import { klappe, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Ein Hash zeigt, ob sich Daten geändert haben. Er zeigt nicht, **wer** ihn berechnet hat, denn das kann jeder. Ein MAC schließt diese Lücke: Es ist ein Fingerabdruck, für den man einen geheimen Schlüssel braucht.',
    ),
    text(
      'Das ist wie ein Firmenstempel, der im Tresor liegt. Jeder kann den Abdruck ansehen, aber nur wer den Stempel hat, kann einen neuen machen.',
    ),
  ],
  begriffe: [
    { wort: 'MAC', englisch: 'message authentication code', text: 'Prüfwert aus Nachricht und Schlüssel. Er schützt Integrität und Authentizität.' },
    { wort: 'HMAC', text: 'Die übliche Bauanleitung für einen MAC aus einer Hashfunktion.' },
    { wort: 'Fälschung', englisch: 'forgery', text: 'Ein gültiger Prüfwert zu einer Nachricht, die der Schlüsselbesitzer nie gestempelt hat.' },
  ],
  formeln: [
    {
      name: 'MAC berechnen und prüfen',
      formel: ['t = MAC(k, m)', 't_{neu} = MAC(k, m)'],
      zeichen: [
        ['t', 'Prüfwert, der mitgeschickt wird'],
        ['MAC', 'das Verfahren, zum Beispiel HMAC mit SHA-256'],
        ['k', 'gemeinsamer geheimer Schlüssel'],
        ['m', 'Nachricht'],
        ['neu', 'von der empfangenden Seite selbst berechnet'],
      ],
      gilt: 'Angenommen wird die Nachricht nur, wenn beide Werte gleich sind.',
    },
    {
      name: 'HMAC',
      formel: ['i = H((K ⊕ ipad) ‖ m)', 't = H((K ⊕ opad) ‖ i)'],
      zeichen: [
        ['H', 'Hashfunktion'],
        ['K', 'Schlüssel, mit Nullbytes auf die Blocklänge aufgefüllt, bei SHA-256 sind das 64 Bytes'],
        ['ipad', 'Block aus lauter Bytes 36 in Hex'],
        ['opad', 'Block aus lauter Bytes 5C in Hex'],
        ['m', 'Nachricht'],
        ['i', 'Zwischenergebnis, bleibt geheim'],
        ['t', 'Prüfwert'],
      ],
      gilt: 'Der Schlüssel geht zweimal ein, innen und außen. Schlüssel, die länger als ein Block sind, werden vorher gehasht.',
    },
  ],
  beispiel: {
    titel: 'Eine Nachricht ans Werkstor',
    bloecke: [
      text('Werkstatt und Tor kennen beide den Schlüssel „WERKSTATT“. Mit HMAC und SHA-256 ergibt sich:'),
      tabelle(
        ['Nachricht', 'Prüfwert, die ersten 16 Hex-Ziffern'],
        [['Tor auf', '653cd5dc 158d472d']],
      ),
      text('Ändert jemand die Nachricht in „Tor zu“, passt der Prüfwert nicht mehr. Einen neuen kann er ohne Schlüssel nicht berechnen. Bei 256 Bit trifft Raten mit dieser Wahrscheinlichkeit:'),
      mathe('frac{1}{2^256} ≈ 8,6 · 10^{-78}'),
      text('Aber Vorsicht: Die Nachricht „Tor auf“ samt Prüfwert kann ein Angreifer aufzeichnen und später noch einmal schicken. Dagegen hilft der MAC allein nicht.'),
    ],
  },
  mehr: [
    {
      titel: 'MAC oder Signatur?',
      bloecke: [
        tabelle(
          ['', 'MAC', 'Digitale Signatur'],
          [
            ['Schlüssel', 'einer, beide Seiten kennen ihn', 'privater zum Signieren, öffentlicher zum Prüfen'],
            ['Wer kann prüfen?', 'nur wer den Schlüssel hat', 'jeder'],
            ['Beweis gegenüber Dritten', 'nein, beide könnten es gewesen sein', 'ja'],
            ['Geschwindigkeit', 'sehr schnell', 'deutlich langsamer'],
          ],
        ),
      ],
    },
    {
      titel: 'Warum der Aufbau so umständlich ist',
      bloecke: [
        text('Naheliegend wäre, einfach Schlüssel und Nachricht hintereinander zu hashen. Bei SHA-256 ist das unsicher.'),
        klappe('Verrät einen Angriff: einen Hash verlängern', [
          text('Selbst gebaut wäre der Prüfwert:'),
          mathe('t = H(k ‖ m)'),
          text('SHA-256 gibt am Ende seinen vollständigen inneren Zustand aus. Wer $t$ kennt, setzt die Rechnung dort fort und hängt weitere Blöcke an, ohne $k$ zu kennen:'),
          mathe('t_{neu} = H(k ‖ m ‖ p ‖ x)'),
          liste(
            '$p$ ist das Padding, das SHA-256 nach $k$ und $m$ angefügt hat. Dafür muss man nur die Länge des Schlüssels kennen oder ausprobieren.',
            '$x$ ist frei wählbar.',
            'HMAC verhindert das, weil außen noch einmal mit dem Schlüssel gehasht wird. Das Zwischenergebnis bekommt niemand zu sehen.',
          ),
        ]),
      ],
    },
  ],
  fehler: [
    'Prüfwerte nicht mit einem normalen Vergleich prüfen, der beim ersten Unterschied abbricht. Die Dauer verrät sonst, wie viele Zeichen stimmen. In Java hilft `MessageDigest.isEqual`.',
    'Ein MAC verschlüsselt nichts. Die Nachricht bleibt lesbar.',
    'Für Verschlüsselung und MAC verschiedene Schlüssel nehmen.',
    'Einen MAC nie selbst erfinden, sondern HMAC aus einer Bibliothek benutzen.',
  ],
  fragen: [
    {
      frage: 'Alice und Bob streiten vor Gericht, wer eine Nachricht mit gültigem MAC geschrieben hat. Hilft der MAC?',
      antwort: 'Nein. Beide kennen den Schlüssel, also könnten beide ihn berechnet haben. Dafür braucht man eine digitale Signatur.',
    },
    {
      frage: 'Ein Download steht mit seinem SHA-256-Wert auf derselben Webseite. Wovor schützt das?',
      antwort: 'Vor Übertragungsfehlern. Vor einem Angreifer nicht: Wer die Datei auf der Seite austauschen kann, ändert auch den angezeigten Wert.',
    },
    {
      frage: 'Welche Sicherheitsziele erreicht ein MAC, welches nicht?',
      antwort: 'Integrität und Authentizität zwischen den beiden Seiten. Vertraulichkeit erreicht er nicht.',
    },
  ],
};

export default thema;
