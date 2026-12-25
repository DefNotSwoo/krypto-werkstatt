import { liste, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Irgendwann passiert es. Dann entscheidet nicht mehr die beste Technik, sondern ob jemand weiß, was zu tun ist. Bei einem Brand ist das selbstverständlich: Fluchtweg, Feuerlöscher, Telefonnummer. In der IT muss man das genauso üben.',
    ),
    text(
      'Forensik klärt danach, was geschehen ist. Wie am Tatort gilt: Erst Spuren sichern, dann aufräumen.',
    ),
  ],
  begriffe: [
    { wort: 'Vorfallbehandlung', englisch: 'incident response', text: 'Geplantes Vorgehen vom Erkennen bis zur Nachbereitung.' },
    { wort: 'Forensik', englisch: 'digital forensics', text: 'Spuren so sichern und auswerten, dass das Ergebnis nachvollziehbar und möglichst gerichtsfest ist.' },
    { wort: 'Beweiskette', englisch: 'chain of custody', text: 'Lückenlose Aufzeichnung, wer ein Beweisstück wann hatte und was er damit tat.' },
    { wort: 'Ransomware', text: 'Schadprogramm, das Daten verschlüsselt und Lösegeld verlangt.' },
  ],
  formeln: [],
  beispiel: {
    titel: 'Verschlüsselte Rechner am Montagmorgen',
    bloecke: [
      tabelle(
        ['Phase', 'Was in der Firma passiert'],
        [
          ['Vorbereitung', 'Es gibt einen Notfallplan, eine Telefonliste und getestete Sicherungskopien, die vom Netz getrennt sind.'],
          ['Erkennen und Bewerten', 'Mehrere Leute melden unlesbare Dateien. Protokolle zeigen, welcher Rechner zuerst betroffen war.'],
          ['Eindämmen', 'Betroffene Rechner kommen vom Netz, bleiben aber an.'],
          ['Beseitigen', 'Der Weg hinein wird gefunden und geschlossen, die Systeme werden neu aufgesetzt.'],
          ['Wiederherstellen', 'Die Daten kommen aus der Sicherung zurück, unter genauer Beobachtung.'],
          ['Nachbereiten', 'Ein Bericht hält fest, was geschah und was sich ändern muss.'],
        ],
      ),
      text('Warum „bleiben aber an“? Im Arbeitsspeicher liegen vielleicht noch der Schlüssel oder Spuren des Angreifers. Beim Ausschalten sind sie weg.'),
      text('Hätte es geholfen, wenn die Dateien vorher schon verschlüsselt gewesen wären? Nein. Ransomware verschlüsselt einfach die verschlüsselten Dateien noch einmal. Eigene Verschlüsselung schützt die Vertraulichkeit, nicht die Verfügbarkeit.'),
    ],
  },
  mehr: [
    {
      titel: 'Spuren richtig sichern',
      bloecke: [
        liste(
          '**Flüchtiges zuerst:** Arbeitsspeicher und offene Verbindungen, dann Festplatten, zuletzt Sicherungskopien.',
          '**Nie am Original arbeiten:** Man erstellt eine genaue Kopie und untersucht nur diese.',
          '**Hashwert bilden:** Stimmt der Hash von Kopie und Original überein, wurde nichts verändert.',
          '**Alles aufschreiben:** Uhrzeit, Person, Handgriff.',
        ),
      ],
    },
    {
      titel: 'Warum der Bericht so wichtig ist',
      bloecke: [
        text('Am Ende sind alle müde und möchten vergessen. Gerade dann lohnt sich das Berichten:'),
        liste(
          'Nur so lernt man aus dem Vorfall und verhindert den nächsten.',
          'Es gibt gesetzliche Pflichten. Ein Leck mit persönlichen Daten muss in der EU in der Regel innerhalb von 72 Stunden der Aufsichtsbehörde gemeldet werden.',
          'Andere können sich schützen, wenn sie davon erfahren.',
        ),
      ],
    },
  ],
  fehler: [
    'Sofort alles ausschalten oder neu installieren. Damit vernichtet man die Spuren und kennt den Weg des Angreifers nicht.',
    'Sicherungskopien haben, aber nie ausprobiert haben, ob sie sich zurückspielen lassen.',
    'Die Kopie ständig am Netz lassen. Dann verschlüsselt die Ransomware sie gleich mit.',
    'Schuldige suchen statt Ursachen. Beim nächsten Mal meldet sich dann niemand mehr.',
  ],
  fragen: [
    {
      frage: 'Wozu braucht man in der Forensik eine Hashfunktion?',
      antwort: 'Um zu belegen, dass die untersuchte Kopie genau dem Original entspricht und danach nicht verändert wurde.',
    },
    {
      frage: 'In welcher Phase trennt man einen befallenen Rechner vom Netz, und warum schaltet man ihn nicht gleich aus?',
      antwort: 'Beim Eindämmen. Ohne Netz kann sich nichts weiter ausbreiten, und der Arbeitsspeicher bleibt für die Untersuchung erhalten.',
    },
    {
      frage: 'Ordne zu: Vorbeugen, Erkennen, Wiederherstellen. Wohin gehören Protokolldateien, Schulungen und Sicherungskopien?',
      antwort: 'Protokolle zum Erkennen, Schulungen zum Vorbeugen, Sicherungskopien zum Wiederherstellen.',
    },
  ],
};

export default thema;
