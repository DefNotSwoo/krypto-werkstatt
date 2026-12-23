import { describe, expect, it } from 'vitest';
import { AUFGABEN, findeAufgabe } from '../src/aufgaben/register';
import { STUFEN } from '../src/aufgaben/typen';
import { anfragenBearbeiter } from '../src/orakel/anfragen';
import { orakelOeffnen } from '../src/orakel/instanz';
import { bloeckeZaehlen, blockZeilen } from '../src/werkbank/analyse';

const ORT = '/ecb-auslesen/leicht/k7m2-x9qd';

describe('Orakel', () => {
  it('lehnt unbekannte Befehle, zu lange und unlesbare Eingaben ab', () => {
    const orakel = orakelOeffnen(findeAufgabe('ecb-auslesen')!, 'leicht', 'k7m2-x9qd');
    expect(() => orakel('gibtsnicht', '')).toThrow('kennt den Befehl');
    expect(() => orakel('verschluesseln', 'aa'.repeat(5000))).toThrow('höchstens');
    expect(() => orakel('verschluesseln', 'xy')).toThrow('Hex');
    expect(orakel('verschluesseln', '')).toMatch(/^([0-9a-f]{32})+$/);
  });

  it('Befehlsnamen taugen als Name einer Funktion', () => {
    for (const a of AUFGABEN) {
      for (const s of STUFEN) for (const b of a.orakel?.(s) ?? []) expect(b.name).toMatch(/^[a-z]+$/);
    }
  });
});

describe('Lokaler Server', () => {
  const bearbeiten = anfragenBearbeiter();

  it('antwortet wie das Orakel im Browser', () => {
    const orakel = orakelOeffnen(findeAufgabe('ecb-auslesen')!, 'leicht', 'k7m2-x9qd');
    expect(bearbeiten('POST', `${ORT}/verschluesseln`, '4141')).toEqual({ status: 200, text: orakel('verschluesseln', '4141') });
  });

  it('meldet falsche Adressen, Methoden und Eingaben', () => {
    expect(bearbeiten('POST', `${ORT}/verschluesseln`, 'x').status).toBe(400);
    expect(bearbeiten('GET', `${ORT}/verschluesseln`, '').status).toBe(405);
    for (const pfad of ['/', '/caesar/leicht/k7m2-x9qd/x', `${ORT}/x`, '/ecb-auslesen/schwerer/k7m2-x9qd/verschluesseln', '/a/b/c/d/e']) {
      expect(bearbeiten('POST', pfad, '').status, pfad).toBe(404);
    }
  });
});

describe('Blockansicht', () => {
  const [a, b] = ['0'.repeat(32), 'F'.repeat(32)];
  it('behält Zeilen und bricht eine einzelne um', () => {
    expect(blockZeilen(`${a}${b}\n${a}`, 8).zeilen).toEqual([[a, b.toLowerCase()], [a]]);
    expect(blockZeilen(a + b + a, 2).zeilen.map((z) => z.length)).toEqual([2, 1]);
    expect(blockZeilen('', 8)).toEqual({ zeilen: [], fehler: '' });
    expect(blockZeilen('0011', 8).fehler).not.toBe('');
    expect(blockZeilen('zz', 8).fehler).not.toBe('');
  });
  it('zählt Blöcke', () => {
    expect(bloeckeZaehlen(['x', 'y', 'y'])).toEqual([['y', 2], ['x', 1]]);
  });
});

describe('Gedächtnis', () => {
  it('gilt nur innerhalb einer Verbindung', () => {
    const aufgabe = findeAufgabe('mitm')!;
    const eins = orakelOeffnen(aufgabe, 'mittel', 'k7m2-x9qd');
    eins('anna', '1024');
    expect(eins('annaweiter', '00')).toContain('nicht das Losungswort');
    expect(orakelOeffnen(aufgabe, 'mittel', 'k7m2-x9qd')('annaweiter', '00')).toContain('wartet noch');
  });
});
