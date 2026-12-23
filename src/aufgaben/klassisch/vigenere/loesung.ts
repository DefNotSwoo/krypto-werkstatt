import { vigenereEntschluesseln, vigenereKnacken } from '../../../crypto/vigenere';
import type { Loesung } from '../../typen';

const loesung: Loesung = (material) => {
  const geheim = material['geheimtext.txt'];
  const klar = vigenereEntschluesseln(geheim, vigenereKnacken(geheim));
  return klar.match(/KW\{\w+\}/)?.[0] ?? `KW{${klar.replace(/\s/g, '').split('CODEWORTLAUTET')[1]}}`;
};

export default loesung;
