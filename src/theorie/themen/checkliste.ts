import { klappe, liste, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Hier gibt es keine neue Theorie. Diese Seite hilft bei der Frage, mit der jede unbekannte Aufgabe anfängt: Wo schaue ich zuerst hin?',
    ),
    text(
      'Wie in einer echten Werkstatt gilt: erst ansehen, dann messen, dann schrauben. Wer sofort rechnet, übersieht oft das Offensichtliche. Wie das Finale aufgebaut ist, verrät diese Seite nicht.',
    ),
  ],
  begriffe: [
    { wort: 'Angriffsfläche', englisch: 'attack surface', text: 'Alles, was du siehst oder beeinflussen kannst: Dateien, Fehlermeldungen, eigene Eingaben.' },
    { wort: 'Orakel', englisch: 'oracle', text: 'Ein Server, der Fragen beantwortet. Entscheidend ist, was seine Antworten **nebenbei** verraten.' },
    { wort: 'Annahme', englisch: 'assumption', text: 'Etwas, worauf sich ein Verfahren verlässt. Ist sie verletzt, ist das der Ansatzpunkt.' },
  ],
  formeln: [],
  beispiel: {
    titel: 'Eine unbekannte Datei in fünf Fragen',
    bloecke: [
      text('Du findest eine Datei mit 192 Hex-Ziffern und sonst nichts. So könntest du denken:'),
      tabelle(
        ['Frage', 'Beobachtung', 'Schluss'],
        [
          ['Was ist es?', 'nur 0 bis 9 und a bis f', 'Hex, also 96 Bytes'],
          ['Passt die Länge zu etwas?', '96 ist 6 mal 16', 'eine Blockchiffre ist möglich'],
          ['Wiederholt sich etwas?', 'alle sechs Blöcke sind verschieden', 'kein Hinweis auf gleiche Klartextblöcke'],
          ['Was weiß ich über den Inhalt?', 'die Nachricht beginnt sicher mit einer Anrede', 'ein Stück Klartext ist bekannt'],
          ['Was darf ich fragen?', 'ein Server nimmt solche Nachrichten an', 'seine Antworten genau vergleichen'],
        ],
      ),
      text('Noch ist nichts gelöst, aber aus hundert Möglichkeiten sind drei oder vier geworden.'),
    ],
  },
  mehr: [
    {
      titel: 'Allgemeiner Ablauf',
      bloecke: [
        liste(
          '**Lesen:** Ziel, Material und Quelltext ganz durchgehen. Was ist geheim, was ist bekannt, was darf ich bestimmen?',
          '**Annahmen suchen:** Worauf verlässt sich das Verfahren? Einmaligkeit, Zufall, Länge, Echtheit?',
          '**Klein anfangen:** Den vermuteten Fehler mit selbst gewählten, winzigen Werten nachbauen.',
          '**Prüfen:** Ergibt ein Zwischenschritt Sinn, etwa lesbaren Text oder ein bekanntes Format?',
          '**Aufschreiben:** Jeden gefundenen Wert notieren. Bei mehreren Schritten braucht man ihn oft später wieder.',
        ),
      ],
    },
    {
      titel: 'Merkmale erkennen',
      bloecke: [
        text('Die Listen nennen zu jedem Merkmal den naheliegenden Verdacht. Öffne nur die Kategorie, bei der du nicht weiterkommst.'),
        klappe('Verrät Angriffe: Klassisch', [
          liste(
            'Nur Buchstaben und normale Häufigkeiten, aber unlesbar: Transposition.',
            'Häufigkeiten wie im Deutschen, nur auf andere Buchstaben verteilt: Caesar oder Substitution.',
            'Häufigkeiten auffällig flach: Vigenère. Zuerst die Länge des Schlüsselworts suchen.',
          ),
        ]),
        klappe('Verrät Angriffe: XOR und Zufall', [
          liste(
            'Kurzer Schlüssel: alle probieren oder die Wiederholung über den Bit-Abstand finden.',
            'Zwei Geheimtexte mit gleichem Schlüsselstrom: beide per XOR verknüpfen.',
            'Zahlenfolge aus einem einfachen Generator: aus bekannten Ausgaben die nächste berechnen.',
          ),
        ]),
        klappe('Verrät Angriffe: AES', [
          liste(
            'Gleiche Blöcke im Geheimtext: ECB.',
            'Der Server hängt etwas an deine Eingabe an: Byte für Byte auslesen.',
            'CBC ohne Prüfwert: Der vorige Block oder der IV steuert den Klartext.',
            'Verschiedene Fehlermeldungen beim Entschlüsseln: Padding-Orakel.',
          ),
        ]),
        klappe('Verrät Angriffe: RSA', [
          liste(
            'Kleines $n$: zerlegen. Mehrere $n$: paarweise den ggT bilden.',
            'Primzahlen aus einer gemeinsamen Quelle: Verfahren von Fermat.',
            'Kleines $e$ ohne Padding: Wurzel ziehen, bei mehreren Empfängern vorher der Chinesische Restsatz.',
            'Dasselbe $n$ für mehrere Schlüssel: erweiterter Euklid mit den Exponenten.',
          ),
        ]),
        klappe('Verrät Angriffe: Hashes und Protokolle', [
          liste(
            'Hash eines Passworts: Wortliste mit üblichen Abwandlungen.',
            'Prüfwert aus Schlüssel und Nachricht ohne HMAC: verlängern.',
            'Diffie-Hellman mit kleinem $p$ oder $p - 1$ mit nur kleinen Faktoren: diskreter Logarithmus.',
            'Niemand prüft, von wem die Zahlen kommen: in die Mitte setzen.',
          ),
        ]),
      ],
    },
  ],
  fehler: [
    'Sich auf die erste Idee festlegen. Nach zehn Minuten ohne Fortschritt lieber noch einmal das Material lesen.',
    'Zeichen und Bytes verwechseln. Vor jeder Rechnung klären, ob etwas Text, Hex oder Base64 ist.',
    'Das Verfahren selbst angreifen wollen. In fast allen Aufgaben hält der Baustein, falsch ist seine Benutzung.',
    'Um eine Stelle verrutschen: Zählt der Text ab 0 oder ab 1? Gehört das Leerzeichen mit dazu?',
  ],
  fragen: [
    {
      frage: 'Ein Geheimtext hat 37 Bytes. Welche der vier Betriebsarten ECB, CBC, CTR und GCM kommen ohne weitere Angaben infrage?',
      antwort: 'ECB und CBC mit üblichem Padding ergeben immer Vielfache von 16, sie scheiden aus. CTR und GCM passen, denn sie füllen nicht auf.',
    },
    {
      frage: 'Ein Text besteht aus Buchstaben, Ziffern, `+` und `/` und endet auf `==`. Was ist das wahrscheinlich?',
      antwort: 'Base64. Das ist keine Verschlüsselung, sondern nur eine andere Schreibweise. Erst umwandeln, dann weiter untersuchen.',
    },
    {
      frage: 'Woran merkst du bei mehreren Schritten, dass ein Zwischenergebnis stimmt?',
      antwort: 'Es hat eine erkennbare Form: lesbarer Text, eine erwartete Länge oder ein Format aus der Beschreibung. Sieht es wie Zufall aus, liegt der Fehler vermutlich davor.',
    },
  ],
};

export default thema;
