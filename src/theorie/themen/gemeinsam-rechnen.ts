import { liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Mehrere Personen wollen etwas gemeinsam ausrechnen, ohne sich gegenseitig ihre Eingaben zu zeigen. Zum Beispiel: Wie viel verdienen wir im Durchschnitt? Niemand möchte dafür das eigene Gehalt nennen.',
    ),
    text(
      'Mit einer vertrauenswürdigen Person wäre das leicht: Alle flüstern ihr die Zahl zu, sie sagt nur das Ergebnis. Multiparty Computation ersetzt diese Person durch ein Protokoll.',
    ),
  ],
  begriffe: [
    { wort: 'Multiparty Computation', englisch: 'MPC', text: 'Gemeinsames Rechnen auf geheimen Eingaben, bei dem nur das Ergebnis bekannt wird.' },
    {
      wort: 'Simulierbarkeit',
      englisch: 'simulatability',
      text: 'Alles, was eine Person während des Protokolls sieht, hätte sie sich mit der eigenen Eingabe und dem Ergebnis auch selbst ausdenken können. Dann hat sie nichts Zusätzliches gelernt.',
    },
    {
      wort: 'Ehrlich, aber neugierig',
      englisch: 'honest but curious, semi-honest',
      text: 'Hält sich an die Regeln, versucht aber, aus allem Gesehenen möglichst viel herauszulesen.',
    },
    { wort: 'Bösartig', englisch: 'malicious', text: 'Darf alles: lügen, abbrechen, falsche Werte schicken.' },
  ],
  formeln: [
    {
      name: 'Summe mit Zufallsmaske',
      formel: ['s_1 = (r + a) mod N', 's_2 = (s_1 + b) mod N', 's_3 = (s_2 + c) mod N', 'S = (s_3 - r) mod N'],
      zeichen: [
        ['a', 'geheime Zahl von Anna'],
        ['b', 'geheime Zahl von Ben'],
        ['c', 'geheime Zahl von Cem'],
        ['r', 'Zufallszahl von 0 bis $N - 1$, die nur Anna kennt'],
        ['N', 'feste Grenze, größer als jede mögliche Summe'],
        ['s', 'Zwischenwerte, die weitergegeben werden'],
        ['S', 'die Summe'],
      ],
      gilt: '$r$ ist gleichverteilt und wird nur einmal benutzt. Alle halten sich an die Regeln, und niemand spricht sich ab.',
    },
  ],
  beispiel: {
    titel: 'Drei Freunde legen zusammen',
    bloecke: [
      text('Anna gibt 40 Euro, Ben 25 und Cem 60. Sie wollen nur die Summe wissen. Vereinbart ist $N = 1000$, Anna würfelt heimlich $r = 713$.'),
      tabelle(
        ['Schritt', 'Wer rechnet', 'Weitergegeben wird'],
        [
          ['1', 'Anna: 713 + 40', '753 an Ben'],
          ['2', 'Ben: 753 + 25', '778 an Cem'],
          ['3', 'Cem: 778 + 60', '838 an Anna'],
          ['4', 'Anna: 838 − 713', '125 an alle'],
        ],
      ),
      mathe('(838 - 713) mod 1000 = 125 = 40 + 25 + 60'),
      text('Ben sieht nur die 753. Weil $r$ jede Zahl von 0 bis 999 gewesen sein kann, passt dazu jeder mögliche Betrag von Anna. Die 753 hätte er genauso gut selbst würfeln können, und genau das meint Simulierbarkeit.'),
    ],
  },
  mehr: [
    {
      titel: 'Was das Ergebnis selbst verrät',
      bloecke: [
        text('Ein Protokoll kann nicht verhindern, dass man aus dem Ergebnis Schlüsse zieht. Das zählt nicht als Schwäche des Protokolls.'),
        liste(
          'Rechnen nur **zwei** Personen eine Summe aus, kennt danach jede die Zahl der anderen: Ergebnis minus eigene Zahl.',
          'Beim logischen UND zweier Bits lernt man mit der eigenen Eingabe 1 immer die Eingabe der anderen Person. Mit der Eingabe 0 lernt man nichts.',
          'Die Frage „Soll man dieses Ergebnis überhaupt berechnen?“ muss man deshalb vorher klären.',
        ),
      ],
    },
    {
      titel: 'Wenn sich zwei absprechen',
      bloecke: [
        text('Anna kennt 753, Cem kennt 778. Vergleichen beide ihre Zahlen, haben sie Bens Betrag:'),
        mathe('778 - 753 = 25'),
        text('Das einfache Ringverfahren schützt also nur, solange sich niemand verbündet. Stärkere Protokolle teilen jede Eingabe in Stücke auf, siehe das nächste Thema.'),
      ],
    },
  ],
  fehler: [
    'Eine Maske ohne „mod N“ verrät etwas. Kommt bei Ben eine sehr kleine Zahl an, kann Annas Betrag nicht groß sein.',
    'Die Maske nicht wiederverwenden. Bei zwei Runden mit gleichem $r$ verrät die Differenz, wie sich Annas Zahl geändert hat.',
    'Vor jeder Aussage „das ist sicher“ das Angreifermodell nennen: ehrlich, aber neugierig oder bösartig? Allein oder abgesprochen?',
  ],
  fragen: [
    {
      frage: 'Berechne die Summe von 300, 450 und 100 mit $N = 1000$ und $r = 900$. Welche Zahlen werden weitergegeben?',
      antwort: '$(900 + 300) mod 1000 = 200$, $(200 + 450) mod 1000 = 650$ und $(650 + 100) mod 1000 = 750$. Am Ende $(750 - 900) mod 1000 = 850$.',
    },
    {
      frage: 'Was könnte eine bösartige Person beim Ringverfahren anrichten?',
      antwort: 'Cem könnte statt seiner Zahl etwas Beliebiges addieren. Das Ergebnis wäre falsch, und niemand würde es merken.',
    },
    {
      frage: 'Warum muss $N$ größer sein als jede mögliche Summe?',
      antwort: 'Sonst läuft das Ergebnis über. Mit $N = 100$ käme bei einer Summe von 125 nur $125 mod 100 = 25$ heraus.',
    },
  ],
};

export default thema;
