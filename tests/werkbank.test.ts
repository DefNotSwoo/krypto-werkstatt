import { describe, expect, it } from 'vitest';
import { zufaelligeAufgabe } from '../src/aufgaben/auswahl';
import { AUFGABEN } from '../src/aufgaben/register';
import { buchstabenAnalyse, haeufigsteBytes, haeufigsteGruppen } from '../src/werkbank/analyse';
import { FORMATE, istText, lies, schreibe } from '../src/werkbank/formate';

describe('Umwandeln', () => {
  it('jedes Format übersteht den Weg über jedes andere', () => {
    const bytes = lies('text', 'Schlüssel 🔧').bytes!;
    for (const f of FORMATE) expect(lies(f, schreibe(f, bytes)).bytes).toEqual(bytes);
  });

  it('meldet Fehler, statt abzustürzen', () => {
    expect(lies('hex', 'xyz')).toMatchObject({ bytes: null, fehler: expect.any(String) });
    expect(lies('binaer', '012')).toMatchObject({ bytes: null });
    expect(lies('hex', '')).toEqual({ bytes: new Uint8Array(0), fehler: null });
  });

  it('erkennt Bytes, die kein Text sind', () => {
    expect(istText(Uint8Array.of(0x4b, 0x57))).toBe(true);
    expect(istText(Uint8Array.of(0xff, 0x00))).toBe(false);
  });
});

describe('Häufigkeiten', () => {
  it('zählt Buchstaben, Gruppen und Bytes', () => {
    const werte = buchstabenAnalyse('Aab!');
    expect(werte[0]).toMatchObject({ zeichen: 'A', anzahl: 2 });
    expect(werte[0].prozent).toBeCloseTo(66.67, 1);
    expect(buchstabenAnalyse('')[0].prozent).toBe(0);
    expect(haeufigsteGruppen('der die der', 3, 5)).toEqual([['DER', 2]]);
    expect(haeufigsteBytes(Uint8Array.of(7, 9, 9), 1)).toEqual([[9, 2]]);
  });
});

describe('Zufällige Aufgabe', () => {
  const erste = () => 0;

  it('hält sich an den Filter', () => {
    for (let r = 0; r < 4; r++) {
      const wahl = zufaelligeAufgabe(AUFGABEN, { kategorie: 'klassisch', stufe: 'schwer' }, null, (n) => r % n);
      expect(wahl?.aufgabe.kategorie).toBe('klassisch');
      expect(wahl?.stufe).toBe('schwer');
    }
    expect(zufaelligeAufgabe(AUFGABEN, { kategorie: 'alle', stufe: 'alle' }, null, (n) => n - 1)?.stufe).toBe('schwer');
  });

  it('wiederholt den letzten Typ nur, wenn es keinen anderen gibt', () => {
    const [a, b] = AUFGABEN;
    expect(zufaelligeAufgabe([a, b], { kategorie: 'alle', stufe: 'alle' }, a.id, erste)?.aufgabe).toBe(b);
    expect(zufaelligeAufgabe([a], { kategorie: 'alle', stufe: 'alle' }, a.id, erste)?.aufgabe).toBe(a);
    expect(zufaelligeAufgabe([], { kategorie: 'alle', stufe: 'alle' }, null, erste)).toBeNull();
  });
});
