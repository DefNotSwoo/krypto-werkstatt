import { klappe, mathe, tabelle, text } from '../../aufgaben/typen';
import type { Thema } from '../typen';

const thema: Thema = {
  worum: [
    text(
      '„Mindestens 8 Zeichen, ein Großbuchstabe, eine Ziffer, ein Sonderzeichen, alle 90 Tage neu.“ Solche Regeln kennt jeder, und sie haben Passwörter schlechter gemacht. Heraus kommt nämlich „Sommer2026!“ und danach „Herbst2026!“.',
    ),
    text(
      'Die heutigen Empfehlungen setzen auf Länge und auf eine Sperrliste bekannter Passwörter. Als Quelle dient hier die Richtlinie SP 800-63B-4 der US-Behörde NIST, Stand August 2025.',
    ),
  ],
  begriffe: [
    { wort: 'Online-Angriff', text: 'Raten über die normale Anmeldung. Der Server kann bremsen und sperren.' },
    { wort: 'Offline-Angriff', text: 'Raten mit einer gestohlenen Hash-Datei auf dem eigenen Rechner. Niemand bremst.' },
    { wort: 'Passphrase', text: 'Mehrere zufällige Wörter hintereinander. Lang und trotzdem merkbar.' },
    { wort: 'Zwei-Faktor-Anmeldung', englisch: '2FA, MFA', text: 'Zwei Nachweise verschiedener Art: etwas, das man weiß, besitzt oder ist.' },
  ],
  formeln: [
    {
      name: 'Dauer eines Offline-Angriffs',
      formel: 'T = frac{a^n · r}{v}',
      zeichen: [
        ['T', 'Zeit in Sekunden für alle Passwörter'],
        ['a', 'Anzahl der möglichen Zeichen oder Wörter'],
        ['n', 'Länge in Zeichen oder Wörtern'],
        ['r', 'Durchläufe der Hashfunktion je Versuch (Stretching)'],
        ['v', 'Hashes pro Sekunde'],
      ],
      gilt: 'Nur für **zufällig** erzeugte Passwörter. Ausgedachte fallen viel früher.',
    },
    {
      name: 'Nötige Länge',
      formel: 'n ≥ frac{log_2(T · v / r)}{log_2(a)}',
      zeichen: [
        ['n', 'Länge'],
        ['T', 'so lange soll es mindestens dauern, in Sekunden'],
        ['v', 'Hashes pro Sekunde'],
        ['r', 'Durchläufe je Versuch'],
        ['a', 'Anzahl der möglichen Zeichen'],
      ],
      gilt: 'Dieselbe Formel, nach $n$ umgestellt. Aufrunden nicht vergessen.',
    },
  ],
  beispiel: {
    titel: 'Wie lang muss es für 100 Jahre sein?',
    bloecke: [
      text('Der Angreifer schafft $10^10$ Hashes pro Sekunde. Das Passwort besteht aus zufälligen Kleinbuchstaben. Hundert Jahre sind rund $3,156 · 10^9$ Sekunden. Ohne Stretching sind das so viele Versuche:'),
      mathe('3,156 · 10^9 · 10^10 = 3,156 · 10^19'),
      mathe('frac{log_2(3,156 · 10^19)}{log_2(26)} ≈ 13,8'),
      text('Also 14 Buchstaben. Mit 100 000 Durchläufen je Versuch bleiben dem Angreifer viel weniger:'),
      mathe('frac{log_2(3,156 · 10^14)}{log_2(26)} ≈ 10,2'),
      text('Dann reichen 11. Oder vier zufällige Wörter aus einer Liste mit 7776, denn $4 · log_2(7776) ≈ 51,7$ ist mehr als die nötigen 48,2 Bit.'),
    ],
  },
  mehr: [
    {
      titel: 'Was die Richtlinie sagt',
      bloecke: [
        tabelle(
          ['Thema', 'Empfehlung'],
          [
            ['Mindestlänge', '15 Zeichen, wenn das Passwort allein schützt, sonst 8'],
            ['Höchstlänge', 'mindestens 64 Zeichen sollten möglich sein'],
            ['Zeichen', 'alle druckbaren, auch Leerzeichen und Umlaute'],
            ['Pflicht zu Ziffern und Sonderzeichen', 'nicht vorschreiben'],
            ['Regelmäßiges Ändern', 'nicht verlangen, außer bei Hinweisen auf ein Leck'],
            ['Sperrliste', 'Pflicht: häufige und bekannt gewordene Passwörter ablehnen'],
            ['Sicherheitsfragen', 'nicht benutzen'],
            ['Passwortmanager', 'müssen funktionieren, Einfügen sollte erlaubt sein'],
            ['Fehlversuche', 'höchstens 100 hintereinander je Konto'],
            ['Speichern', 'mit Salt (mindestens 32 Bit) und einem absichtlich teuren Verfahren'],
          ],
        ),
        text('Eine feste Zahl von Durchläufen nennt sie nicht. Der Aufwand soll so hoch sein, wie es praktisch geht, und mit der Zeit steigen. Beim Salt nimmt man in der Praxis meist 16 Bytes statt der geforderten 4.'),
      ],
    },
    {
      titel: 'Online ist etwas anderes als offline',
      bloecke: [
        text('Bei höchstens 100 Versuchen hilft dem Angreifer nur ein sehr beliebtes Passwort. Schon eine zufällige sechsstellige PIN trifft er kaum:'),
        mathe('frac{100}{10^6} = 0,0001'),
        text('Offline gibt es diese Grenze nicht. Dann zählen nur Entropie und langsames Hashen. Beide Fälle braucht man getrennt.'),
        klappe('Verrät einen Angriff: wie man die Sperre umgeht', [
          text('Statt viele Passwörter an einem Konto zu probieren, nimmt man **ein** beliebtes Passwort und probiert es an vielen Konten. Kein Konto erreicht dabei die Grenze. Dagegen helfen Sperrlisten und eine Überwachung über alle Konten hinweg.'),
        ]),
      ],
    },
    {
      titel: 'Vergleichen, ohne etwas zu verraten',
      bloecke: [
        text('Ein gewöhnlicher Vergleich hört beim ersten Unterschied auf. Wie lange er dauert, hängt dann vom Geheimnis ab. Für geheime Werte benutzt man deshalb Funktionen, die immer gleich lange brauchen, in Java `MessageDigest.isEqual`.'),
      ],
    },
  ],
  fehler: [
    'Aus der Formel auf ausgedachte Passwörter schließen. „Passwort123456“ hat 14 Zeichen und steht in jeder Liste.',
    'Regeln so streng machen, dass Menschen sie umgehen. Der Zettel am Monitor ist die Folge.',
    'Zwei Passwörter für zwei Faktoren halten. Beides ist Wissen, also nur **ein** Faktor.',
    'Dasselbe Passwort mehrfach benutzen. Dann genügt ein Leck bei der schwächsten Seite.',
  ],
  fragen: [
    {
      frage: 'Was ist besser: 8 zufällige Zeichen aus 94 möglichen oder 14 zufällige Kleinbuchstaben?',
      antwort: 'Die 14 Buchstaben: $14 · log_2(26) ≈ 65,8$ Bit gegen $8 · log_2(94) ≈ 52,4$ Bit.',
    },
    {
      frage: 'Warum ist erzwungenes Ändern alle 90 Tage keine gute Idee?',
      antwort: 'Menschen ändern dann nur eine Kleinigkeit, etwa eine Zahl am Ende. Wer das alte Passwort kennt, errät das neue schnell. Bei einem Verdacht muss man natürlich sofort wechseln.',
    },
    {
      frage: 'Ein Angreifer hat dein Passwort durch eine gefälschte Anmeldeseite bekommen. Hätte ein längeres geholfen?',
      antwort: 'Nein, du hast es ihm ja selbst eingegeben. Dagegen hilft ein zweiter Faktor, der an die echte Adresse gebunden ist, etwa ein Passkey.',
    },
  ],
};

export default thema;
