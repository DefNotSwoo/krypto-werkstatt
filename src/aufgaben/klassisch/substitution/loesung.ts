import { alsNummern, substitutionKnacken, trigrammWert } from '../../../crypto/ngramme';
import { ALPHABET, schluesselalphabet, substitutionEntschluesseln } from '../../../crypto/substitution';
import { Zufall } from '../../../zufall/zufall';
import type { Loesung } from '../../typen';
import { istWortpaar, WOERTER } from '../wortliste';

const SATZ = 'DASCODEWORTLAUTET';

const bewerte = (geheim: string, schluessel: string) =>
  trigrammWert(alsNummern(substitutionEntschluesseln(geheim, schluessel)));

/** Muster der Wiederholungen: "OTTO" und "ANNA" ergeben beide "0,1,1,0". */
const muster = (t: string) => [...t].map((z) => t.indexOf(z)).join();

/** "leicht": Das Regal entstand aus einem Wort, also ein Wörterbuch durchprobieren. */
function ausSchluesselwort(geheim: string): string {
  const [bester] = WOERTER.map(schluesselalphabet)
    .map((schluessel) => ({ schluessel, wert: bewerte(geheim, schluessel) }))
    .sort((a, b) => b.wert - a.wert);
  return substitutionEntschluesseln(geheim, bester.schluessel).match(/KW\{\w+\}/)?.[0] ?? 'nicht gefunden';
}

const tausche = (schluessel: string, a: string, b: string) =>
  schluessel.replace(/./g, (z) => (z === a ? b : z === b ? a : z));

/**
 * Die Statistik verwechselt gern seltene Buchstaben wie B, F und P. Deshalb
 * werden bis zu zwei Tausche geprüft. Gültig ist, was am Ende zwei echte Wörter
 * ergibt, und davon gewinnt der Schlüssel mit dem deutschesten Gesamttext.
 */
function codewortKorrigieren(geheim: string, codewort: string, schluessel: string, frei: string[]): string | null {
  const paare = frei.flatMap((a, i) => frei.slice(i + 1).map((b) => [a, b] as const));
  const einmal = [schluessel, ...paare.map(([a, b]) => tausche(schluessel, a, b))];
  const lesen = (s: string) => substitutionEntschluesseln(codewort, s);
  let treffer = einmal.filter((s) => istWortpaar(lesen(s)));
  if (treffer.length === 0) {
    treffer = einmal.flatMap((s) => paare.map(([a, b]) => tausche(s, a, b))).filter((s) => istWortpaar(lesen(s)));
  }
  const [bester] = treffer.map((s) => ({ s, wert: bewerte(geheim, s) })).sort((a, b) => b.wert - a.wert);
  return bester ? lesen(bester.s) : null;
}

const loesung: Loesung = (material) => {
  const geheim = material['geheimtext.txt'];
  if (geheim.includes('{')) return ausSchluesselwort(geheim);

  // Der angekündigte Schlusssatz verrät seine elf Buchstaben über das Muster.
  const t = geheim.replace(/\s/g, '');
  let stelle = t.length - SATZ.length;
  while (stelle > 0 && muster(t.slice(stelle, stelle + SATZ.length)) !== muster(SATZ)) stelle--;
  const bekannt = Object.fromEntries([...SATZ].map((klar, i) => [t[stelle + i], klar]));
  const frei = [...ALPHABET].filter((z) => !(z in bekannt));

  const zufall = new Zufall('angriff');
  for (let versuch = 0; versuch < 10; versuch++) {
    const schluessel = substitutionKnacken(geheim, zufall, { bekannt });
    const codewort = codewortKorrigieren(geheim, t.slice(stelle + SATZ.length), schluessel, frei);
    if (codewort) return `KW{${codewort}}`;
  }
  return 'nicht gefunden';
};

export default loesung;
