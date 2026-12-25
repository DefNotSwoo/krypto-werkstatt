import { klappe, liste, mathe, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'RSA ist reine Mathematik ohne Zufall. Genau das ist gefährlich, wenn man Nachrichten unverändert hineinsteckt: Zusammenhänge zwischen Zahlen bleiben Zusammenhänge zwischen Geheimtexten.',
    ),
    text(
      'Padding zerstört sie, indem es jede Nachricht mit frischem Zufall mischt. Das ist wie ein Umschlag mit Füllmaterial: Von außen lässt sich nicht einmal erkennen, ob zweimal derselbe Brief verschickt wurde.',
    ),
  ],
  begriffe: [
    { wort: 'Lehrbuch-RSA', englisch: 'textbook RSA', text: 'Die nackten Formeln ohne Padding.' },
    { wort: 'OAEP', englisch: 'optimal asymmetric encryption padding', text: 'Übliches Padding zum Verschlüsseln. Es mischt Zufall ein und erkennt beschädigte Nachrichten.' },
    { wort: 'Chinesischer Restsatz', englisch: 'Chinese remainder theorem', text: 'Kennt man die Reste einer Zahl zu mehreren teilerfremden Moduln, kennt man die Zahl selbst, solange sie kleiner als deren Produkt ist.' },
  ],
  formeln: [
    {
      name: 'Chinesischer Restsatz für zwei Moduln',
      formel: ['x ≡ a mod p', 'x ≡ b mod q', 'x = (a · q · u + b · p · v) mod (p · q)'],
      zeichen: [
        ['x', 'die gesuchte Zahl von 0 bis $p · q - 1$'],
        ['a', 'Rest beim Teilen durch p'],
        ['b', 'Rest beim Teilen durch q'],
        ['p', 'erster Modul'],
        ['q', 'zweiter Modul'],
        ['u', 'Inverses von q modulo p'],
        ['v', 'Inverses von p modulo q'],
      ],
      gilt: '$p$ und $q$ sind teilerfremd. Mit mehr als zwei Moduln wiederholt man das Verfahren.',
    },
    {
      name: 'Wann RSA überhaupt einen Rest bildet',
      formel: 'm^e ≥ n',
      zeichen: [
        ['m', 'Nachricht als Zahl'],
        ['e', 'öffentlicher Exponent'],
        ['n', 'Modul'],
      ],
      gilt: 'Ist $m^e$ kleiner als $n$, tut das „mod n“ gar nichts. Gutes Padding macht $m$ immer fast so groß wie $n$.',
    },
  ],
  beispiel: {
    titel: 'Zwei Reste, eine Zahl',
    bloecke: [
      text('Gesucht ist eine Zahl unter 77 mit Rest 4 beim Teilen durch 7 und Rest 6 beim Teilen durch 11. Zuerst die Inversen:'),
      mathe('11 · 2 ≡ 1 mod 7'),
      mathe('7 · 8 ≡ 1 mod 11'),
      text('Also ist $u = 2$ und $v = 8$. Einsetzen:'),
      mathe('x = (4 · 11 · 2 + 6 · 7 · 8) mod 77 = 424 mod 77 = 39'),
      text('Die Probe stimmt: $39 mod 7 = 4$ und $39 mod 11 = 6$.'),
      text('RSA-Programme nutzen das auch im Guten: Sie rechnen modulo $p$ und modulo $q$ getrennt und setzen am Ende zusammen. Das ist ungefähr viermal so schnell.'),
    ],
  },
  mehr: [
    {
      titel: 'Was ohne Padding passieren kann',
      bloecke: [
        klappe('Verrät einen Angriff: kleiner Exponent', [
          text('Mit $e = 3$ und kurzer Nachricht bleibt $m^3$ kleiner als $n$. Dann ist der Geheimtext einfach eine Kubikzahl, und die Wurzel zieht jeder Rechner:'),
          mathe('12^3 mod 3149 = 1728 = 12^3'),
          text('Ist $m^3$ nur etwas größer als $n$, probiert man $c + n$, $c + 2 · n$ und so weiter, bis eine Kubikzahl kommt.'),
          text('Geht dieselbe Nachricht mit $e = 3$ an drei Personen, liefert der Chinesische Restsatz aus drei Resten die ganze Zahl $m^3$.'),
        ]),
        klappe('Verrät einen Angriff: zwei Schlüssel mit demselben Modul', [
          text('Wird $m$ mit $e_1$ und mit $e_2$ für dasselbe $n$ verschlüsselt, sucht man mit dem erweiterten Euklid passende Zahlen:'),
          mathe('s · e_1 + t · e_2 = 1'),
          text('Dann heben sich die Exponenten auf:'),
          mathe('c_1^s · c_2^t ≡ m^{s · e_1 + t · e_2} ≡ m mod n'),
          text('Für einen negativen Exponenten nimmt man das Inverse des Geheimtexts. Und noch schlimmer: Wer selbst ein Paar aus $e$ und $d$ zu diesem $n$ besitzt, kann $n$ sogar zerlegen.'),
        ]),
      ],
    },
    {
      titel: 'So macht man es richtig',
      bloecke: [
        liste(
          'Zum Verschlüsseln RSA mit OAEP, zum Signieren RSA mit PSS, jeweils aus einer geprüften Bibliothek.',
          'Jede Person und jedes Gerät bekommt ein eigenes $n$.',
          'Oft ist es einfacher, statt RSA einen Schlüsselaustausch auf elliptischen Kurven zu nehmen.',
        ),
      ],
    },
  ],
  fehler: [
    'Ein kleiner Exponent ist mit gutem Padding nicht automatisch unsicher. Gefährlich ist die Kombination aus klein und ohne Padding.',
    'Padding bei RSA dient der Sicherheit, Padding bei CBC nur dem Auffüllen. Gleiches Wort, andere Aufgabe.',
    'Der Chinesische Restsatz braucht teilerfremde Moduln. Mit 6 und 9 funktioniert die Formel nicht.',
    'In Java ist `Cipher.getInstance("RSA")` keine vollständige Angabe. Das Padding ausdrücklich dazuschreiben.',
  ],
  fragen: [
    {
      frage: 'Welche Zahl unter 15 hat Rest 2 beim Teilen durch 3 und Rest 3 beim Teilen durch 5?',
      antwort: '8, denn $8 mod 3 = 2$ und $8 mod 5 = 3$.',
    },
    {
      frage: 'Ein Kurs stimmt per Lehrbuch-RSA mit „Ja“ oder „Nein“ ab. Wie liest jemand mit, ohne den privaten Schlüssel zu haben?',
      antwort: 'Der öffentliche Schlüssel ist bekannt. Man verschlüsselt „Ja“ und „Nein“ selbst und vergleicht mit den abgegebenen Stimmen. OAEP verhindert das, weil jeder Geheimtext anders aussieht.',
    },
    {
      frage: 'Warum darf eine Firma nicht allen Angestellten dasselbe $n$ mit verschiedenen $e$ und $d$ geben?',
      antwort: 'Jedes Paar verrät genug über $φ(n)$, um die Schlüssel aller anderen zu berechnen. Die Angestellten wären voreinander nicht geschützt.',
    },
  ],
};

export default thema;
