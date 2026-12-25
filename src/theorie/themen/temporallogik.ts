import { bild, liste, tabelle, text } from '../../aufgaben/typen';
import type { Block } from '../../aufgaben/typen';
import type { Thema } from '../typen';

/** Fünf Zustände nebeneinander, darin steht, was gilt. Punkte heißen: egal. */
function zeitstrahl(beschreibung: string, zustaende: string[]): Block {
  return bild({
    beschreibung,
    breite: 360,
    hoehe: 34,
    kaesten: zustaende.map((z, i) => ({ ort: [27 + 66 * i, 17], breite: 46, text: z, betont: z !== '·' })),
    texte: [{ ort: [346, 17], text: '…' }],
    pfeile: zustaende.map((_, i) => [
      [50 + 66 * i, 17],
      [i === 4 ? 334 : 70 + 66 * i, 17],
    ]),
  });
}

const thema: Thema = {
  worum: [
    text(
      'Manche Forderungen betreffen nicht einen Moment, sondern einen Ablauf: „Die Tür ist nie offen, während der Aufzug fährt“ oder „Auf jede Anfrage folgt irgendwann eine Antwort“. Gewöhnliche Logik kennt kein „nie“ und kein „irgendwann“.',
    ),
    text(
      'Lineare Temporallogik, kurz LTL, ergänzt genau diese Wörter. Man liest eine Formel wie eine Aussage über einen Film: Jedes Bild ist ein Zustand, und der Film endet nie.',
    ),
  ],
  begriffe: [
    { wort: 'Atomare Proposition', englisch: 'atomic proposition', text: 'Einfache Aussage, die in einem Zustand wahr oder falsch ist, etwa $a$ für „Tür offen“.' },
    { wort: 'Zustand', englisch: 'state', text: 'Menge der Propositionen, die gerade gelten. `{a, b}` heißt: a und b gelten, alles andere nicht. `{}` heißt: nichts gilt.' },
    { wort: 'Lauf', englisch: 'run', text: 'Unendliche Folge von Zuständen.' },
    { wort: 'Schreibweise mit ω', text: '`{a}({b}{c})ω` heißt: einmal `{a}`, danach für immer abwechselnd `{b}` und `{c}`.' },
  ],
  formeln: [
    {
      name: 'Aussagenlogik in einem Zustand',
      formel: ['¬a', 'a ∧ b', 'a ∨ b', 'a → b', 'a ↔ b'],
      zeichen: [
        ['a', 'erste Aussage'],
        ['b', 'zweite Aussage'],
      ],
      gilt: 'Der Reihe nach: nicht, und, oder (auch beides), wenn-dann, genau dann wenn. $a → b$ ist nur falsch, wenn $a$ gilt und $b$ nicht.',
    },
    {
      name: 'Die vier Zeitwörter',
      formel: ['X a', '□ a', '♢ a', 'a U b'],
      zeichen: [
        ['X', 'next: im **nächsten** Zustand'],
        ['a', 'Aussage oder Teilformel'],
        ['U', 'until: a gilt durchgehend, **bis** b gilt'],
        ['b', 'Aussage oder Teilformel'],
      ],
      gilt: '□ (globally, auch G geschrieben) heißt: ab jetzt immer. ♢ (finally, auch F) heißt: jetzt oder irgendwann später. Beim until muss b wirklich eintreten.',
    },
    {
      name: 'Umrechnen',
      formel: ['♢ a ≡ "true" U a', '□ a ≡ ¬ ♢ ¬ a'],
      zeichen: [
        ['a', 'Aussage oder Teilformel'],
        ['U', 'until'],
      ],
      gilt: 'Die zweite Zeile in Worten: „immer a“ ist dasselbe wie „es kommt nie vor, dass a nicht gilt“.',
    },
  ],
  beispiel: {
    titel: 'Jeder Operator als Zeitstrahl',
    bloecke: [
      text('Ein Punkt bedeutet: Was dort gilt, ist egal. **Next**, $X a$:'),
      zeitstrahl('Im zweiten Zustand gilt a, alle anderen sind egal.', ['·', 'a', '·', '·', '·']),
      text('**Globally**, $□ a$:'),
      zeitstrahl('In allen gezeigten Zuständen gilt a, und das geht ohne Ende so weiter.', ['a', 'a', 'a', 'a', 'a']),
      text('**Finally**, $♢ a$:'),
      zeitstrahl('Irgendwann, hier im vierten Zustand, gilt a. Die anderen sind egal.', ['·', '·', '·', 'a', '·']),
      text('**Until**, $a U b$:'),
      zeitstrahl('In den ersten drei Zuständen gilt a, im vierten gilt b. Danach ist alles egal.', ['a', 'a', 'a', 'b', '·']),
      text('Und jetzt mit konkreten Läufen. Das sind auch die Formeln, die man am häufigsten braucht:'),
      tabelle(
        ['Formel', 'in Worten', 'erfüllt', 'nicht erfüllt'],
        [
          ['X b', 'gleich danach b', '{a}{b}({})ω', '{b}({a})ω'],
          ['□ (a ∨ b)', 'es gilt immer a oder b', '{a}({b}{a, b})ω', '{a}{b}({a}{})ω'],
          ['□ (a → ♢ b)', 'auf jedes a folgt irgendwann b', '({a}{}{b})ω', '{a}{b}{a}({})ω'],
          ['□ ♢ a', 'a gilt immer wieder, unendlich oft', '({}{}{a})ω', '{a}{a}{a}({})ω'],
          ['♢ □ a', 'ab irgendwann gilt a für immer', '{}{b}({a})ω', '({a}{})ω'],
          ['(¬ b) U a', 'kein b, bevor a gilt, und a kommt', '{}{}{a}({b})ω', '{}{b}{a}({})ω'],
          ['a → X ¬ a', 'gilt a am Anfang, dann gleich danach nicht', '{a}{}({a})ω', '{a}{a}({})ω'],
        ],
      ),
      text('Vergleiche die Zeilen 4 und 5. $□ ♢ a$ erlaubt Lücken, solange $a$ immer wiederkommt. $♢ □ a$ erlaubt nach einer Weile keine einzige Lücke mehr.'),
    ],
  },
  mehr: [
    {
      titel: 'So prüfst du eine Formel',
      bloecke: [
        liste(
          'Von innen nach außen arbeiten: Unter jeden Zustand schreiben, ob die innerste Teilformel dort gilt.',
          'Damit die nächstgrößere Teilformel auswerten, wieder für jeden Zustand.',
          'Am Ende zählt nur der **erste** Zustand. Gilt die ganze Formel dort, erfüllt der Lauf sie.',
          'Bei der Schleife genügt ein Durchgang. Nach ihrem letzten Zustand geht es wieder bei ihrem ersten weiter.',
        ),
      ],
    },
    {
      titel: 'Endliche Wörter (Zusatz aus alten Klausuren)',
      bloecke: [
        text('Die aktuelle Vorlesung benutzt unendliche Läufe. In älteren Klausuren stehen endliche Wörter wie `{p}{p, q}{p}`, und die Zeichen heißen G und F.'),
        liste(
          'G p heißt dann: p gilt an jeder Stelle bis zum Ende des Wortes.',
          'F p heißt: p gilt an mindestens einer Stelle des Wortes.',
          'Bei unendlichen Läufen immer die Schleife angeben. `{a}{a}` allein ist dort kein vollständiger Lauf.',
        ),
      ],
    },
  ],
  fehler: [
    '$□ a$ und $♢ a$ meinen auch den jetzigen Zustand, nicht nur die Zukunft.',
    'Bei $a U b$ muss $b$ irgendwann eintreten. Gilt für immer nur $a$, ist die Formel **nicht** erfüllt.',
    'Gilt $b$ sofort, ist $a U b$ erfüllt, auch wenn $a$ nie gilt.',
    '$□ (a → ♢ b)$ verlangt nicht, dass $a$ überhaupt vorkommt. Ohne $a$ ist die Formel von selbst wahr.',
  ],
  fragen: [
    {
      frage: 'Erfüllt der Lauf `{a}{}({a, b})ω` die Formel $♢ (a ∧ b)$?',
      antwort: 'Ja. Ab dem dritten Zustand gelten a und b zusammen, einmal würde schon reichen.',
    },
    {
      frage: 'Schreibe als Formel: „Rot und Grün leuchten nie gleichzeitig.“',
      antwort: 'Mit $r$ für Rot und $g$ für Grün: $□ ¬ (r ∧ g)$.',
    },
    {
      frage: 'Was ist das Gegenteil von $□ a$, und was das von $♢ a$?',
      antwort: '$¬ □ a$ ist dasselbe wie $♢ ¬ a$: Irgendwann gilt a nicht. Und $¬ ♢ a$ ist $□ ¬ a$: Es gilt nie.',
    },
  ],
};

export default thema;
