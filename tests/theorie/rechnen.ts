import { formelLesen } from '../../src/theorie/formel';
import type { Knoten } from '../../src/theorie/formel';

/** Ganze Zahlen rechnen exakt, alles andere als Kommazahl. */
type Wert = bigint | number;

/** Kommt eine Variable vor, gibt es keinen Zahlenwert. */
class Unbekannt extends Error {}

const kopf = (k: Knoten | undefined) => (k && 'text' in k ? k.text : '');
const zahl = (w: Wert) => Number(w);
const ganz = (a: Wert, b: Wert): [bigint, bigint] | null => (typeof a === 'bigint' && typeof b === 'bigint' ? [a, b] : null);

function minus(a: Wert, b: Wert): Wert {
  const g = ganz(a, b);
  return g ? g[0] - g[1] : zahl(a) - zahl(b);
}
function mal(a: Wert, b: Wert): Wert {
  const g = ganz(a, b);
  return g ? g[0] * g[1] : zahl(a) * zahl(b);
}
function plus(a: Wert, b: Wert): Wert {
  const g = ganz(a, b);
  return g ? g[0] + g[1] : zahl(a) + zahl(b);
}
function durch(a: Wert, b: Wert): Wert {
  const g = ganz(a, b);
  return g && g[1] !== 0n && g[0] % g[1] === 0n ? g[0] / g[1] : zahl(a) / zahl(b);
}
function rest(a: Wert, m: Wert): bigint {
  const g = ganz(a, m);
  if (!g) throw new Error('mod nur mit ganzen Zahlen');
  return ((g[0] % g[1]) + g[1]) % g[1];
}
function hoch(a: Wert, b: Wert): Wert {
  const g = ganz(a, b);
  return g && g[1] >= 0n ? g[0] ** g[1] : zahl(a) ** zahl(b);
}
function entwederOder(a: Wert, b: Wert): bigint {
  const g = ganz(a, b);
  if (!g) throw new Error('⊕ nur mit ganzen Zahlen');
  return g[0] ^ g[1];
}
function und(a: Wert, b: Wert): bigint {
  const g = ganz(a, b);
  if (!g) throw new Error('⊙ nur mit ganzen Zahlen');
  return g[0] & g[1];
}
function euklid(a: Wert, b: Wert): bigint {
  return b === 0n ? BigInt(a) : euklid(b, rest(a, b));
}
function fakultaet(n: Wert): bigint {
  let f = 1n;
  for (let i = 2n; i <= BigInt(n); i++) f *= i;
  return f;
}

/** Rechnet eine Folge von Knoten aus. mod bindet am schwächsten, dann + und −, dann · und /. */
function rechne(teile: Knoten[]): Wert {
  for (const stufe of [['mod'], ['+', '−', '⊕'], ['·', '/', '⊙']]) {
    for (let i = teile.length - 1; i > 0; i--) {
      const z = kopf(teile[i]);
      if (!stufe.includes(z)) continue;
      const [a, b] = [rechne(teile.slice(0, i)), rechne(teile.slice(i + 1))];
      return { mod: rest, '+': plus, '−': minus, '⊕': entwederOder, '·': mal, '⊙': und, '/': durch }[z]!(a, b);
    }
  }
  if (kopf(teile[0]) === '−') return minus(0n, rechne(teile.slice(1)));
  if (teile.length > 1 && kopf(teile.at(-1)) === '!') return fakultaet(rechne(teile.slice(0, -1)));
  if (teile.length === 2 && teile[0].art === 'index' && kopf(teile[0].basis) === 'log' && teile[0].unten) {
    return Math.log(zahl(wert(teile[1]))) / Math.log(zahl(wert(teile[0].unten)));
  }
  if (teile.length === 2 && kopf(teile[0]) === 'ln') return Math.log(zahl(wert(teile[1])));
  if (teile.length === 2 && kopf(teile[0]) === 'exp') return Math.exp(zahl(wert(teile[1])));
  if (teile.length === 2 && kopf(teile[0]) === 'ggT' && teile[1].art === 'klammer') {
    const i = teile[1].teile.findIndex((t) => kopf(t) === ',');
    return euklid(rechne(teile[1].teile.slice(0, i)), rechne(teile[1].teile.slice(i + 1)));
  }
  if (teile.length !== 1) throw new Unbekannt();
  return wert(teile[0]);
}

function wert(k: Knoten): Wert {
  switch (k.art) {
    case 'zahl':
      return k.text.includes(',') ? Number(k.text.replace(',', '.')) : BigInt(k.text);
    case 'zeile':
      return rechne(k.teile);
    case 'klammer': {
      const w = rechne(k.teile);
      if (k.auf === '⌊') return BigInt(Math.floor(zahl(w)));
      if (k.auf === '⌈') return BigInt(Math.ceil(zahl(w)));
      return w;
    }
    case 'bruch':
      return durch(wert(k.oben), wert(k.unten));
    case 'binom': {
      const [n, i] = [wert(k.oben), wert(k.unten)];
      return fakultaet(n) / (fakultaet(i) * fakultaet(minus(n, i)));
    }
    case 'wurzel':
      return Math.sqrt(zahl(wert(k.inhalt)));
    case 'index':
      // 1011_2 ist binär, "4B"_16 hexadezimal.
      if (k.unten && !k.oben) {
        const [ziffern, basis] = [kopf(k.basis), kopf(k.unten)];
        if (basis === '2' && /^[01]+$/.test(ziffern)) return BigInt(`0b${ziffern}`);
        if (basis === '8' && /^[0-7]+$/.test(ziffern)) return BigInt(`0o${ziffern}`);
        if (basis === '16' && /^[0-9A-F]+$/.test(ziffern)) return BigInt(`0x${ziffern}`);
      }
      if (k.unten || !k.oben) throw new Unbekannt();
      return hoch(wert(k.basis), wert(k.oben));
    default:
      throw new Unbekannt();
  }
}

function versuche(teile: Knoten[]): Wert | null {
  try {
    return rechne(teile);
  } catch (e) {
    if (e instanceof Unbekannt) return null;
    throw e;
  }
}

/** Eine einzelne gerundete Zahl darf um eine halbe letzte Stelle abweichen, Ausdrücke um 5 %. */
function ungefaehr(a: Wert, b: Wert, teile: Knoten[]): boolean {
  const abstand = Math.abs(zahl(a) - zahl(b));
  if (teile.length === 1 && teile[0].art === 'zahl') {
    return abstand <= 0.501 * 10 ** -(teile[0].text.split(',')[1]?.length ?? 0);
  }
  return abstand <= 0.05 * Math.abs(zahl(b));
}

export interface Pruefung {
  /** So viele Gleichheiten zwischen Zahlen wurden nachgerechnet. */
  geprueft: number;
  falsch: string[];
}

/**
 * Rechnet eine Kette wie `(22 + 5) mod 26 = 27 mod 26 = 1` nach. Teile mit
 * Variablen bleiben außen vor, der Rest muss untereinander übereinstimmen.
 */
export function nachrechnen(formel: string): Pruefung {
  const teile = (formelLesen(formel) as { teile: Knoten[] }).teile;
  const glieder: { zeichen: string; teile: Knoten[] }[] = [{ zeichen: '', teile: [] }];
  for (const t of teile) {
    if (t.art === 'op' && '=≈≡'.includes(t.text)) glieder.push({ zeichen: t.text, teile: [] });
    else glieder.at(-1)!.teile.push(t);
  }
  const ergebnis: Pruefung = { geprueft: 0, falsch: [] };

  // Bei a ≡ b mod n gilt das mod n für beide Seiten.
  if (glieder.some((g) => g.zeichen === '≡')) {
    const letzte = glieder.at(-1)!.teile;
    const i = letzte.findIndex((t) => kopf(t) === 'mod');
    if (i < 0) return ergebnis;
    const modul = letzte.slice(i);
    glieder.at(-1)!.teile = letzte.slice(0, i);
    for (const g of glieder) g.teile = [{ art: 'klammer', auf: '(', zu: ')', teile: g.teile }, ...modul];
  }

  let vorher: Wert | null = null;
  for (const g of glieder) {
    const w = versuche(g.teile);
    if (w === null) continue;
    if (vorher !== null) {
      ergebnis.geprueft++;
      const gleich = g.zeichen === '≈' ? ungefaehr(vorher, w, g.teile) : Math.abs(zahl(vorher) - zahl(w)) <= 1e-9 * Math.abs(zahl(w));
      if (!gleich) ergebnis.falsch.push(`${formel}: ${vorher} ${g.zeichen} ${w}`);
    }
    vorher = w;
  }
  return ergebnis;
}
