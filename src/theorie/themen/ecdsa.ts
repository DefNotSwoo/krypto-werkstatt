import { klappe, liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'ECDSA ist eine digitale Unterschrift auf elliptischen Kurven. Webseiten weisen damit ihre Echtheit nach, und in Bitcoin gibt sie Geld frei. Verschlüsselt wird dabei nichts.',
    ),
    text(
      'Das Verfahren ist gut, aber empfindlich. Zu jeder Unterschrift gehört eine frische Zufallszahl $k$. Ist sie bekannt, vorhersagbar oder doppelt benutzt, ist der private Schlüssel weg.',
    ),
  ],
  begriffe: [
    { wort: 'Signaturschlüssel', englisch: 'signing key', text: '$sk$, eine geheime Zahl.' },
    { wort: 'Prüfschlüssel', englisch: 'verification key', text: '$vk = [sk] ⋆ G$, ein öffentlicher Punkt.' },
    { wort: 'Unfälschbar', englisch: 'unforgeable', text: 'Ohne $sk$ kann niemand zu einer neuen Nachricht eine gültige Signatur erzeugen.' },
    { wort: 'Ordnung q', text: 'Anzahl der Punkte, die $G$ erzeugt. Sie ist eine Primzahl. Mit den **Zahlen** im Verfahren rechnet man modulo $q$, mit den **Koordinaten** modulo $p$.' },
  ],
  formeln: [
    {
      name: 'Signieren',
      formel: ['h = H(m)', '(x, y) = [k] ⋆ G', 'r = x mod q', 's = (k^{-1} · (h + r · sk)) mod q'],
      zeichen: [
        ['m', 'Nachricht'],
        ['H', 'Hashfunktion, das Ergebnis wird auf die Länge von q gekürzt'],
        ['h', 'Hashwert als Zahl'],
        ['k', 'frische geheime Zufallszahl von 1 bis $q - 1$'],
        ['G', 'Basispunkt'],
        ['x', 'erste Koordinate des Punkts'],
        ['y', 'zweite Koordinate, wird nicht gebraucht'],
        ['q', 'Ordnung von G'],
        ['s', 'zweiter Teil der Signatur'],
        ['sk', 'Signaturschlüssel, eine geheime Zahl'],
        ['r', 'erster Teil der Signatur'],
      ],
      gilt: 'Die Signatur ist das Paar $(r, s)$. Ist einer der beiden 0, fängt man mit neuem $k$ an.',
    },
    {
      name: 'Prüfen',
      formel: ['u = (h · s^{-1}) mod q', 'v = (r · s^{-1}) mod q', '(x, y) = ([u] ⋆ G) ⋆ ([v] ⋆ vk)', 'x mod q = r'],
      zeichen: [
        ['h', 'Hashwert der empfangenen Nachricht'],
        ['r', 'erster Teil der Signatur'],
        ['s', 'zweiter Teil der Signatur'],
        ['u', 'Vielfaches für den Basispunkt'],
        ['v', 'Vielfaches für den Prüfschlüssel'],
        ['q', 'Ordnung von G'],
        ['G', 'Basispunkt'],
        ['vk', 'Prüfschlüssel, ein Punkt'],
        ['x', 'erste Koordinate des Ergebnisses'],
        ['y', 'zweite Koordinate, wird nicht gebraucht'],
      ],
      gilt: 'Nur wenn die letzte Zeile stimmt, ist die Signatur gültig.',
    },
    {
      name: 'Warum das aufgeht',
      formel: ['u + v · sk ≡ (h + r · sk) · s^{-1} mod q', '(h + r · sk) · s^{-1} ≡ k mod q'],
      zeichen: [
        ['u', 'Vielfaches für G'],
        ['v', 'Vielfaches für den Prüfschlüssel'],
        ['s', 'zweiter Teil der Signatur'],
        ['sk', 'Signaturschlüssel'],
        ['h', 'Hashwert'],
        ['r', 'erster Teil der Signatur'],
        ['k', 'die Zufallszahl vom Signieren'],
        ['q', 'Ordnung von G'],
      ],
      gilt: 'Beim Prüfen entsteht also wieder $[k] ⋆ G$, ohne dass jemand $k$ erfährt.',
    },
  ],
  beispiel: {
    titel: 'Eine Unterschrift mit winzigen Zahlen',
    bloecke: [
      text('Wir nehmen die Kurve aus dem vorigen Thema mit $G = (2, 9)$ und $q = 7$. Der Signaturschlüssel ist 3, der Prüfschlüssel also $[3] ⋆ G = (3, 14)$.'),
      text('Die Nachricht hat den Hashwert $h = 5$, gewürfelt wird $k = 2$. Aus der Tabelle dort: $[2] ⋆ G = (4, 8)$.'),
      mathe('r = 4 mod 7 = 4'),
      text('Das Inverse von 2 modulo 7 ist 4, denn $2 · 4 ≡ 1 mod 7$:'),
      mathe('s = (4 · (5 + 4 · 3)) mod 7 = 68 mod 7 = 5'),
      text('Die Signatur ist $(4, 5)$. Zum Prüfen braucht man das Inverse von 5, das ist 3:'),
      mathe('u = (5 · 3) mod 7 = 1'),
      mathe('v = (4 · 3) mod 7 = 5'),
      text('Weil $vk = [3] ⋆ G$ ist, entspricht $[1] ⋆ G$ plus $[5] ⋆ vk$ dem Vielfachen $1 + 5 · 3 = 16$, und $16 mod 7 = 2$. Wieder $(4, 8)$, die erste Koordinate ist 4, die Signatur stimmt.'),
    ],
  },
  mehr: [
    {
      titel: 'Die Zufallszahl muss drei Dinge sein',
      bloecke: [
        tabelle(
          ['Bedingung', 'Was sonst passiert'],
          [
            ['geheim', 'Aus einer einzigen Signatur und k folgt der Signaturschlüssel.'],
            ['einmalig', 'Zwei Signaturen mit demselben k genügen.'],
            ['gleichverteilt', 'Schon wenige vorhersagbare Bits reichen, wenn man genug Signaturen sammelt.'],
          ],
        ),
        klappe('Verrät einen Angriff: vom k zum Schlüssel', [
          text('Ist $k$ bekannt, stellt man die Formel für $s$ einfach um:'),
          mathe('sk = ((s · k - h) · r^{-1}) mod q'),
          text('Wurde $k$ zweimal benutzt, erkennt man das sofort: Beide Signaturen haben dasselbe $r$. Dann fällt der Schlüssel beim Abziehen weg:'),
          mathe('k = ((h_1 - h_2) · (s_1 - s_2)^{-1}) mod q'),
          text('Im Beispiel gibt es mit demselben $k$ zum Hashwert 1 die Signatur $(4, 3)$. Also:'),
          mathe('((5 - 1) · 4) mod 7 = 2'),
          text('Die zweite 4 ist das Inverse von $5 - 3 = 2$. Damit ist $k = 2$, und der Schlüssel folgt, weil 2 das Inverse von $r = 4$ ist:'),
          mathe('((5 · 2 - 5) · 2) mod 7 = 3'),
        ]),
        text('Das ist mehrfach wirklich passiert. 2010 wurde bekannt, dass Sony auf der PlayStation 3 immer dasselbe $k$ benutzte. 2013 verloren Nutzer Bitcoin, weil der Zufallsgenerator von Android zu schwach war.'),
      ],
    },
    {
      titel: 'Wo ECDSA steckt',
      bloecke: [
        liste(
          '**Webseiten (TLS):** Der Server unterschreibt den Schlüsselaustausch.',
          '**SSH:** Server und Nutzer weisen sich aus.',
          '**Bitcoin:** Ein Konto ist im Kern ein Schlüsselpaar. Eine Überweisung ist eine unterschriebene Nachricht in einem öffentlichen Verzeichnis. Neue Blöcke entstehen, indem jemand durch Probieren einen Hashwert mit bestimmter Form findet.',
        ),
      ],
    },
  ],
  fehler: [
    'Modulo $p$ und modulo $q$ verwechseln. Koordinaten rechnet man modulo $p$, alles bei $r$ und $s$ modulo $q$.',
    'Unterschrieben wird der Hashwert, nicht die Nachricht. Eine schwache Hashfunktion macht auch die Signatur schwach.',
    'Beim Prüfen nicht kontrollieren, ob $r$ und $s$ zwischen 1 und $q - 1$ liegen. Mit 0 ließ sich 2022 eine Java-Version austricksen.',
    '$k$ aus der Uhrzeit oder einem Zähler ableiten. Beides ist vorhersagbar.',
  ],
  fragen: [
    {
      frage: 'Alice unterschreibt dieselbe Nachricht zweimal mit frischem $k$. Sind die Signaturen gleich?',
      antwort: 'Fast sicher nicht, denn $r$ und $s$ hängen von $k$ ab. Gültig sind trotzdem beide.',
    },
    {
      frage: 'Wer kann eine ECDSA-Signatur prüfen, und was braucht man dafür?',
      antwort: 'Jeder. Nötig sind Nachricht, Signatur, der öffentliche Prüfschlüssel und die festgelegte Kurve.',
    },
    {
      frage: 'Woran erkennt man in einer Liste öffentlicher Signaturen, dass jemand sein $k$ wiederholt hat?',
      antwort: 'Zwei Signaturen desselben Schlüssels haben denselben Wert $r$.',
    },
  ],
};

export default thema;
