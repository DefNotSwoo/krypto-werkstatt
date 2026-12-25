import { klappe, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Ein Server muss prüfen können, ob dein Passwort stimmt, soll es aber nicht kennen. Denn früher oder später wird fast jede Datenbank einmal gestohlen.',
    ),
    text(
      'Die Lösung ist ein Fingerabdruck: Gespeichert wird nur der Hashwert. Weil Passwörter aber leicht zu raten sind, reicht das allein nicht. Es braucht zwei Zutaten mehr, nämlich Salz und Langsamkeit.',
    ),
  ],
  begriffe: [
    { wort: 'Salt', text: 'Zufälliger Wert, für jedes Konto ein eigener. Er steht offen neben dem Hash.' },
    { wort: 'Stretching', text: 'Den Hash absichtlich langsam machen, zum Beispiel durch viele Durchläufe.' },
    { wort: 'Pepper', text: 'Ein zusätzliches Geheimnis, das für alle Konten gilt und **nicht** in der Datenbank liegt.' },
    { wort: 'Wortliste', englisch: 'dictionary', text: 'Sammlung häufiger Passwörter, oft aus alten Datenlecks.' },
  ],
  formeln: [
    {
      name: 'Speichern',
      formel: 'h = H^r(s ‖ w)',
      zeichen: [
        ['h', 'gespeicherter Wert'],
        ['H', 'Hashfunktion'],
        ['r', 'Anzahl der Durchläufe. Die hochgestellte Zahl heißt hier: so oft hintereinander anwenden.'],
        ['s', 'Salt'],
        ['w', 'Passwort'],
      ],
      gilt: 'Das ist die Grundidee. In echten Programmen nimmt man ein fertiges Verfahren wie Argon2id, scrypt, bcrypt oder PBKDF2.',
    },
    {
      name: 'Aufwand für den Angreifer',
      formel: ['A_{ohne} = W · r', 'A_{mit} = W · r · K'],
      zeichen: [
        ['A', 'Anzahl der Hashaufrufe, um alle Konten durchzutesten'],
        ['ohne', 'ohne Salt: Ein Durchgang gilt für alle Konten.'],
        ['mit', 'mit Salt: Jedes Konto braucht einen eigenen Durchgang.'],
        ['W', 'Anzahl der getesteten Passwörter'],
        ['r', 'Durchläufe je Passwort'],
        ['K', 'Anzahl der Konten'],
      ],
      gilt: 'Auch die ehrliche Anmeldung kostet $r$ Aufrufe. Das fällt dort nicht auf, weil es nur einmal passiert.',
    },
  ],
  beispiel: {
    titel: 'Ein Verein mit 300 Konten',
    bloecke: [
      text('Der Angreifer hat die Datenbank und eine Liste mit 50 000 häufigen Passwörtern.'),
      tabelle(
        ['Gespeichert wurde', 'Hashaufrufe für alle Konten'],
        [
          ['nur der Hash', '50 000'],
          ['Hash mit Salt', '15 000 000'],
          ['Hash mit Salt und 100 000 Durchläufen', '1 500 000 000 000'],
        ],
      ),
      text('Nachgerechnet:'),
      mathe('50000 · 300 = 15000000'),
      mathe('15000000 · 100000 = 1,5 · 10^12'),
      text('Eine Grafikkarte schafft Milliarden einfache Hashes pro Sekunde. Erst die letzte Zeile bremst sie spürbar aus.'),
    ],
  },
  mehr: [
    {
      titel: 'Was Salt kann und was nicht',
      bloecke: [
        liste(
          'Zwei Konten mit demselben Passwort haben verschiedene Hashwerte.',
          'Fertig berechnete Tabellen werden nutzlos, denn sie müssten für jedes Salt neu erstellt werden.',
          'Gegen den Angriff auf ein **einzelnes** Konto hilft es nicht. Das Salt steht ja daneben, und Raten geht genauso schnell.',
        ),
      ],
    },
    {
      titel: 'So wird geraten',
      bloecke: [
        klappe('Verrät einen Angriff: Wortliste mit Regeln', [
          liste(
            'Jedes Wort der Liste mit dem Salt des Kontos hashen und vergleichen.',
            'Übliche Abwandlungen mitnehmen: großer Anfangsbuchstabe, Jahreszahl am Ende, a wird zu 4, e wird zu 3.',
            'Ohne Salt genügt es, die gespeicherten Hashes in eine Menge zu legen und jeden Kandidaten nur einmal zu berechnen.',
          ),
          text('Aus ein paar hundert Wörtern werden so ein paar tausend Kandidaten. Für einen Rechner ist das nichts.'),
        ]),
      ],
    },
  ],
  fehler: [
    'SHA-256 ist eine gute Hashfunktion und trotzdem falsch für Passwörter. Sie ist zu schnell.',
    'Passwörter nicht verschlüsselt speichern. Wer den Server übernimmt, findet dort auch den Schlüssel.',
    'Ein einziges Salt für alle Konten ist fast so schlecht wie keins.',
    'Das Salt muss nicht geheim sein. Geheim ist nur der Pepper.',
  ],
  fragen: [
    {
      frage: 'In einer gestohlenen Tabelle haben drei Konten denselben Hashwert. Was schließt du daraus?',
      antwort: 'Es wurde ohne Salt gespeichert, oder mit einem gemeinsamen. Und die drei benutzen dasselbe Passwort, vermutlich ein sehr häufiges.',
    },
    {
      frage: 'Verlängert ein Salt mit 16 Bytes die Zeit, um das Passwort eines bestimmten Kontos zu erraten?',
      antwort: 'Praktisch nicht. Der Angreifer kennt das Salt und hängt es einfach dazu.',
    },
    {
      frage: 'Eine Anmeldung dauert durch Stretching 0,2 Sekunden. Wie lange dauern 50 000 Versuche auf demselben Rechner?',
      antwort: '$50000 · 0,2 = 10000$ Sekunden, also knapp drei Stunden. Und das für jedes Konto von vorn.',
    },
  ],
};

export default thema;
