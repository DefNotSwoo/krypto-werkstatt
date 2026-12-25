import { liste, quelltext, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Die meisten Angriffe brechen keine Verschlüsselung. Sie nutzen einen Programmierfehler. Zwei Muster kommen immer wieder vor: Eingaben werden für Befehle gehalten, oder ein Programm schreibt an eine Stelle, die ihm nicht gehört.',
    ),
    text(
      'Seitenkanäle sind heimtückischer. Hier ist das Programm korrekt, aber seine Ausführung verrät etwas: durch Zeit, Strom oder Spuren im Zwischenspeicher. Wie ein Pokerspieler, der bei guten Karten blinzelt.',
    ),
  ],
  begriffe: [
    { wort: 'Injection', text: 'Eine Eingabe wird als Teil eines Befehls ausgeführt.' },
    { wort: 'Pufferüberlauf', englisch: 'buffer overflow', text: 'Ein Programm schreibt über das Ende eines Speicherbereichs hinaus und verändert fremde Daten.' },
    { wort: 'Seitenkanal', englisch: 'side channel', text: 'Unbeabsichtigter Informationsfluss über messbares Verhalten.' },
    { wort: 'Zwischenspeicher', englisch: 'cache', text: 'Kleiner, schneller Speicher im Prozessor. Was vor Kurzem gelesen wurde, ist beim nächsten Mal messbar schneller da.' },
    { wort: 'Spekulative Ausführung', englisch: 'speculative execution', text: 'Der Prozessor rechnet auf Verdacht weiter und verwirft das Ergebnis, wenn er falsch lag.' },
  ],
  formeln: [],
  beispiel: {
    titel: 'Wenn Daten zu Befehlen werden',
    bloecke: [
      text('Ein Programm baut eine Datenbankabfrage zusammen, indem es Text aneinanderhängt:'),
      quelltext(`
String abfrage = "SELECT * FROM lieder WHERE titel = '" + eingabe + "'";`),
      text('Wer als Titel `Rock \'n\' Roll` eingibt, bekommt einen Fehler, denn das Hochkomma beendet den Text zu früh. Damit ist klar: Die Eingabe kann die **Struktur** des Befehls verändern. Ein Angreifer würde das gezielt tun.'),
      text('Richtig ist eine Abfrage mit Platzhalter. Befehl und Daten reisen getrennt:'),
      quelltext(`
PreparedStatement s = db.prepareStatement("SELECT * FROM lieder WHERE titel = ?");
s.setString(1, eingabe);`),
      text('Jetzt ist jede Eingabe nur noch ein Titel, egal welche Zeichen darin stehen.'),
    ],
  },
  mehr: [
    {
      titel: 'Dasselbe Muster an anderen Stellen',
      bloecke: [
        tabelle(
          ['Wo', 'Was schiefgeht', 'Abhilfe'],
          [
            ['Datenbank', 'Eingabe verändert die Abfrage', 'Platzhalter'],
            ['Webseite', 'Eingabe läuft als Skript im Browser anderer', 'Ausgabe maskieren, Content Security Policy'],
            ['Kommandozeile', 'Eingabe startet weitere Programme', 'Argumente einzeln übergeben'],
            ['Speicher in C', 'zu lange Eingabe überschreibt Nachbarn', 'Längen prüfen, Sprachen mit Speicherschutz'],
          ],
        ),
        text('Diese Website macht das vor: Texte sind Daten und werden nie als HTML eingesetzt. Eine Content Security Policy sperrt außerdem fremde Skripte.'),
      ],
    },
    {
      titel: 'Meltdown und Spectre',
      bloecke: [
        text('Beide wurden 2018 bekannt, zusammen betrafen sie fast alle Rechner. Der Ablauf in Worten:'),
        liste(
          'Der Prozessor rechnet spekulativ weiter und liest dabei Daten, die das Programm nicht lesen dürfte.',
          'Er bemerkt den Irrtum und verwirft das Ergebnis. Für das Programm ist nichts passiert.',
          'Im Zwischenspeicher bleibt aber eine Spur zurück. Welche, hängt von den verbotenen Daten ab.',
          'Durch Messen von Zugriffszeiten lässt sich die Spur auslesen.',
        ),
        text('**Meltdown** überwindet so die Grenze zwischen Programm und Betriebssystem. **Spectre** bringt ein fremdes Programm dazu, seine eigenen Geheimnisse spekulativ anzufassen. Geholfen haben Änderungen an Betriebssystemen, Übersetzern und Prozessoren, die zum Teil Geschwindigkeit kosten.'),
      ],
    },
    {
      titel: 'Schutz gegen Seitenkanäle',
      bloecke: [
        liste(
          'Laufzeit und Speicherzugriffe dürfen nicht von Geheimnissen abhängen.',
          'Fehlermeldungen und Antwortzeiten dürfen nichts über den Grund verraten.',
          'Deshalb: geprüfte Bibliotheken statt eigener Kryptografie.',
        ),
      ],
    },
  ],
  fehler: [
    'Gefährliche Zeichen herausfiltern wollen. Man vergisst immer eins. Trennung von Befehl und Daten ist der bessere Weg.',
    'Meltdown und Spectre für Programmierfehler halten. Die betroffenen Programme sind korrekt, das Problem steckt im Prozessor.',
    'Eingaben nur im Browser prüfen. Ein Angreifer schickt seine Anfragen ohne Browser.',
  ],
  fragen: [
    {
      frage: 'Warum hilft es gegen Injection nicht, dass die Datenbank mit AES verschlüsselt ist?',
      antwort: 'Das Programm selbst darf die Daten entschlüsselt lesen, und der Angreifer lässt es für sich arbeiten.',
    },
    {
      frage: 'Wie nutzt der Angreifer bei Meltdown etwas, das der Prozessor längst verworfen hat?',
      antwort: 'Verworfen wird nur das Ergebnis. Die Veränderung im Zwischenspeicher bleibt und lässt sich über Zugriffszeiten messen.',
    },
    {
      frage: 'Welche Aufgabe in dieser Werkstatt hat ebenfalls mit einem Seitenkanal im weiteren Sinn zu tun?',
      antwort: 'Der pingelige Pförtner. Dort verrät die Antwort des Servers nebenbei etwas über den entschlüsselten Text.',
    },
  ],
};

export default thema;
