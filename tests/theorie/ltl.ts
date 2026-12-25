/**
 * Kleiner Prüfer für LTL auf Läufen der Form Anfang(Schleife)ω. Weil sich danach
 * alles wiederholt, genügt es, jede Stelle von Anfang und Schleife zu bewerten.
 */
export interface Lauf {
  zustaende: Set<string>[];
  /** Hier beginnt die Schleife. */
  ab: number;
}

/** Liest zum Beispiel `{a}{}({a, b}{c})ω`. */
export function laufLesen(text: string): Lauf {
  const teile = text.match(/^((?:\{[^}]*\})*)\(((?:\{[^}]*\})+)\)ω$/);
  if (!teile) throw new Error(`Kein Lauf: ${text}`);
  const lesen = (s: string) =>
    Array.from(s.matchAll(/\{([^}]*)\}/g), ([, inhalt]) => new Set(inhalt.split(',').map((x) => x.trim()).filter(Boolean)));
  const anfang = lesen(teile[1]);
  return { zustaende: [...anfang, ...lesen(teile[2])], ab: anfang.length };
}

/** Wahrheitswert einer Teilformel an jeder Stelle. */
type Werte = boolean[];

/**
 * Vorrang: einstellige Zeichen (¬ X □ ♢) binden am stärksten, dann U, ∧, ∨, →.
 * U und → sind rechts geklammert.
 */
export function erfuellt(formel: string, lauf: Lauf): boolean {
  const zeichen = formel.replaceAll(/\s/g, '').split('');
  const n = lauf.zustaende.length;
  const weiter = (i: number) => (i + 1 < n ? i + 1 : lauf.ab);
  const jede = (f: (i: number) => boolean): Werte => Array.from({ length: n }, (_, i) => f(i));
  let i = 0;

  /** a U b als kleinste Lösung: b gilt, oder a gilt und die nächste Stelle erfüllt es. */
  const until = (a: Werte, b: Werte): Werte => {
    let w = jede(() => false);
    for (let runde = 0; runde <= n; runde++) w = jede((k) => b[k] || (a[k] && w[weiter(k)]));
    return w;
  };
  const wahr = jede(() => true);
  const nicht = (a: Werte) => a.map((x) => !x);

  function einstellig(): Werte {
    const z = zeichen[i++];
    if (z === '(') {
      const w = folge();
      if (zeichen[i++] !== ')') throw new Error(`Klammer fehlt: ${formel}`);
      return w;
    }
    if (z === '¬') return nicht(einstellig());
    if (z === '♢') return until(wahr, einstellig());
    if (z === '□') return nicht(until(wahr, nicht(einstellig())));
    if (z === 'X') {
      const w = einstellig();
      return jede((k) => w[weiter(k)]);
    }
    if (!z || !/[a-z]/.test(z)) throw new Error(`Unerwartet: ${z} in ${formel}`);
    return jede((k) => lauf.zustaende[k].has(z));
  }
  const bis = (): Werte => {
    const links = einstellig();
    if (zeichen[i] !== 'U') return links;
    i++;
    return until(links, bis());
  };
  const und = (): Werte => {
    let w = bis();
    while (zeichen[i] === '∧') {
      i++;
      const r = bis();
      w = w.map((x, k) => x && r[k]);
    }
    return w;
  };
  const oder = (): Werte => {
    let w = und();
    while (zeichen[i] === '∨') {
      i++;
      const r = und();
      w = w.map((x, k) => x || r[k]);
    }
    return w;
  };
  function folge(): Werte {
    const links = oder();
    if (zeichen[i] !== '→') return links;
    i++;
    const rechts = folge();
    return links.map((x, k) => !x || rechts[k]);
  }

  const ergebnis = folge();
  if (i !== zeichen.length) throw new Error(`Rest übrig: ${formel}`);
  return ergebnis[0];
}
