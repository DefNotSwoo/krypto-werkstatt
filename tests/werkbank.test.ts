import { describe, expect, it } from 'vitest';
import { zufaelligeAufgabe } from '../src/aufgaben/auswahl';
import { AUFGABEN } from '../src/aufgaben/register';
import { blockStellen, buchstabenAnalyse, haeufigsteBytes, haeufigsteGruppen } from '../src/werkbank/analyse';
import { FORMATE, istText, lies, schreibe } from '../src/werkbank/formate';
import { rechnen, zahlLesen } from '../src/werkbank/rechnen';
import type { RechnungId } from '../src/werkbank/rechnen';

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

describe('Modular rechnen', () => {
  const r = (art: RechnungId, a = '', b = '', m = '') => rechnen(art, { a, b, m });

  it('versteht dezimal, Hex, Text und kopierte Zeilen', () => {
    expect(zahlLesen(' 12 345 ', 'a')).toBe(12345n);
    expect(zahlLesen('0xFf', 'a')).toBe(255n);
    expect(zahlLesen('-0x10', 'a')).toBe(-16n);
    expect(zahlLesen('n = 3233', 'a')).toBe(3233n);
    expect(zahlLesen('"KW"', 'a')).toBe(0x4b57n);
    for (const x of ['', '1.5', 'abc', '1e9', '0x', '9'.repeat(2501)]) expect(() => zahlLesen(x, 'a'), x).toThrow();
  });

  it('rechnet', () => {
    expect(r('potenz', '3', '7', '11')).toMatchObject({ ergebnis: 9n });
    expect(r('potenz', '3', '-1', '7')).toMatchObject({ ergebnis: 5n });
    expect(r('inverses', '3', '', '7')).toMatchObject({ ergebnis: 5n });
    expect(r('inverses', '6', '', '9')).toMatchObject({ ergebnis: null, satz: expect.stringContaining('3') });
    expect(r('mal', '-3', '5', '7')).toMatchObject({ ergebnis: 6n });
    expect(r('teilen', '-7', '2')).toMatchObject({ ergebnis: -4n, satz: 'Rest: 1' });
    expect(r('ggt', '240', '46')).toMatchObject({ ergebnis: 2n, satz: 'a · (-9) + b · (47) = 2' });
    expect(r('wurzel', '27', '3')).toMatchObject({ ergebnis: 3n, satz: expect.stringContaining('genau') });
    expect(r('prim', '97')).toMatchObject({ satz: expect.stringContaining('Ja') });
    expect(r('text', String(0x4b57n))).toMatchObject({ text: 'KW' });
  });

  it('meldet Fehler, statt abzustürzen', () => {
    for (const e of [r('potenz', '3', '7', '0'), r('teilen', '3', '0'), r('wurzel', '-1', '2'), r('wurzel', '8', '0'), r('potenz', '3', '7')]) {
      expect(e.fehler).toEqual(expect.any(String));
    }
  });
});

describe('Stellen mehrfacher Blöcke', () => {
  const zeilen = [['a', 'b', 'a'], ['b', 'a']];
  it('zählt ab 1 durch, auch über den Zeilenumbruch', () => {
    expect(blockStellen(zeilen, 'a', false)).toEqual(['1', '3', '5']);
  });
  it('nennt bei mehreren Zeilen Zeile und Block', () => {
    expect(blockStellen(zeilen, 'b', true)).toEqual(['1.2', '2.1']);
    expect(blockStellen(zeilen, 'c', true)).toEqual([]);
  });
});
