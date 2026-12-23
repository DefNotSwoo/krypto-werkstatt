import { alsNummern, trigrammWert } from '../../../crypto/ngramme';
import { transponiereZurueck } from '../../../crypto/transposition';
import { Zufall } from '../../../zufall/zufall';
import type { Loesung } from '../../typen';
import { istWortpaar } from '../wortliste';

/** Bergsteigen über Reihenfolgen: Spalten tauschen oder an eine andere Stelle schieben. */
function besteReihenfolge(geheim: number[], breite: number, zufall: Zufall): number[] {
  // Ein Array für alle Versuche: Zeichenketten zu bauen wäre um ein Vielfaches langsamer.
  const klar = new Uint8Array(geheim.length);
  const bewerte = (reihenfolge: number[]) => {
    let gelesen = 0;
    for (const spalte of reihenfolge) {
      for (let i = spalte; i < klar.length; i += breite) klar[i] = geheim[gelesen++];
    }
    return trigrammWert(klar);
  };

  let jetzt = zufall.mische(Array.from({ length: breite }, (_, i) => i));
  let wert = bewerte(jetzt);
  for (let besser = true; besser; ) {
    besser = false;
    const nachbarn: number[][] = [];
    for (let a = 0; a < breite; a++) {
      for (let b = 0; b < breite; b++) {
        if (a === b) continue;
        nachbarn.push(jetzt.toSpliced(a, 1).toSpliced(b, 0, jetzt[a]));
        if (a < b) nachbarn.push(jetzt.with(a, jetzt[b]).with(b, jetzt[a]));
      }
    }
    for (const n of nachbarn) {
      const neu = bewerte(n);
      if (neu > wert + 1e-9) [jetzt, wert, besser] = [n, neu, true];
    }
  }
  return jetzt;
}

/**
 * Die Statistik unterscheidet kaum, ob der ganze Text um eine Spalte verrutscht
 * ist. Dann fehlt hinten ein Buchstabe und steht vorn. Deshalb werden auch die
 * verrutschten Reihenfolgen geprüft, bis am Ende zwei echte Wörter stehen.
 */
function codewortLesen(geheim: string, reihenfolge: number[]): string | null {
  const breite = reihenfolge.length;
  for (let versatz = 0; versatz < breite; versatz++) {
    const klar = transponiereZurueck(geheim, reihenfolge.map((s) => (s + versatz) % breite));
    const codewort = klar.split('DASCODEWORTLAUTET')[1]?.replace(/X+$/, '');
    if (codewort && istWortpaar(codewort)) return codewort;
  }
  return null;
}

const loesung: Loesung = (material) => {
  const geheim = material['geheimtext.txt'].replace(/\s/g, '');
  const nummern = alsNummern(geheim);
  const zufall = new Zufall('angriff');
  for (let versuch = 0; versuch < 100; versuch++) {
    for (let breite = 2; breite <= 10; breite++) {
      const codewort = codewortLesen(geheim, besteReihenfolge(nummern, breite, zufall));
      if (codewort) return `KW{${codewort}}`;
    }
  }
  return 'nicht gefunden';
};

export default loesung;
