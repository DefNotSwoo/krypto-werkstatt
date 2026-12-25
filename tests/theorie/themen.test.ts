import { describe, expect, it } from 'vitest';
import { KATEGORIEN } from '../../src/aufgaben/kategorien';
import { AUFGABEN, findeAufgabe } from '../../src/aufgaben/register';
import type { Block } from '../../src/aufgaben/typen';
import { formelLesen, namenIn } from '../../src/theorie/formel';
import { findeThema, KATEGORIE_THEMEN, theorieZu, THEMEN, VORSCHAU, WOCHEN } from '../../src/theorie/plan';
import type { Thema } from '../../src/theorie/typen';
import { formelVorlesen } from '../../src/theorie/vorlesen';
import { routeLesen } from '../../src/ui/route';
import { nachrechnen, umformungPruefen } from './rechnen';

const texte = import.meta.glob<Thema>('../../src/theorie/themen/*.ts', { eager: true, import: 'default' });
const inhalt = (id: string) => texte[`../../src/theorie/themen/${id}.ts`];

/** Namen von Funktionen und Rechenzeichen, die man nicht jedes Mal erklären muss. */
const BEKANNT = new Set(['mod', 'log', 'ggT', 'ln', 'sin', 'cos', 'exp']);

function bloeckeTief(bloecke: Block[]): Block[] {
  return bloecke.flatMap((b) => (b.art === 'klappe' ? [b, ...bloeckeTief(b.bloecke)] : [b]));
}

/** Jeder Text, in dem $Formeln$ stehen können. */
function alleTexte(t: Thema): string[] {
  const bloecke = bloeckeTief([...t.worum, ...t.beispiel.bloecke, ...(t.mehr ?? []).flatMap((m) => m.bloecke)]);
  return [
    ...bloecke.flatMap((b) => (b.art === 'text' ? [b.text] : b.art === 'liste' ? b.punkte : [])),
    ...t.begriffe.map((b) => b.text),
    ...t.formeln.flatMap((f) => [f.gilt ?? '', ...f.zeichen.map(([, was]) => was)]),
    ...t.fehler,
    ...t.fragen.flatMap((f) => [f.frage, f.antwort]),
  ];
}

function alleFormeln(t: Thema): string[] {
  const bloecke = bloeckeTief([...t.worum, ...t.beispiel.bloecke, ...(t.mehr ?? []).flatMap((m) => m.bloecke)]);
  return [
    ...t.formeln.flatMap((f) => [f.formel].flat()),
    ...bloecke.flatMap((b) => (b.art === 'mathe' ? [b.formel] : [])),
    ...alleTexte(t).flatMap((s) => Array.from(s.replace(/`[^`]*`/g, '').matchAll(/\$([^$]+)\$/g), (m) => m[1])),
  ];
}

describe('Plan', () => {
  it('Kennungen sind eindeutig, und zu jedem Thema gibt es genau einen Text', () => {
    const ids = THEMEN.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(Object.keys(texte).map((p) => p.match(/([^/]+)\.ts$/)![1]).sort()).toEqual([...ids].sort());
  });

  it('alle verlinkten Aufgaben und Themen gibt es', () => {
    for (const id of [...THEMEN, ...WOCHEN, VORSCHAU].flatMap((x) => x.aufgaben)) expect(findeAufgabe(id), id).toBeDefined();
    for (const id of [...WOCHEN.flatMap((w) => w.themen), ...VORSCHAU.themen, ...Object.values(KATEGORIE_THEMEN).flat()]) {
      expect(findeThema(id), id).toBeDefined();
    }
  });

  it('jedes Thema ist über eine Woche oder Kategorie erreichbar', () => {
    const erreichbar = new Set([...WOCHEN.flatMap((w) => w.themen), ...VORSCHAU.themen, ...Object.values(KATEGORIE_THEMEN).flat()]);
    expect(THEMEN.map((t) => t.id).filter((id) => !erreichbar.has(id))).toEqual([]);
  });

  it('die Wochen sind fortlaufend nummeriert, jede Kategorie ist vorgesehen', () => {
    expect(WOCHEN.map((w) => w.nr)).toEqual(WOCHEN.map((_, i) => i + 1));
    expect(Object.keys(KATEGORIE_THEMEN)).toEqual(KATEGORIEN.map((k) => k.id));
  });

  it('kein Thema der Vorschau steckt schon in einer Woche', () => {
    const inWochen = new Set(WOCHEN.flatMap((w) => w.themen));
    expect(VORSCHAU.themen.filter((id) => inWochen.has(id))).toEqual([]);
  });

  it('eine Woche nennt alle Aufgaben ihrer Themen', () => {
    for (const w of WOCHEN) {
      for (const id of w.themen.flatMap((t) => findeThema(t)!.aufgaben)) expect(w.aufgaben, `Woche ${w.nr}`).toContain(id);
    }
  });

  it('jede Aufgabe gehört zu einem Thema ihrer Kategorie', () => {
    for (const a of AUFGABEN) {
      const passend = KATEGORIE_THEMEN[a.kategorie].filter((id) => findeThema(id)!.aufgaben.includes(a.id));
      expect(passend, `${a.id} fehlt in src/theorie/plan.ts`).not.toEqual([]);
    }
  });

  it('Aufgaben verweisen auf eine Theorie-Seite, die es gibt', () => {
    expect(theorieZu(findeAufgabe('vigenere')!)).toEqual({
      titel: 'Vigenère und One-Time-Pad',
      link: '#/theorie/klassisch/vigenere',
    });
    for (const a of AUFGABEN) {
      const ziel = theorieZu(a);
      if (!ziel) expect(KATEGORIE_THEMEN[a.kategorie]).toEqual([]);
      else expect(routeLesen(ziel.link)).toMatchObject({ seite: 'theorie', ort: { kategorie: a.kategorie } });
    }
  });

  it('Adressen werden richtig gelesen', () => {
    expect(routeLesen('#/studium')).toEqual({ seite: 'studium' });
    expect(routeLesen('#/studium/1')).toEqual({ seite: 'theorie', ort: { woche: 1 }, thema: null });
    expect(routeLesen('#/studium/1/caesar')).toEqual({ seite: 'theorie', ort: { woche: 1 }, thema: 'caesar' });
    expect(routeLesen('#/studium/vorschau/tls')).toEqual({ seite: 'theorie', ort: { woche: 'vorschau' }, thema: 'tls' });
    expect(routeLesen('#/studium/x')).toEqual({ seite: 'unbekannt' });
    expect(routeLesen('#/theorie/klassisch/a/b')).toEqual({ seite: 'unbekannt' });
  });
});

describe.each(THEMEN.map((t) => [t.id] as const))('Thema %s', (id) => {
  const t = inhalt(id);

  it('ist vollständig', () => {
    expect(t.worum.length).toBeGreaterThan(0);
    expect(t.begriffe.length).toBeGreaterThanOrEqual(3);
    expect(t.beispiel.bloecke.length).toBeGreaterThan(0);
    expect(t.fehler.length).toBeGreaterThanOrEqual(3);
    expect(t.fragen).toHaveLength(3);
  });

  it('jede Formel ist lesbar, jedes Zeichen darin erklärt', () => {
    for (const f of t.formeln) {
      const erklaert = f.zeichen.flatMap(([z]) => namenIn(formelLesen(z)));
      const benutzt = [f.formel].flat().flatMap((z) => namenIn(formelLesen(z)));
      for (const name of benutzt) if (!BEKANNT.has(name)) expect(erklaert, f.name).toContain(name);
      for (const name of erklaert) expect(benutzt, `${f.name}: ${name} kommt nicht vor`).toContain(name);
    }
  });

  it('alle Zahlengleichungen stimmen', () => {
    for (const f of alleFormeln(t)) expect(nachrechnen(f).falsch).toEqual([]);
  });

  it('alle Umformungen stimmen, durch Einsetzen geprüft', () => {
    for (const f of alleFormeln(t)) expect(umformungPruefen(f).falsch).toEqual([]);
  });

  it('jede Formel lässt sich vorlesen, kein Zeichen bleibt ohne Wort', () => {
    // Ein neues Rechenzeichen gehört dann in src/theorie/vorlesen.ts. „…“ macht nur eine Pause.
    for (const f of alleFormeln(t)) expect(formelVorlesen(formelLesen(f))).toMatch(/^(?=.*[a-zA-Z\d])[a-zA-ZäöüÄÖÜß\d ,;:.…-]+$/);
  });

  it('kein Dollarzeichen ist übrig, in Tabellen steht reiner Text', () => {
    for (const s of alleTexte(t)) expect(s.replace(/`[^`]*`/g, '').split('$').length % 2, s).toBe(1);
    const tabellen = bloeckeTief([...t.beispiel.bloecke, ...(t.mehr ?? []).flatMap((m) => m.bloecke)]);
    expect(JSON.stringify(tabellen.filter((b) => b.art === 'tabelle'))).not.toMatch(/\$|\*\*|`/);
  });
});

it('Schaubilder haben eine Beschreibung, und alles liegt in der Zeichenfläche', () => {
  let anzahl = 0;
  for (const t of Object.values(texte)) {
    for (const b of bloeckeTief([...t.worum, ...t.beispiel.bloecke, ...(t.mehr ?? []).flatMap((m) => m.bloecke)])) {
      if (b.art !== 'bild') continue;
      anzahl++;
      expect(b.beschreibung.length).toBeGreaterThan(40);
      const punkte = [
        ...b.pfeile.flat(),
        ...(b.linien ?? []).flat(),
        ...(b.kurven ?? []).flatMap((k) => k.punkte),
        ...[...(b.punkte ?? []), ...(b.texte ?? [])].map((q) => q.ort),
        ...b.kaesten.flatMap((k) => [[k.ort[0] - k.breite / 2, k.ort[1] - 15], [k.ort[0] + k.breite / 2, k.ort[1] + 15]]),
      ];
      for (const [x, y] of punkte) expect(x >= 0 && y >= 0 && x <= b.breite && y <= b.hoehe, `${x}, ${y}`).toBe(true);
    }
  }
  expect(anzahl).toBeGreaterThan(0);
});
