import { mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'Wie viele Möglichkeiten gibt es? Diese Frage steckt hinter jeder Aussage über Schlüssel und Passwörter. Wer richtig zählt, weiß, wie lange ein Angreifer höchstens probieren muss.',
    ),
    text(
      'Fast alles lässt sich auf zwei Fragen zurückführen: Kommt es auf die Reihenfolge an? Und darf etwas mehrfach vorkommen?',
    ),
  ],
  begriffe: [
    { wort: 'Wahrscheinlichkeitsraum', englisch: 'probability space', text: 'Alle möglichen Ergebnisse zusammen mit ihren Wahrscheinlichkeiten.' },
    { wort: 'Gleichverteilt', englisch: 'uniform', text: 'Jedes Ergebnis ist gleich wahrscheinlich.' },
    { wort: 'Zufallsgröße', englisch: 'random variable', text: 'Ordnet jedem Ergebnis einen Wert zu, zum Beispiel zwei Würfeln ihre Augensumme.' },
    { wort: 'Erwartungswert', englisch: 'expected value', text: 'Durchschnitt auf lange Sicht, jeder Wert gewichtet mit seiner Wahrscheinlichkeit.' },
  ],
  formeln: [
    {
      name: 'Folgen mit Wiederholung',
      formel: 'A = m^k',
      zeichen: [
        ['A', 'Anzahl der Möglichkeiten'],
        ['m', 'Auswahl an jeder Stelle'],
        ['k', 'Anzahl der Stellen'],
      ],
      gilt: 'Die Reihenfolge zählt, und alles darf mehrfach vorkommen. Der typische Fall für Schlüssel und Passwörter.',
    },
    {
      name: 'Folgen ohne Wiederholung',
      formel: 'A = m · (m - 1) · "…" · (m - k + 1)',
      zeichen: [
        ['A', 'Anzahl der Möglichkeiten'],
        ['m', 'Auswahl an der ersten Stelle'],
        ['k', 'Anzahl der Stellen'],
      ],
      gilt: 'Die Reihenfolge zählt, aber nichts kommt doppelt vor. Das sind $k$ Faktoren.',
    },
    {
      name: 'Auswahl ohne Reihenfolge',
      formel: 'binom{n}{k} = frac{n!}{k! · (n - k)!}',
      zeichen: [
        ['n', 'Anzahl der Dinge insgesamt'],
        ['k', 'so viele werden ausgewählt'],
      ],
      gilt: 'Gesprochen „n über k“. Damit zählt man auch, wie viele Bitfolgen der Länge $n$ genau $k$ Einsen haben: Man wählt die Plätze der Einsen aus.',
    },
    {
      name: 'Erwartungswert',
      formel: 'E = sum_{i=1}^{n} p_i · w_i',
      zeichen: [
        ['E', 'Erwartungswert'],
        ['i', 'Nummer des Ergebnisses'],
        ['n', 'Anzahl der Ergebnisse'],
        ['p', 'Wahrscheinlichkeit des Ergebnisses. Alle zusammen ergeben 1.'],
        ['w', 'Wert des Ergebnisses'],
      ],
      gilt: 'Der Erwartungswert muss selbst kein mögliches Ergebnis sein. Beim Würfel ist er 3,5.',
    },
  ],
  beispiel: {
    titel: 'Ein Zahlenschloss mit vier Stellen',
    bloecke: [
      tabelle(
        ['Regel', 'Rechnung', 'Möglichkeiten'],
        [
          ['alles erlaubt', '10 · 10 · 10 · 10', '10000'],
          ['alle Ziffern verschieden', '10 · 9 · 8 · 7', '5040'],
          ['verschieden, Reihenfolge egal', '5040 : 24', '210'],
        ],
      ),
      text('Die letzte Zeile ist der Binomialkoeffizient. Vier Ziffern lassen sich auf $4! = 24$ Arten anordnen, und alle zählen jetzt als eine:'),
      mathe('binom{10}{4} = frac{10!}{4! · 6!} = 210'),
      text('Die Regel „keine Ziffer doppelt“ klingt sicherer, halbiert aber fast die Zahl der Möglichkeiten.'),
      text('Und Bitfolgen mit zehn Stellen und genau drei Einsen? Man wählt drei von zehn Plätzen:'),
      mathe('binom{10}{3} = 120'),
    ],
  },
  mehr: [
    {
      titel: 'Höchstens, mindestens, genau',
      bloecke: [
        text('„Höchstens“ heißt: alle Fälle einzeln zählen und addieren. Bitfolgen mit einer Länge von **höchstens** 4, aber mindestens 1:'),
        mathe('2^1 + 2^2 + 2^3 + 2^4 = 30'),
        text('Der kürzeste Fall wird dabei gern vergessen. „Mindestens eins“ zählt man oft leichter über das Gegenteil: alle minus keins. Bitfolgen der Länge 8 mit mindestens einer Eins:'),
        mathe('2^8 - 1 = 255'),
      ],
    },
    {
      titel: 'Lohnt sich ein Los?',
      bloecke: [
        text('Von 100 Losen gewinnt eins 50 Euro und zehn gewinnen je 5 Euro. Ein Los kostet 2 Euro. Der Erwartungswert des Gewinns ist:'),
        mathe('E = 0,01 · 50 + 0,1 · 5 = 1'),
        text('Im Durchschnitt bekommt man 1 Euro für 2 Euro Einsatz. Auf lange Sicht verliert man also.'),
      ],
    },
  ],
  fehler: [
    'Bei „höchstens k Zeichen“ nur die Länge $k$ zählen oder die Länge 1 vergessen.',
    '$m^k$ und $k^m$ verwechseln. Kontrolle: Zwei Münzwürfe haben $2^2 = 4$ Ergebnisse, drei haben $2^3 = 8$ und nicht $3^2 = 9$.',
    'Zwei verschiedene Regeln malnehmen, obwohl man sie addieren müsste. Malnehmen bei „und danach“, addieren bei „oder“.',
    'Gleichverteilung annehmen, ohne dass sie irgendwo steht.',
  ],
  fragen: [
    {
      frage: 'Wie viele Kennzeichen aus zwei Buchstaben und danach drei Ziffern gibt es?',
      antwort: '$26^2 · 10^3 = 676000$.',
    },
    {
      frage: 'Aus 12 Leuten wird ein Zweierteam gebildet. Wie viele Teams sind möglich?',
      antwort: '$binom{12}{2} = 66$. Die Reihenfolge ist egal, Anna mit Ben ist dasselbe Team wie Ben mit Anna.',
    },
    {
      frage: 'Ein Bauteil hat mit 90 % keinen Fehler, mit 8 % einen und mit 2 % drei Fehler. Wie viele sind im Durchschnitt zu erwarten?',
      antwort: '$0,9 · 0 + 0,08 · 1 + 0,02 · 3 = 0,14$ Fehler je Bauteil.',
    },
  ],
};

export default thema;
