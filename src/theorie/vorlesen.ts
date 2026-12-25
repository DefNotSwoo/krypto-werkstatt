import type { Knoten } from './formel';

/** Zeichen, die ein Vorleseprogramm sonst überspringt oder englisch nennt. */
const ZEICHEN: Record<string, string> = {
  '+': 'plus', '−': 'minus', '·': 'mal', '/': 'durch', '*': 'Stern', '!': 'Fakultät', '%': 'Prozent',
  '=': 'gleich', '≠': 'ungleich', '≈': 'ungefähr', '≡': 'kongruent zu',
  '<': 'kleiner als', '>': 'größer als', '≤': 'höchstens', '≥': 'mindestens',
  '⊕': 'xor', '⊙': 'und', '∧': 'und', '∨': 'oder', '¬': 'nicht', '→': 'daraus folgt', '↔': 'genau dann, wenn',
  '□': 'immer', '♢': 'irgendwann', '⊨': 'erfüllt', '|': 'unter der Bedingung', '‖': 'verkettet mit',
  '∈': 'aus', '⊆': 'Teilmenge von', '⋆': 'Stern', '∑': 'Summe', '∏': 'Produkt',
  π: 'Pi', φ: 'Phi', λ: 'Lambda', ω: 'Omega', α: 'Alpha', β: 'Beta', ε: 'Epsilon', Δ: 'Delta',
  ℤ: 'Z', '𝔽': 'F', ℓ: 'l', U: 'bis',
  mod: 'modulo', log: 'Logarithmus', ln: 'natürlicher Logarithmus',
};
const KLAMMERN: Record<string, [string, string]> = {
  '(': ['Klammer auf', 'Klammer zu'],
  '[': ['eckige Klammer auf', 'eckige Klammer zu'],
  '⌊': ['abgerundet', 'Ende abgerundet'],
  '⌈': ['aufgerundet', 'Ende aufgerundet'],
};

const wort = (text: string) => ZEICHEN[text] ?? (/^\p{Lu}$/u.test(text) ? `groß ${text}` : text);
const alle = (teile: Knoten[]) => teile.map(formelVorlesen).join(' ');

/** Ein einzelnes Zeichen, auch mit Vorzeichen. Dann ist ohne „Ende“ klar, wie weit es reicht. */
const kurz = (k: Knoten) =>
  'text' in k || (k.art === 'zeile' && k.teile.length === 2 && 'text' in k.teile[1] && k.teile[0].art === 'op' && k.teile[0].text === '−');

const mitEnde = (anfang: string, k: Knoten) =>
  `${anfang} ${formelVorlesen(k)}${kurz(k) ? '' : ` Ende ${anfang.split(' ')[0]}`}`;

/**
 * Sagt eine Formel als deutschen Satz, zum Beispiel „x hoch 2“. Ohne ihn hört man
 * je nach Programm nur die Zeichen der Reihe nach, aus x² wird dann „x 2“.
 */
export function formelVorlesen(k: Knoten): string {
  switch (k.art) {
    case 'zeile':
      return alle(k.teile);
    case 'klammer': {
      const [auf, zu] = KLAMMERN[k.auf];
      return [auf, alle(k.teile), zu].filter(Boolean).join(' ');
    }
    case 'bruch':
      return kurz(k.oben) && kurz(k.unten)
        ? `${formelVorlesen(k.oben)} durch ${formelVorlesen(k.unten)}`
        : `Bruch ${formelVorlesen(k.oben)} durch ${formelVorlesen(k.unten)} Ende Bruch`;
    case 'binom':
      return `${formelVorlesen(k.oben)} über ${formelVorlesen(k.unten)}`;
    case 'wurzel':
      return mitEnde('Wurzel aus', k.inhalt);
    case 'index': {
      const { basis, unten, oben } = k;
      if (basis.art === 'op' && (basis.text === '∑' || basis.text === '∏')) {
        const grenzen = oben ? ` für ${unten ? formelVorlesen(unten) : ''} bis ${formelVorlesen(oben)}` : unten ? ` über ${formelVorlesen(unten)}` : '';
        return `${wort(basis.text)}${grenzen} von`;
      }
      const tief = unten && mitEnde(basis.art === 'wort' && basis.text === 'log' ? 'zur Basis' : 'Index', unten);
      return [formelVorlesen(basis), tief, oben && mitEnde('hoch', oben)].filter(Boolean).join(' ');
    }
    default:
      return k.art === 'text' ? k.text : wort(k.text);
  }
}
