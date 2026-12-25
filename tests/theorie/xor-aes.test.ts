import { createCipheriv } from 'node:crypto';
import { expect, it } from 'vitest';
import type { Block } from '../../src/aufgaben/typen';
import { Aes } from '../../src/crypto/aes';
import { auffuellen, ecbVerschluesseln, hatDoppelteBloecke, verbinden } from '../../src/crypto/betriebsarten';
import { bytesZuBinaer, bytesZuHex, hexZuBytes, textZuBytes } from '../../src/crypto/bytes';
import { Lcg, lcgParameter } from '../../src/crypto/lcg';
import { bitAbstand } from '../../src/crypto/wiederholterXor';
import { xor } from '../../src/crypto/xor';
import aes from '../../src/theorie/themen/aes';
import cbc from '../../src/theorie/themen/cbc';
import ecb from '../../src/theorie/themen/ecb';
import wiederholt from '../../src/theorie/themen/wiederholter-schluessel';
import xorThema from '../../src/theorie/themen/xor';
import zufall from '../../src/theorie/themen/zufall';

// Die Beispiele sind von Hand geschrieben. Hier rechnen die Krypto-Funktionen sie nach.
function tabelleIn(bloecke: Block[]) {
  const t = bloecke.find((b) => b.art === 'tabelle');
  if (t?.art !== 'tabelle') throw new Error('Tabelle fehlt');
  return t;
}
const ohneLeer = (s: string) => s.replaceAll(' ', '');
const schluessel = textZuBytes('WERKSTATTSCHLOSS');

it('XOR: Hex und Bits passen zusammen', () => {
  for (const [, hex, bits] of tabelleIn(xorThema.beispiel.bloecke).zeilen) {
    expect(bytesZuBinaer(hexZuBytes(hex))).toBe(ohneLeer(bits));
  }
  expect(xor(textZuBytes('K'), hexZuBytes('2a'))).toEqual(textZuBytes('a'));
});

it('Wiederholter Schlüssel: NAGEL', () => {
  const { kopf, zeilen } = tabelleIn(wiederholt.beispiel.bloecke);
  const [klar, k, geheim] = zeilen.map((z) => hexZuBytes(z.slice(1).join('')));
  expect(klar).toEqual(textZuBytes(kopf.slice(1).join('')));
  expect(k).toEqual(hexZuBytes('4207420742'));
  expect(geheim).toEqual(xor(klar, hexZuBytes('4207')));
  expect(bitAbstand(textZuBytes('OE'), 1)).toBe(2);
});

it('Zufall: die Folge des kleinen Generators', () => {
  const generator = new Lcg(5n, 3n, 16n, 7n);
  expect(Array.from({ length: 5 }, () => generator.naechste())).toEqual([6n, 1n, 8n, 11n, 10n]);
  expect(JSON.stringify(zufall)).toContain('7, 6, 1, 8, 11');
  expect(lcgParameter(7n, 6n, 1n, 16n)).toEqual({ a: 5n, c: 3n });
});

it('AES und ECB: Geheimtexte stimmen, auch mit Node', () => {
  const chiffre = new Aes(schluessel);
  const zeilen = [...tabelleIn(aes.beispiel.bloecke).zeilen, ...tabelleIn(ecb.beispiel.bloecke).zeilen.map((z) => z.slice(1))];
  expect(zeilen).toHaveLength(5);
  for (const [klar, geheim] of zeilen) {
    expect(bytesZuHex(ecbVerschluesseln(chiffre, textZuBytes(klar)))).toBe(ohneLeer(geheim));
    const node = createCipheriv('aes-128-ecb', schluessel, null).setAutoPadding(false);
    expect(node.update(klar).toString('hex')).toBe(ohneLeer(geheim));
  }
  const [a, b] = tabelleIn(aes.beispiel.bloecke).zeilen.map((z) => bytesZuBinaer(hexZuBytes(ohneLeer(z[1]))));
  expect([...a].filter((bit, i) => bit !== b[i])).toHaveLength(54);
  const alle = verbinden(...tabelleIn(ecb.beispiel.bloecke).zeilen.map((z) => hexZuBytes(ohneLeer(z[2]))));
  expect(hatDoppelteBloecke(alle)).toBe(true);
});

it('CBC: Padding der Beispiele', () => {
  for (const [text, laenge, padding] of tabelleIn(cbc.beispiel.bloecke).zeilen) {
    expect(text).toHaveLength(Number(laenge));
    const [, anzahl, hex] = padding.match(/^(\d+)-mal ([0-9A-F]{2})/)!;
    const rest = auffuellen(textZuBytes(text)).slice(text.length);
    expect(bytesZuHex(rest)).toBe(hex.toLowerCase().repeat(Number(anzahl)));
  }
});

it('Längen: 40 Bytes mit CBC, CTR und GCM', () => {
  const daten = Buffer.alloc(40);
  const laenge = (art: string, iv: number) => {
    const c = createCipheriv(art, schluessel, Buffer.alloc(iv));
    return c.update(daten).length + c.final().length;
  };
  expect([laenge('aes-128-cbc', 16), laenge('aes-128-ctr', 16), laenge('aes-128-gcm', 12)]).toEqual([48, 40, 40]);
});
