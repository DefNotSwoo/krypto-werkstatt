import { liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      '„Sicher“ bedeutet nichts, solange nicht dabeisteht, gegen wen. Ein Fahrradschloss hält eine Gelegenheit auf, aber keine Werkstatt mit Trennschleifer. In der Kryptografie beschreibt man deshalb genau, was die Gegenseite weiß und kann.',
    ),
    text(
      'Eine Annahme ist dabei immer gleich: Die Gegenseite kennt das Verfahren. Geheim ist nur der Schlüssel.',
    ),
  ],
  begriffe: [
    { wort: 'Passiver Angreifer', englisch: 'eavesdropper', text: 'Hört nur zu. Er wird oft Eve genannt.' },
    {
      wort: 'Aktiver Angreifer',
      englisch: 'man in the middle',
      text: 'Kann Nachrichten auch ändern, löschen, wiederholen oder erfinden. Er wird oft Mallory genannt.',
    },
    {
      wort: 'Prinzip von Kerckhoffs',
      text: 'Ein Verfahren muss auch dann sicher sein, wenn alles außer dem Schlüssel bekannt ist.',
    },
    {
      wort: 'Sicherheit durch Verschleiern',
      englisch: 'security by obscurity',
      text: 'Der Versuch, sich auf ein geheimes Verfahren zu verlassen. Fliegt es auf, muss man alles austauschen statt nur den Schlüssel.',
    },
    { wort: 'Vollständige Suche', englisch: 'brute force', text: 'Alle Schlüssel der Reihe nach probieren.' },
  ],
  formeln: [
    {
      name: 'Dauer der vollständigen Suche',
      formel: ['T_{max} = frac{2^n}{v}', 'T_{mittel} ≈ frac{2^n}{2 · v}'],
      zeichen: [
        ['T', 'Zeit in Sekunden'],
        ['max', 'schlechtester Fall: Der richtige Schlüssel kommt als letzter dran.'],
        ['mittel', 'Durchschnitt: Nach etwa der Hälfte ist Schluss.'],
        ['n', 'Länge des Schlüssels in Bit'],
        ['v', 'geprüfte Schlüssel pro Sekunde'],
      ],
      gilt: 'Alle Schlüssel sind gleich wahrscheinlich, und es gibt keinen besseren Angriff als Probieren.',
    },
  ],
  beispiel: {
    titel: 'Was ein paar Bit mehr ausmachen',
    bloecke: [
      text('Ein Rechner prüft eine Milliarde Schlüssel pro Sekunde, also $v = 10^9$. Ein Schlüssel hat 40 Bit:'),
      mathe('T_{max} = frac{2^40}{10^9} ≈ 1100'),
      text('Das sind gut 18 Minuten. Mit 128 Bit sieht es anders aus:'),
      mathe('T_{max} = frac{2^128}{10^9} ≈ 3,4 · 10^29'),
      text(
        'In Jahren sind das ungefähr $10^22$. Das Weltall ist etwa $1,4 · 10^10$ Jahre alt. Jedes weitere Bit verdoppelt die Zeit, denn $2^{n+1} = 2 · 2^n$.',
      ),
    ],
  },
  mehr: [
    {
      titel: 'Was der Angreifer in der Hand hat',
      bloecke: [
        tabelle(
          ['Angriff', 'Der Angreifer bekommt', 'Alltagsbeispiel'],
          [
            ['nur Geheimtext', 'abgefangene Geheimtexte', 'mitgeschnittener Funk'],
            ['bekannter Klartext', 'einige Paare aus Klartext und Geheimtext', 'jeder Brief beginnt mit derselben Anrede'],
            ['gewählter Klartext', 'Geheimtexte zu selbst ausgesuchten Klartexten', 'ein Server verschlüsselt, was man ihm schickt'],
            ['gewählter Geheimtext', 'Antworten auf selbst gebaute Geheimtexte', 'ein Server verrät, ob das Entschlüsseln geklappt hat'],
          ],
        ),
        text('Von oben nach unten wird der Angreifer stärker. Moderne Verfahren müssen auch den stärksten aushalten.'),
        text('In den Aufgaben dieser Seite übernehmen die **Orakel** die Rolle solcher Server.'),
      ],
    },
    {
      titel: 'Wann ist ein Verfahren gebrochen?',
      bloecke: [
        liste(
          'Sicher nicht erst, wenn der Schlüssel gefunden ist.',
          'Auch nicht erst, wenn jemand den ganzen Klartext liest.',
          'Schon dann, wenn der Geheimtext **irgendetwas** über den Inhalt verrät. Nur die Länge nimmt man meist in Kauf.',
        ),
      ],
    },
  ],
  fehler: [
    'Kerckhoffs sagt nicht, dass man jedes Verfahren veröffentlichen muss. Es darf nur nicht unsicher werden, falls es bekannt wird.',
    'Ein langer Schlüssel hilft nur gegen das Probieren. Hat das Verfahren eine Schwäche, ist die Länge egal.',
    'Schlechtester Fall und Durchschnitt unterscheiden sich um den Faktor 2. In einer Rechnung dazuschreiben, welcher gemeint ist.',
  ],
  fragen: [
    {
      frage: 'Eine Firma wirbt mit einem „streng geheimen Verschlüsselungsverfahren“. Warum ist das kein gutes Zeichen?',
      antwort:
        'Niemand Unabhängiges konnte es prüfen. Verlässt es sich auf die Geheimhaltung, ist es nach einem Leck für alle Kunden gleichzeitig wertlos. Ein geprüftes, öffentliches Verfahren mit geheimem Schlüssel ist besser.',
    },
    {
      frage: 'Wie stark verlängert sich die vollständige Suche, wenn ein Schlüssel 10 Bit länger wird?',
      antwort: 'Um den Faktor $2^10 = 1024$, also ungefähr um das Tausendfache.',
    },
    {
      frage: 'Eve kann nur mithören. Kann sie einen Replay-Angriff machen, also eine alte Nachricht noch einmal schicken?',
      antwort: 'Nein. Dafür müsste sie selbst senden, und dann wäre sie eine aktive Angreiferin.',
    },
  ],
};

export default thema;
