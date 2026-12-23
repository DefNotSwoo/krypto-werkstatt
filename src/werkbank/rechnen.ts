import { textZuBytes, bytesZuText, zahlZuBytes } from '../crypto/bytes';
import { bezout, ggT, inversesModulo, mod, potenzModulo, wurzel } from '../crypto/modular';
import { istPrim } from '../crypto/primzahlen';

/** Mehr Stellen würden den Browser spürbar aufhalten. */
const MAX_STELLEN = 2500;

/**
 * Liest eine ganze Zahl: dezimal, als 0x… in Hex oder als "Text" in
 * Anführungszeichen. Ein Name davor wie bei "n = 123" darf stehen bleiben.
 */
export function zahlLesen(eingabe: string, name: string): bigint {
  const sauber = eingabe.trim().replace(/^[A-Za-z]\w*\s*=\s*/, '');
  const text = sauber.match(/^"([^"]+)"$/)?.[1];
  if (text) return BigInt(`0x${Array.from(textZuBytes(text), (b) => b.toString(16).padStart(2, '0')).join('')}`);
  const ziffern = sauber.replace(/[\s_]+/g, '');
  if (ziffern === '') throw new Error(`${name} fehlt noch.`);
  if (ziffern.length > MAX_STELLEN) throw new Error(`${name} hat mehr als ${MAX_STELLEN} Stellen.`);
  if (!/^-?(\d+|0x[0-9a-f]+)$/i.test(ziffern)) throw new Error(`${name} ist keine ganze Zahl.`);
  return ziffern.startsWith('-') ? -BigInt(ziffern.slice(1)) : BigInt(ziffern);
}

interface Rechnung {
  titel: string;
  /** Beschriftung der benutzten Felder. */
  felder: Partial<Record<'a' | 'b' | 'm', string>>;
  rechne: (z: { a: bigint; b: bigint; m: bigint }) => { ergebnis: bigint | null; satz: string };
}

const teiler = (m: bigint) => {
  if (m < 1n) throw new Error('m muss mindestens 1 sein.');
  return m;
};
const nurZahl = (ergebnis: bigint) => ({ ergebnis, satz: '' });

export const RECHNUNGEN = {
  potenz: {
    titel: 'a^b mod m',
    felder: { a: 'Basis a', b: 'Exponent b', m: 'Modulus m' },
    rechne: ({ a, b, m }) => nurZahl(potenzModulo(a, b, teiler(m))),
  },
  inverses: {
    titel: 'Inverses von a mod m',
    felder: { a: 'Zahl a', m: 'Modulus m' },
    rechne: ({ a, m }) => {
      const g = ggT(a, teiler(m));
      return g === 1n ? nurZahl(inversesModulo(a, m)) : { ergebnis: null, satz: `Es gibt kein Inverses, denn der ggT von a und m ist ${g}.` };
    },
  },
  mal: {
    titel: 'a · b mod m',
    felder: { a: 'Zahl a', b: 'Zahl b', m: 'Modulus m' },
    rechne: ({ a, b, m }) => nurZahl(mod(a * b, teiler(m))),
  },
  plus: {
    titel: 'a + b mod m',
    felder: { a: 'Zahl a', b: 'Zahl b', m: 'Modulus m' },
    rechne: ({ a, b, m }) => nurZahl(mod(a + b, teiler(m))),
  },
  produkt: {
    titel: 'a · b (ohne Modulus)',
    felder: { a: 'Zahl a', b: 'Zahl b' },
    rechne: ({ a, b }) => nurZahl(a * b),
  },
  teilen: {
    titel: 'a geteilt durch b, mit Rest',
    felder: { a: 'Zahl a', b: 'Teiler b' },
    rechne: ({ a, b }) => {
      if (b < 1n) throw new Error('b muss mindestens 1 sein.');
      const rest = mod(a, b);
      return { ergebnis: (a - rest) / b, satz: rest === 0n ? 'Es bleibt kein Rest, b ist ein Teiler von a.' : `Rest: ${rest}` };
    },
  },
  ggt: {
    titel: 'ggT von a und b',
    felder: { a: 'Zahl a', b: 'Zahl b' },
    rechne: ({ a, b }) => {
      const { g, s, t } = bezout(a, b);
      const vorzeichen = g < 0n ? -1n : 1n;
      return { ergebnis: g * vorzeichen, satz: `a · (${s * vorzeichen}) + b · (${t * vorzeichen}) = ${g * vorzeichen}` };
    },
  },
  wurzel: {
    titel: 'b-te Wurzel aus a, abgerundet',
    felder: { a: 'Zahl a', b: 'Grad b' },
    rechne: ({ a, b }) => {
      if (b < 1n || b > 1000n) throw new Error('b muss zwischen 1 und 1000 liegen.');
      const w = wurzel(a, Number(b));
      return { ergebnis: w, satz: w ** b === a ? 'Die Wurzel geht genau auf.' : `Die Wurzel geht nicht auf, es fehlen ${a - w ** b}.` };
    },
  },
  prim: {
    titel: 'Ist a eine Primzahl?',
    felder: { a: 'Zahl a' },
    rechne: ({ a }) => ({ ergebnis: null, satz: istPrim(a) ? 'Ja, a ist eine Primzahl.' : 'Nein, a ist keine Primzahl.' }),
  },
  text: {
    titel: 'Zahl a als Text und Hex',
    felder: { a: 'Zahl a' },
    rechne: ({ a }) => nurZahl(a),
  },
} satisfies Record<string, Rechnung>;

export type RechnungId = keyof typeof RECHNUNGEN;

export type Ergebnis = { fehler: string } | { fehler: null; ergebnis: bigint | null; satz: string; text: string };

export function rechnen(art: RechnungId, eingaben: Record<'a' | 'b' | 'm', string>): Ergebnis {
  const { felder, rechne }: Rechnung = RECHNUNGEN[art];
  try {
    const z = { a: 0n, b: 0n, m: 0n };
    for (const name of ['a', 'b', 'm'] as const) if (felder[name]) z[name] = zahlLesen(eingaben[name], name);
    const { ergebnis, satz } = rechne(z);
    return { fehler: null, ergebnis, satz, text: lesbarerText(ergebnis) };
  } catch (e) {
    return { fehler: e instanceof Error ? e.message : String(e) };
  }
}

/** Der Text, den die Zahl ergibt, wenn alle Bytes druckbar sind. */
function lesbarerText(zahl: bigint | null): string {
  if (zahl === null || zahl < 256n) return '';
  const bytes = zahlZuBytes(zahl);
  return bytes.every((b) => b >= 32 && b < 127) ? bytesZuText(bytes) : '';
}
