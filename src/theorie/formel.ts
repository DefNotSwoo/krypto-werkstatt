/**
 * Kleine Schreibweise für Formeln, zum Beispiel
 *
 *   c_i = (m_i + k_{i mod n}) mod 26
 *   H(p) = sum_{i=1}^{n} p_i · log_2 frac{1}{p_i}
 *
 * Einzelne Buchstaben sind Variablen, längere Wörter stehen aufrecht (mod, log,
 * Enc). `frac{a}{b}`, `binom{n}{k}`, `sqrt{a}`, `sum` und `prod` haben eine feste
 * Bedeutung, Text in "Anführungszeichen" bleibt Text. Das Ergebnis ist ein Baum: Die
 * Oberfläche macht daraus MathML, die Tests rechnen damit nach.
 */
export type Knoten =
  | { art: 'zeile'; teile: Knoten[] }
  | { art: 'klammer'; auf: string; zu: string; teile: Knoten[] }
  | { art: 'zahl' | 'name' | 'wort' | 'text' | 'op'; text: string }
  | { art: 'bruch' | 'binom'; oben: Knoten; unten: Knoten }
  | { art: 'wurzel'; inhalt: Knoten }
  | { art: 'index'; basis: Knoten; unten?: Knoten; oben?: Knoten };

const ZEICHEN = /\s*("[^"]*"|\d+(?:,\d+)?|\p{L}+|\S)/uy;
const KLAMMERN: Record<string, string> = { '(': ')', '[': ']', '⌊': '⌋', '⌈': '⌉' };
const GROSS: Record<string, string> = { sum: '∑', prod: '∏' };

function zerlegen(formel: string): string[] {
  const teile: string[] = [];
  const regel = new RegExp(ZEICHEN);
  const text = formel.trimEnd();
  while (regel.lastIndex < text.length) teile.push(regel.exec(text)![1]);
  return teile;
}

/** Wirft einen Fehler, wenn die Formel nicht aufgeht. Die Tests lesen jede einmal. */
export function formelLesen(formel: string): Knoten {
  const teile = zerlegen(formel);
  let i = 0;
  const fehler = (was: string) => new Error(`Formel „${formel}“: ${was}`);

  function zeileBis(ende: string | undefined): Knoten[] {
    const zeile: Knoten[] = [];
    while (teile[i] !== ende) {
      if (teile[i] === undefined) throw fehler(`„${ende}“ fehlt`);
      zeile.push(mitIndex());
    }
    i++;
    return zeile;
  }

  function gruppe(): Knoten {
    if (teile[i++] !== '{') throw fehler('„{“ erwartet');
    const inhalt = zeileBis('}');
    if (inhalt.length === 0) throw fehler('leere Gruppe');
    return inhalt.length === 1 ? inhalt[0] : { art: 'zeile', teile: inhalt };
  }

  function einzeln(): Knoten {
    const t = teile[i];
    if (t === undefined || /^[{}^_)\]⌋⌉]$/.test(t)) throw fehler(`„${t ?? 'Ende'}“ an falscher Stelle`);
    i++;
    if (t === 'frac' || t === 'binom') return { art: t === 'frac' ? 'bruch' : 'binom', oben: gruppe(), unten: gruppe() };
    if (t === 'sqrt') return { art: 'wurzel', inhalt: gruppe() };
    if (t in GROSS) return { art: 'op', text: GROSS[t] };
    if (t in KLAMMERN) return { art: 'klammer', auf: t, zu: KLAMMERN[t], teile: zeileBis(KLAMMERN[t]) };
    if (t.startsWith('"')) return { art: 'text', text: t.slice(1, -1) };
    if (/^\d/.test(t)) return { art: 'zahl', text: t };
    if (/^\p{L}/u.test(t)) return { art: t.length === 1 ? 'name' : 'wort', text: t };
    return { art: 'op', text: t === '-' ? '−' : t };
  }

  function mitIndex(): Knoten {
    const basis = einzeln();
    const index: { unten?: Knoten; oben?: Knoten } = {};
    while (teile[i] === '_' || teile[i] === '^') {
      const wo = teile[i++] === '_' ? 'unten' : 'oben';
      if (index[wo]) throw fehler('doppelter Index');
      index[wo] = teile[i] === '{' ? gruppe() : einzeln();
    }
    return index.unten || index.oben ? { art: 'index', basis, ...index } : basis;
  }

  return { art: 'zeile', teile: zeileBis(undefined) };
}

/** Alle Variablen und Wörter einer Formel, für die Prüfung, ob sie erklärt sind. */
export function namenIn(k: Knoten): string[] {
  switch (k.art) {
    case 'zeile':
    case 'klammer':
      return k.teile.flatMap(namenIn);
    case 'name':
    case 'wort':
      return [k.text];
    case 'bruch':
    case 'binom':
      return [k.oben, k.unten].flatMap(namenIn);
    case 'wurzel':
      return namenIn(k.inhalt);
    case 'index':
      return [k.basis, k.unten, k.oben].flatMap((t) => (t ? namenIn(t) : []));
    default:
      return [];
  }
}

/** Teilt eine Rechenkette vor jedem Gleichheitszeichen. Eine einfache Gleichung bleibt ganz. */
export function ketteTeilen(k: Knoten): Knoten[] {
  if (k.art !== 'zeile') return [k];
  const gleich = k.teile.flatMap((t, i) => (i > 0 && t.art === 'op' && '=≡≈'.includes(t.text) ? [i] : []));
  if (gleich.length < 2) return [k];
  return [0, ...gleich].map((von, i) => ({ art: 'zeile', teile: k.teile.slice(von, gleich[i]) }));
}
