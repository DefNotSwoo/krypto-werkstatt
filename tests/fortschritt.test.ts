import { describe, expect, it } from 'vitest';
import {
  alsGeloest, fortschrittLesen, hilfeAblehnen, hilfeAnbieten, hinweisOeffnen, kostenNaechsterHinweis,
  leererFortschritt, LEERER_STAND, punkteNachHinweisen, typErgebnis,
} from '../src/fortschritt/modell';
import type { Stand } from '../src/fortschritt/modell';
import { pruefeFlag } from '../src/aufgaben/variante';
import { aufgabenLink, routeLesen } from '../src/ui/route';

const geloest = (punkte: number): Stand => ({ ...LEERER_STAND, geloest: { am: '2026-12-23', punkte } });

describe('Punkte', () => {
  it('Hinweise kosten insgesamt 10, 25, 50 und 90 Prozent', () => {
    expect([0, 1, 2, 3, 4].map((h) => punkteNachHinweisen(100, h))).toEqual([100, 90, 75, 50, 10]);
    expect([0, 1, 2, 3].map((h) => kostenNaechsterHinweis(100, h))).toEqual([10, 15, 25, 40]);
  });

  it('die beste Variante zählt voll, fünf weitere zu 20 Prozent', () => {
    const f = leererFortschritt();
    [50, 100, 50, 50, 50, 50, 50, 50].forEach((p, i) => (f.varianten[`caesar|v1|leicht|s${i}`] = geloest(p)));
    f.varianten['caesar-neu|v1|leicht|x'] = geloest(999);
    expect(typErgebnis(f, 'caesar')).toEqual({ punkte: 100 + 5 * 10, geloest: 8 });
    expect(typErgebnis(f, 'anderes')).toEqual({ punkte: 0, geloest: 0 });
  });

  it('nach dem Lösen ändern Hinweise und erneutes Lösen die Punkte nicht', () => {
    const fertig = alsGeloest(hinweisOeffnen(LEERER_STAND), 100, 'a');
    expect(fertig.geloest).toEqual({ am: 'a', punkte: 90 });
    expect(alsGeloest(hinweisOeffnen(fertig), 100, 'b').geloest).toEqual({ am: 'a', punkte: 90 });
  });
});

describe('Hilfe anbieten', () => {
  it('nach 10 Minuten aktiver Zeit oder 5 Fehlversuchen, nicht früher', () => {
    expect(hilfeAnbieten({ ...LEERER_STAND, aktiveSekunden: 599, fehlversuche: 4 })).toBe(false);
    expect(hilfeAnbieten({ ...LEERER_STAND, aktiveSekunden: 600 })).toBe(true);
    expect(hilfeAnbieten({ ...LEERER_STAND, fehlversuche: 5 })).toBe(true);
  });

  it('öffnet nie selbst einen Hinweis und schweigt nach "Später" bis zur nächsten Schwelle', () => {
    const spaeter = hilfeAblehnen({ ...LEERER_STAND, fehlversuche: 5 });
    expect(spaeter.hinweise).toBe(0);
    expect(hilfeAnbieten(spaeter)).toBe(false);
    expect(hilfeAnbieten({ ...spaeter, fehlversuche: 10 })).toBe(true);
  });

  it('schweigt nach dem Lösen und wenn alle Hinweise offen sind', () => {
    expect(hilfeAnbieten({ ...geloest(1), fehlversuche: 9 })).toBe(false);
    expect(hilfeAnbieten({ ...LEERER_STAND, hinweise: 4, fehlversuche: 9 })).toBe(false);
  });
});

describe('Import', () => {
  it('liest einen Export unverändert zurück', () => {
    const f = leererFortschritt();
    f.aktuell.caesar = { stufe: 'mittel', seeds: { mittel: 'k7m2-x9qd' } };
    f.varianten['caesar|v1|mittel|k7m2-x9qd'] = geloest(80);
    expect(fortschrittLesen(JSON.stringify(f))).toEqual(f);
  });

  it.each([
    'kein json', 'null', '[]', '{}', '{"schema":2,"aktuell":{},"varianten":{}}',
    '{"schema":1,"aktuell":{"a":{"stufe":"extrem","seeds":{}}},"varianten":{}}',
    '{"schema":1,"aktuell":{},"varianten":{"a":{"hinweise":9}}}',
  ])('lehnt %s ab', (json) => {
    expect(fortschrittLesen(json)).toBeNull();
  });
});

describe('Flag und Adresse', () => {
  it('unterscheidet richtig, falsch und falsches Format', () => {
    expect(pruefeFlag(' kw{hammer_1} ', 'KW{HAMMER_1}')).toBe('richtig');
    expect(pruefeFlag('KW{ZANGE}', 'KW{HAMMER_1}')).toBe('falsch');
    for (const e of ['HAMMER_1', 'KW{}', '', 'KW{A B}']) expect(pruefeFlag(e, 'KW{HAMMER_1}')).toBe('format');
  });

  it('Links lassen sich zurücklesen, Unsinn wird ignoriert', () => {
    expect(routeLesen(aufgabenLink('caesar', 'schwer', 'k7m2-x9qd', 3))).toEqual({
      seite: 'aufgabe', id: 'caesar', stufe: 'schwer', seed: 'k7m2-x9qd', version: 3,
    });
    expect(routeLesen('')).toEqual({ seite: 'karte' });
    expect(routeLesen('#/aufgabe/caesar?stufe=x&seed=%7C&v=-1')).toEqual({
      seite: 'aufgabe', id: 'caesar', stufe: null, seed: null, version: null,
    });
    expect(routeLesen('#/quatsch')).toEqual({ seite: 'unbekannt' });
  });
});
