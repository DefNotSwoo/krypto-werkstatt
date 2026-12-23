import { buchstabenZaehlen, DEUTSCH_PROZENT } from '../../../crypto/statistik';
import { ALPHABET, schluesselalphabet, substitutionVerschluesseln } from '../../../crypto/substitution';
import { alsFunkspruch, codewortZu, neueFlag, nurBuchstaben, ohneUmlaute, saetze, werkstattwort } from '../../../zufall/texte';
import type { Zufall } from '../../../zufall/zufall';
import { formel, js, liste, tabelle, text } from '../../typen';
import type { Aufgabe, Stufe } from '../../typen';

interface Werte {
  stufe: Stufe;
  /** Geheimbuchstaben zu A bis Z. */
  schluessel: string;
  /** Nur "leicht": das Wort, aus dem das Schlüsselalphabet entsteht. */
  wort: string;
  klar: string;
  geheim: string;
  flag: string;
}

function erzeuge(zufall: Zufall, stufe: Stufe): Werte {
  if (stufe === 'leicht') {
    // Das Wort muss am Alphabetanfang wirklich etwas verändern.
    const wort = werkstattwort(zufall, 5, 8);
    const schluessel = schluesselalphabet(wort);
    const flag = neueFlag(zufall);
    const klar = ohneUmlaute(`${saetze(zufall, 4)} Die Flag lautet ${flag}. ${saetze(zufall, 3)}`);
    return { stufe, schluessel, wort, klar, geheim: substitutionVerschluesseln(klar, schluessel), flag };
  }

  const schluessel = zufall.mische([...ALPHABET]).join('');
  const satz = ohneUmlaute(saetze(zufall, stufe === 'mittel' ? 9 : 14)).toUpperCase().replace(/[^A-Z ]/g, '');
  const codewort = codewortZu(zufall, satz, 3);
  const ganz = `${satz} DAS CODEWORT LAUTET ${codewort}`;
  const klar = stufe === 'mittel' ? ganz : alsFunkspruch(nurBuchstaben(ganz));
  return { stufe, schluessel, wort: '', klar, geheim: substitutionVerschluesseln(klar, schluessel), flag: `KW{${codewort}}` };
}

const geheimZu = (w: Werte, klar: string) => substitutionVerschluesseln(klar, w.schluessel);

/** Die häufigsten Geheimbuchstaben, daneben der Rang im Deutschen und die Wahrheit. */
function haeufigkeiten(w: Werte): string[][] {
  const anzahl = buchstabenZaehlen(w.geheim);
  const summe = anzahl.reduce((a, b) => a + b, 0);
  const nachRang = (werte: number[]) => werte.map((n, i) => ({ n, i })).sort((a, b) => b.n - a.n);
  const deutsch = nachRang(DEUTSCH_PROZENT);
  const prozent = (x: number) => `${x.toFixed(1).replace('.', ',')} %`;
  return nachRang(anzahl).slice(0, 8).map(({ n, i }, rang) => [
    ALPHABET[i],
    prozent((100 * n) / summe),
    `${ALPHABET[deutsch[rang].i]} (${prozent(deutsch[rang].n)})`,
    ALPHABET[w.schluessel.indexOf(ALPHABET[i])],
  ]);
}

const code = (w: Werte) => `
// material['geheimtext.txt'] ist der Inhalt der Datei.
const klar    = '${ALPHABET}';
const geheim  = '${w.schluessel}'; // das gefundene Schlüsselalphabet

const text = material['geheimtext.txt'].replace(/[A-Za-z]/g, (z) => {
  const neu = klar[geheim.indexOf(z.toUpperCase())];
  return z <= 'Z' ? neu : neu.toLowerCase();
});
${
  w.stufe === 'leicht'
    ? 'return text.match(/KW\\{\\w+\\}/)[0];'
    : "return 'KW{' + text.replace(/\\s/g, '').split('CODEWORTLAUTET')[1] + '}';"
}
`;

const aufgabe: Aufgabe<Werte> = {
  id: 'substitution',
  version: 1,
  titel: 'Das vertauschte Setzregal',
  kurz: 'Substitution: Jeder Buchstabe hat einen festen Stellvertreter.',
  kategorie: 'klassisch',
  reihenfolge: 2,
  vorwissen: ['Caesar', 'Häufigkeit von Buchstaben'],
  punkte: { leicht: 80, mittel: 140, schwer: 200 },
  symbol: 'M6 12H31V5L44 16L31 27V20H6zM42 28H17V21L4 32L17 43V36H42z',

  erzeuge,
  flag: (w) => w.flag,

  geschichte: (w) => [
    text('In der alten Druckerei stehen die Bleibuchstaben in den falschen Fächern. Wer ein Fach öffnet, bekommt immer denselben falschen Buchstaben. Mit diesem Regal wurde eine Nachricht gesetzt.'),
    ...(w.stufe === 'leicht'
      ? [text('Der Setzer erinnert sich: „Ich habe zuerst die Buchstaben eines Werkzeugs eingeräumt, jeden nur einmal. Danach kam der Rest des Alphabets der Reihe nach.“')]
      : []),
  ],

  ziel: (w) => [
    text(
      w.stufe === 'leicht'
        ? 'Rekonstruiere das Regal und entschlüssle die Nachricht. Die Flag steht darin schon im Format `KW{...}`. Ziffern und Satzzeichen sind unverändert.'
        : 'Rekonstruiere das Regal und entschlüssle die Nachricht. Sie endet mit `DAS CODEWORT LAUTET …`. Die Flag lautet `KW{CODEWORT}`, in Großbuchstaben und ohne Leerzeichen.',
    ),
  ],

  material: (w) => [
    {
      datei: 'geheimtext.txt',
      beschreibung:
        w.stufe === 'leicht'
          ? 'Die gesetzte Nachricht'
          : w.stufe === 'mittel'
            ? 'Die gesetzte Nachricht mit Wortgrenzen, ohne Satzzeichen'
            : 'Die gesetzte Nachricht in Fünfergruppen, ohne Wortgrenzen',
      inhalt: w.geheim,
    },
  ],

  hinweise: (w) => {
    const e = geheimZu(w, 'E');
    return [
      [text('Es gibt 26! mögliche Regale, etwa 4 · 10^26. Durchprobieren scheidet aus. Aber ein Buchstabe wird immer durch denselben ersetzt. Welche Eigenschaft des Textes bleibt dadurch erhalten?')],
      w.stufe === 'leicht'
        ? [text('Zähle die Buchstaben: `E` ist im Deutschen am häufigsten, danach kommen `N`, `I`, `S`, `R`. Suche kurze Wörter wie `DER`, `DIE`, `DAS`. Und du kennst schon ein Stück Klartext: `KW{`.')]
        : [text('Zähle zuerst einzelne Buchstaben, dann Paare. `ER`, `EN`, `CH` und `DE` sind im Deutschen besonders häufig. Außerdem kennst du den Anfang des letzten Satzes: `DASCODEWORTLAUTET`. Suche am Ende eine Stelle, an der sich die Buchstaben genauso wiederholen.')],
      w.stufe === 'leicht'
        ? [text(`Vor der geschweiften Klammer steht \`${geheimZu(w, 'KW')}\`, das ist \`KW\`. Außerdem steht \`${e}\` für \`E\`. Setze beides ein und suche nach dreibuchstabigen Wörtern mit \`${e}\` am Ende oder in der Mitte.`)]
        : [text(`\`${e}\` steht für \`E\`. Der bekannte Satz \`DASCODEWORTLAUTET\` sieht verschlüsselt so aus: \`${geheimZu(w, 'DASCODEWORTLAUTET')}\`. Das liefert dir elf Buchstaben auf einmal.`)],
      [
        ...(w.stufe === 'leicht' ? [text(`Das Wort des Setzers ist **${w.wort}**.`)] : []),
        text('Das vollständige Regal, oben Klartext, unten Geheimtext:'),
        formel(`${ALPHABET}\n${w.schluessel}`),
        formel(w.klar),
        text('Dieser Code setzt den gefundenen Schlüssel ein:'),
        js(code(w)),
        text(`Die Flag ist \`${w.flag}\`.`),
      ],
    ];
  },

  erklaerung: (w) => ({
    schwachstelle: [
      text('Der Schlüsselraum ist riesig: 26! ist ungefähr 2^88. Trotzdem ist das Verfahren unbrauchbar. Jeder Buchstabe hat genau einen Stellvertreter, also bleiben alle Muster der Sprache sichtbar: Häufigkeiten, Doppelbuchstaben und typische Paare.'),
      ...(w.stufe === 'leicht'
        ? [text(`Hier kommt dazu, dass das Regal aus dem Wort **${w.wort}** entstand. Solche Schlüssel kann man sich merken, aber auch leicht erraten.`)]
        : []),
    ],
    mathematik: [
      text('Der Schlüssel ist eine Permutation π des Alphabets, also eine umkehrbare Zuordnung:'),
      formel(`c = π(p)        p = π⁻¹(c)\n\np  ${ALPHABET}\nc  ${w.schluessel}`),
      text(`Für die Häufigkeit gilt deshalb: Das \`E\` kommt im Klartext genauso oft vor wie \`${geheimZu(w, 'E')}\` im Geheimtext. Nur der Name ändert sich, nicht die Anzahl.`),
    ],
    angriff: [
      text('**Zählen:** Links die häufigsten Geheimbuchstaben, daneben, was an dieser Stelle im Deutschen üblich wäre. Die letzte Spalte zeigt die Wahrheit. Einfaches Zuordnen nach Rang trifft also nur teilweise.'),
      tabelle(['Geheim', 'Anteil', 'Üblich an dieser Stelle', 'Wirklich'], haeufigkeiten(w)),
      text(
        w.stufe === 'leicht'
          ? `**Bekannter Klartext:** \`${geheimZu(w, 'KW')}{\` muss \`KW{\` sein. Mit \`${geheimZu(w, 'E')}\` = \`E\` werden kurze Wörter lesbar: \`${geheimZu(w, 'der')}\` ist \`der\`, \`${geheimZu(w, 'die')}\` ist \`die\`.`
          : `**Bekannter Klartext:** \`DASCODEWORTLAUTET\` wird zu \`${geheimZu(w, 'DASCODEWORTLAUTET')}\`. Das Muster der Wiederholungen ist gleich, deshalb findet man die Stelle ohne Schlüssel.`,
      ),
      ...(w.stufe === 'leicht'
        ? [
            text(`**Wörterbuch:** Das Regal beginnt mit den Buchstaben eines Wortes. Ein Programm baut aus jedem Wort einer Liste das passende Regal und nimmt das, mit dem der Text am deutschesten klingt. Bei **${w.wort}** passt alles. Statt 26! Regalen sind nur so viele Versuche nötig, wie die Liste Wörter hat.`),
          ]
        : []),
      text('**Bergsteigen:** Dieser Weg braucht weder Wörterbuch noch bekannten Klartext. Ein Programm beginnt mit der Zuordnung nach Häufigkeit und tauscht immer zwei Buchstaben. Klingt der Text danach deutscher, bleibt der Tausch. Ob er deutsch klingt, misst es an Dreiergruppen wie `SCH`, `DER` oder `UND`. Seltene Buchstaben wie `B` und `F` verwechselt es manchmal. Dann hilft ein Blick auf die Wörter.'),
      text(`Ergebnis: \`${w.flag}\``),
    ],
    absicherung: [
      liste(
        'Ein großer Schlüsselraum ist nötig, aber nicht ausreichend. Der Geheimtext muss wie Zufall aussehen.',
        'Moderne Blockchiffren ersetzen ganze Blöcke von 128 Bit statt einzelner Buchstaben. Dieselbe Schwäche kehrt aber zurück, wenn man sie im ECB-Modus benutzt: Gleiche Blöcke ergeben gleichen Geheimtext.',
        'In der Praxis nimmst du AES-GCM oder ChaCha20-Poly1305 mit einem neuen Einmalwert (Nonce) für jede Nachricht.',
      ),
    ],
  }),
};

export default aufgabe;
