import { liste, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      'RSA war das erste bekannte Verfahren mit öffentlichem Schlüssel und wird bis heute benutzt. Die Idee: Zwei große Primzahlen malzunehmen ist leicht, sie aus dem Ergebnis wiederzufinden ist extrem schwer.',
    ),
    text(
      'Das ist wie ein gedrucktes Telefonbuch: Zu einem Namen die Nummer zu finden geht schnell. Zu einer Nummer den Namen zu finden heißt, alles durchzulesen. Wer die beiden Primzahlen kennt, besitzt sozusagen das zweite, nach Nummern sortierte Buch.',
    ),
  ],
  begriffe: [
    { wort: 'Modul', englisch: 'modulus', text: 'Das Produkt $n = p · q$. Es ist öffentlich, seine Faktoren sind geheim.' },
    { wort: 'Öffentlicher Exponent', text: '$e$, meistens $65537 = 2^16 + 1$. Zusammen mit $n$ bildet er den öffentlichen Schlüssel.' },
    { wort: 'Privater Exponent', text: '$d$, das Inverse von $e$ modulo $φ(n)$.' },
    { wort: 'Eulersche Phi-Funktion', text: '$φ(n)$ zählt, wie viele Zahlen von 1 bis $n$ zu $n$ teilerfremd sind.' },
    { wort: 'Falltürfunktion', englisch: 'trapdoor function', text: 'In eine Richtung leicht, zurück nur mit einem Geheimnis.' },
  ],
  formeln: [
    {
      name: 'Schlüssel erzeugen',
      formel: ['n = p · q', 'φ(n) = (p - 1) · (q - 1)', 'e · d ≡ 1 mod φ(n)'],
      zeichen: [
        ['p', 'erste Primzahl, geheim'],
        ['q', 'zweite Primzahl, geheim'],
        ['n', 'Modul, öffentlich'],
        ['φ', 'Eulersche Phi-Funktion, ihr Wert ist geheim'],
        ['e', 'öffentlicher Exponent'],
        ['d', 'privater Exponent, geheim'],
      ],
      gilt: '$p$ und $q$ sind verschieden, und $e$ ist teilerfremd zu $φ(n)$. Sonst gibt es kein $d$.',
    },
    {
      name: 'Verschlüsseln und Entschlüsseln',
      formel: ['c = m^e mod n', 'm = c^d mod n'],
      zeichen: [
        ['m', 'Nachricht als Zahl'],
        ['c', 'Geheimtext als Zahl'],
        ['e', 'öffentlicher Exponent'],
        ['d', 'privater Exponent'],
        ['n', 'Modul'],
      ],
      gilt: '$m$ ist kleiner als $n$. In echten Programmen ist $m$ nie der nackte Text, sondern vorher zufällig aufgefüllt (OAEP).',
    },
    {
      name: 'Warum das aufgeht',
      formel: ['m^{φ(n)} ≡ 1 mod n', 'm^{e · d} = m^{1 + r · φ(n)} ≡ m mod n'],
      zeichen: [
        ['m', 'Nachricht'],
        ['n', 'Modul'],
        ['φ', 'Eulersche Phi-Funktion'],
        ['e', 'öffentlicher Exponent'],
        ['d', 'privater Exponent'],
        ['r', 'eine ganze Zahl. $e · d$ ist ja um genau 1 größer als ein Vielfaches von $φ(n)$.'],
      ],
      gilt: 'Die erste Zeile ist der Satz von Euler, er gilt für $m$ teilerfremd zu $n$. Das Ergebnis der zweiten stimmt für jedes $m$ kleiner als $n$.',
    },
  ],
  beispiel: {
    titel: 'RSA mit winzigen Zahlen',
    bloecke: [
      text('Gewählt sind $p = 11$ und $q = 17$:'),
      mathe('n = 11 · 17 = 187'),
      mathe('φ(n) = 10 · 16 = 160'),
      text('Als öffentlicher Exponent passt $e = 7$, denn $ggT(7, 160) = 1$. Der erweiterte Euklid liefert das Inverse:'),
      mathe('160 = 22 · 7 + 6'),
      mathe('1 = 7 - 6 = 23 · 7 - 160'),
      mathe('7 · 23 ≡ 1 mod 160'),
      text('Also ist $d = 23$. Die Nachricht ist 42:'),
      mathe('c = 42^7 mod 187 = 15'),
      mathe('m = 15^23 mod 187 = 42'),
    ],
  },
  mehr: [
    {
      titel: 'Wer kennt was?',
      bloecke: [
        tabelle(
          ['', 'öffentlich', 'geheim'],
          [
            ['Schlüssel', 'n und e', 'd'],
            ['Nach dem Erzeugen löschen oder schützen', '', 'p, q und φ(n)'],
          ],
        ),
        text('Aus jedem einzelnen der geheimen Werte lässt sich mit $n$ und $e$ alles andere berechnen. Es genügt also, dass einer davon bekannt wird.'),
      ],
    },
    {
      titel: 'Was genau ist hier schwer?',
      bloecke: [
        liste(
          'Wer $n$ zerlegen kann, berechnet $φ(n)$ und $d$. Dann ist RSA gebrochen.',
          'Umgekehrt gelesen: Ist RSA sicher, muss Faktorisieren schwer sein.',
          'Die eigentliche **RSA-Annahme** ist stärker: Niemand findet zu $n$, $e$ und $c$ die passende Nachricht $m$. Ob man das schafft, ohne $n$ zu zerlegen, ist nicht bekannt.',
        ),
        text('Bewiesen ist keine dieser Annahmen. Ein großer Quantencomputer würde sie alle umwerfen.'),
      ],
    },
    {
      titel: 'Lehrbuch-RSA ist nicht sicher',
      bloecke: [
        text('Die Formeln oben heißen „Lehrbuch-RSA“. So darf man es nicht benutzen:'),
        liste(
          'Gleiche Nachricht, gleicher Geheimtext. Kommen nur „Ja“ und „Nein“ infrage, verschlüsselt man beide selbst und vergleicht.',
          'Aus zwei Geheimtexten kann man den Geheimtext des Produkts berechnen, denn $m_1^e · m_2^e = (m_1 · m_2)^e$.',
          'Abhilfe schafft Padding mit Zufall. Beim Verschlüsseln heißt es OAEP, beim Signieren PSS.',
        ),
      ],
    },
  ],
  fehler: [
    '$d$ ist das Inverse modulo $φ(n)$, nicht modulo $n$. Das ist der häufigste Rechenfehler.',
    '$φ(n)$ ist $(p - 1) · (q - 1)$ und nicht $n - 1$. Letzteres gilt nur, wenn $n$ selbst prim ist.',
    'Bei $p = q$ stimmt die Formel für $φ(n)$ nicht. Außerdem wäre $n$ dann eine Quadratzahl und sofort zerlegt.',
    'RSA verschlüsselt nur kurze Daten. Für längere nimmt man es, um einen AES-Schlüssel zu übertragen.',
  ],
  fragen: [
    {
      frage: 'Zu $p = 5$ und $q = 13$: Kann man $e = 3$ nehmen?',
      antwort: 'Nein. $φ(n) = 4 · 12 = 48$, und $ggT(3, 48) = 3$. Es gibt also kein passendes $d$. Möglich wäre zum Beispiel $e = 5$.',
    },
    {
      frage: 'Berechne $d$ zu $e = 5$ und $φ(n) = 48$.',
      antwort: '$d = 29$, denn $5 · 29 = 145 = 3 · 48 + 1$, also $5 · 29 ≡ 1 mod 48$.',
    },
    {
      frage: 'Warum ist $e = 65537$ so beliebt?',
      antwort: 'Die Zahl ist prim und hat binär nur zwei Einsen. Schnelles Potenzieren braucht dadurch nur 16 Quadrierungen und eine weitere Multiplikation.',
    },
  ],
};

export default thema;
