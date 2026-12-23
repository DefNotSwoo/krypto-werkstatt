import { bytesZuText, hexZuBytes } from '../../../crypto/bytes';
import { JavaRandom, javaZustandFinden, Lcg, lcgParameter } from '../../../crypto/lcg';
import type { Loesung } from '../../typen';

const M = 2147483647n;

/** Entschlüsselt mit dem niedrigsten Byte jeder vorhergesagten Zahl. */
const entschluesseln = (geheim: Uint8Array, naechste: () => number) =>
  bytesZuText(geheim.map((b) => b ^ (naechste() & 0xff))).match(/KW\{\w+\}/)?.[0] ?? '';

const loesung: Loesung = (material) => {
  const lose = material['lose.txt'].split('\n');
  const geheim = hexZuBytes(material['nachricht.txt']);
  const quelltext = material['Losautomat.java'] ?? '';

  if (quelltext.includes('java.util.Random')) {
    const zustand = javaZustandFinden(lose.map(Number));
    if (zustand === null) return '';
    const kopie = JavaRandom.ausZustand(zustand);
    for (let i = 1; i < lose.length; i++) kopie.nextInt();
    return entschluesseln(geheim, () => kopie.nextInt());
  }

  const x = lose.map(BigInt);
  const konstante = (name: string) => BigInt(quelltext.match(new RegExp(` ${name} = (\\d+)L`))![1]);
  const { a, c } = quelltext ? { a: konstante('A'), c: konstante('C') } : lcgParameter(x[0], x[1], x[2], M);
  const kopie = new Lcg(a, c, M, x[x.length - 1]);
  return entschluesseln(geheim, () => Number(kopie.naechste()));
};

export default loesung;
