import { describe, expect, it } from 'vitest';
import type { Block } from '../../src/aufgaben/typen';
import passwortRegeln from '../../src/theorie/themen/passwort-regeln';
import unix from '../../src/theorie/themen/unix-rechte';
import zugriff from '../../src/theorie/themen/zugriffskontrolle';

const tabellen = (bloecke: Block[]) => bloecke.flatMap((b) => (b.art === 'tabelle' ? [b] : []));
const listen = (bloecke: Block[]) => bloecke.flatMap((b) => (b.art === 'liste' ? b.punkte : []));

describe('Unix', () => {
  /** `rwxr-x---` als Zahl, je drei Zeichen eine Oktalziffer. */
  const alsZahl = (rechte: string) => [...rechte].reduce((z, c) => z * 2 + Number(c !== '-'), 0);
  const maskieren = (wunsch: number, umask: number) => wunsch & ~umask & 0o777;

  it('Rechte als Oktalzahl', () => {
    expect(alsZahl('rwxr-x---')).toBe(0o750);
    expect(alsZahl('rwxr-xr-x')).toBe(0o755);
    const teile = tabellen(unix.beispiel.bloecke)[0].zeilen.slice(1).map((z) => z[0]);
    expect(alsZahl(teile.join(''))).toBe(0o640);
  });

  it('umask maskiert und zieht nicht ab', () => {
    expect(maskieren(0o666, 0o027)).toBe(0o640);
    expect(maskieren(0o666, 0o077)).toBe(0o600);
    expect(maskieren(0o666, 0o033)).toBe(0o644);
    expect(0o666 - 0o033).toBe(0o633);
    const [wunsch, maske, rest] = tabellen(unix.mehr![3].bloecke)[0].zeilen.map((z) => parseInt(z.slice(1).join(''), 2));
    expect([wunsch, maske]).toEqual([0o666, 0o027]);
    expect(rest).toBe(maskieren(wunsch, maske));
  });

  it('nur die erste passende Klasse zählt', () => {
    const darf = (rechte: string, klasse: 0 | 1 | 2, was: string) => rechte.slice(3 * klasse, 3 * klasse + 3).includes(was);
    const klasse = (istBesitzer: boolean, inGruppe: boolean) => (istBesitzer ? 0 : inGruppe ? 1 : 2);
    // lena besitzt die Datei und ist in der Gruppe, omar ist nur in der Gruppe
    expect(darf('r--rw-r--', klasse(true, true), 'w')).toBe(false);
    expect(darf('r--rw-r--', klasse(false, true), 'w')).toBe(true);
  });
});

it('Zugriffsmatrix: ACL ist die Spalte, Capabilities sind die Zeile', () => {
  const { kopf, zeilen } = tabellen(zugriff.beispiel.bloecke)[0];
  const rechte = (s: string) => s.replace(', ', ' und ');
  const spalte = kopf.indexOf('demo.mp3');
  const acl = zeilen.filter((z) => z[spalte]).map((z) => `${z[0]} ${rechte(z[spalte])}`);
  const lena = zeilen.find((z) => z[0] === 'lena')!;
  const faehigkeiten = kopf.slice(1).flatMap((o, i) => (lena[i + 1] ? [`${o} ${rechte(lena[i + 1])}`] : []));
  expect(listen(zugriff.beispiel.bloecke)).toEqual([`demo.mp3: ${acl.join(', ')}`, `lena: ${faehigkeiten.join(', ')}`]);
  expect(zeilen.find((z) => z[0] === 'omar')![kopf.indexOf('mischen.sh')]).toContain('x');
});

it('Passwortlänge für 100 Jahre, direkt durch Zählen der Dauer geprüft', () => {
  const jahre = (zeichen: number, laenge: number, durchlaeufe: number) => (zeichen ** laenge * durchlaeufe) / 1e10 / (365.25 * 86_400);
  expect(jahre(26, 13, 1)).toBeLessThan(100);
  expect(jahre(26, 14, 1)).toBeGreaterThan(100);
  expect(jahre(26, 10, 100_000)).toBeLessThan(100);
  expect(jahre(26, 11, 100_000)).toBeGreaterThan(100);
  expect(jahre(7776, 4, 100_000)).toBeGreaterThan(100);
  expect(JSON.stringify(passwortRegeln)).toContain('14 Buchstaben');
});
