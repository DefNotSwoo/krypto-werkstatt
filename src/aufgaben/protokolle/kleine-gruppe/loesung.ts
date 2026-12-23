import { bytesZuText, hexZuBytes } from '../../../crypto/bytes';
import { diskreterLogarithmus, kanal, kleineTeiler, pohligHellman } from '../../../crypto/dh';
import { potenzModulo } from '../../../crypto/modular';
import type { Loesung } from '../../typen';
import { werteLesen } from '../../zahlen';

const loesung: Loesung = (material) => {
  const { p, g, A, B } = werteLesen({ d: material['gespraech.txt'] });
  const { teiler, rest } = kleineTeiler(p - 1n, 10_000n);
  // Zerfällt p - 1 ganz in kleine Teile, löst man das Problem Stück für Stück.
  const glatt = p > 1n << 64n && rest === 1n;
  const a = glatt ? pohligHellman(g, A, p, teiler) : diskreterLogarithmus(g, A, p, p - 1n);
  if (a === null) return '';
  const geheim = hexZuBytes(material['gespraech.txt'].match(/geheim = ([0-9a-f]+)/)![1]);
  return bytesZuText(kanal(potenzModulo(B, a, p), 1, geheim)).match(/KW\{\w+\}/)?.[0] ?? '';
};

export default loesung;
