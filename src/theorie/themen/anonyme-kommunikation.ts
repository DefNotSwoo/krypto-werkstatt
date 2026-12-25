import { bild, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Verschlüsselung versteckt, **was** du schreibst. Sie versteckt nicht, **mit wem**, wann und wie viel. Wer sieht, dass jemand nachts um drei eine Krisenhotline anruft, muss das Gespräch nicht hören.',
    ),
    text(
      'Anonyme Kommunikation versteckt auch diese Verbindung. Das bekannteste Netz dafür heißt Tor. Eine Nachricht wandert dort in mehreren Umschlägen über mehrere Boten, und keiner kennt den ganzen Weg.',
    ),
  ],
  begriffe: [
    { wort: 'Metadaten', englisch: 'metadata', text: 'Daten über Daten: Absender, Empfänger, Zeitpunkt, Größe, Dauer.' },
    { wort: 'Relay', text: 'Rechner im Anonymitätsnetz, der Nachrichten weiterreicht. Viele werden von Freiwilligen betrieben.' },
    { wort: 'Onion Routing', text: 'Verschlüsselung in Schichten wie bei einer Zwiebel. Jedes Relay entfernt genau eine.' },
    { wort: 'Verkehrsanalyse', englisch: 'traffic analysis', text: 'Rückschlüsse aus Zeitpunkt und Menge der Daten, ohne den Inhalt zu kennen.' },
    { wort: 'Forward Secrecy', text: 'Sitzungsschlüssel werden danach gelöscht. Wer später einen Rechner übernimmt, kann alte Aufzeichnungen nicht entschlüsseln.' },
  ],
  formeln: [
    {
      name: 'Eine Zwiebel mit drei Schichten',
      formel: ['z_3 = Enc(k_3, "Ziel" ‖ m)', 'z_2 = Enc(k_2, R_3 ‖ z_3)', 'z_1 = Enc(k_1, R_2 ‖ z_2)'],
      zeichen: [
        ['z', 'Zwiebel nach jeder Schicht. Gebaut wird von innen nach außen.'],
        ['Enc', 'symmetrisch verschlüsseln'],
        ['k', 'Schlüssel mit dem jeweiligen Relay, vorher per Diffie-Hellman vereinbart'],
        ['R', 'Adresse des jeweiligen Relays'],
        ['m', 'Nachricht'],
      ],
      gilt: 'Der Absender kennt alle drei Schlüssel, jedes Relay nur seinen eigenen. Geschickt wird $z_1$ an das erste Relay.',
    },
    {
      name: 'Zielkonflikt',
      formel: '2 · ℓ · β ≥ 1',
      zeichen: [
        ['ℓ', 'Verzögerung: so viele Runden darf eine Nachricht unterwegs sein'],
        ['β', 'Anteil der Runden, in denen jeder Nutzer eine Scheinnachricht schickt'],
      ],
      gilt: 'Ist das Produkt deutlich kleiner als 1, ist starke Anonymität gegen einen Beobachter des ganzen Netzes unmöglich. Es ist eine Mindestbedingung und keine Garantie.',
    },
  ],
  beispiel: {
    titel: 'Der Weg einer Nachricht durch Tor',
    bloecke: [
      bild({
        beschreibung:
          'Eine Nachricht geht vom Client über Relay 1, Relay 2 und Relay 3 zum Ziel. Bei jedem Relay wird eine Verschlüsselungsschicht entfernt.',
        breite: 360,
        hoehe: 100,
        kaesten: [
          { ort: [32, 30], breite: 54, text: 'Client' },
          { ort: [109, 30], breite: 40, text: 'R₁', betont: true },
          { ort: [180, 30], breite: 40, text: 'R₂', betont: true },
          { ort: [251, 30], breite: 40, text: 'R₃', betont: true },
          { ort: [328, 30], breite: 54, text: 'Ziel' },
          { ort: [75, 82], breite: 34, text: 'z₁' },
          { ort: [145, 82], breite: 34, text: 'z₂' },
          { ort: [216, 82], breite: 34, text: 'z₃' },
          { ort: [286, 82], breite: 34, text: 'm' },
        ],
        pfeile: [
          [[59, 30], [89, 30]],
          [[129, 30], [160, 30]],
          [[200, 30], [231, 30]],
          [[271, 30], [301, 30]],
          [[75, 67], [75, 34]],
          [[145, 67], [145, 34]],
          [[216, 67], [216, 34]],
          [[286, 67], [286, 34]],
        ],
      }),
      text('Wer weiß was?'),
      tabelle(
        ['Station', 'kennt den Absender', 'kennt das Ziel', 'sieht den Inhalt'],
        [
          ['Relay 1', 'ja', 'nein', 'nein'],
          ['Relay 2', 'nein', 'nein', 'nein'],
          ['Relay 3', 'nein', 'ja', 'nur ohne HTTPS'],
          ['Internetanbieter', 'ja', 'nein, nur dass Tor benutzt wird', 'nein'],
          ['Ziel', 'nein', 'ist es selbst', 'ja'],
        ],
      ),
      text('Erst wenn Relay 1 und Relay 3 zusammenarbeiten, lässt sich die Verbindung zuordnen.'),
    ],
  },
  mehr: [
    {
      titel: 'Der Angriff über das Muster',
      bloecke: [
        text('Wer beide Enden beobachtet, braucht keinen Schlüssel. Gehen links um 14:03:07 genau 48 Pakete hinein und rechts kurz darauf 48 Pakete heraus, ist der Zusammenhang klar. Gegenmittel kosten etwas:'),
        tabelle(
          ['Gegenmittel', 'So wirkt es', 'Preis'],
          [
            ['Scheinnachrichten', 'Alle senden ständig gleich viel, echte Nachrichten fallen nicht auf.', 'viel Bandbreite'],
            ['Sammeln und mischen', 'Relays warten, bis viele Nachrichten da sind, und schicken sie durcheinander weiter.', 'lange Verzögerung'],
          ],
        ),
        text('Beides lässt sich nicht gleichzeitig vermeiden, das sagt die Formel zum Zielkonflikt. Schickt jeder Nutzer nur in jeder hundertsten Runde etwas Falsches, muss man mindestens so viele Runden warten:'),
        mathe('frac{1}{2 · 0,01} = 50'),
        text('Tor entscheidet sich für Geschwindigkeit, damit man damit im Netz surfen kann. Gegen jemanden, der das ganze Netz überwacht, schützt es deshalb ausdrücklich nicht.'),
      ],
    },
    {
      titel: 'Tor oder VPN?',
      bloecke: [
        liste(
          'Ein VPN ist **ein** Bote. Sein Betreiber sieht Absender und Ziel, man verlagert das Vertrauen nur.',
          'Bei Tor ist das Wissen auf drei Relays verteilt, die nichts miteinander zu tun haben sollten.',
          'Beides hilft nicht, wenn man sich auf der Zielseite mit dem eigenen Namen anmeldet.',
        ),
      ],
    },
  ],
  fehler: [
    'Ende-zu-Ende-Verschlüsselung ist keine Anonymität. Die Metadaten bleiben sichtbar.',
    'Tor verschlüsselt nur bis zum letzten Relay. Ohne HTTPS kann dieses mitlesen.',
    'Anonymität braucht Gesellschaft. Wer als Einziger ein Netz benutzt, fällt gerade dadurch auf.',
  ],
  fragen: [
    {
      frage: 'Warum reicht ein einziges Relay nicht?',
      antwort: 'Es würde Absender und Ziel gleichzeitig kennen. Wer es betreibt oder überwacht, wüsste alles.',
    },
    {
      frage: 'In welcher Reihenfolge verschlüsselt der Absender, und wer entfernt welche Schicht?',
      antwort: 'Zuerst für Relay 3, dann für 2, zuletzt für 1. Unterwegs ist es umgekehrt: Relay 1 entfernt die äußerste Schicht, Relay 3 die innerste.',
    },
    {
      frage: 'Welche Verzögerung ist mindestens nötig, wenn jeder Nutzer in jeder zehnten Runde eine Scheinnachricht schickt?',
      antwort: '$frac{1}{2 · 0,1} = 5$ Runden, und das ist nur die Untergrenze.',
    },
  ],
};

export default thema;
