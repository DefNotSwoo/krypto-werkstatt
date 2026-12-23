import { bytesZuHex } from '../../../crypto/bytes';
import type { Loesung, Stufe } from '../../typen';
import { kandidaten, passwortHash } from './regeln';

const loesung: Loesung = (material) => {
  const regeln = material['merkblatt.txt'] ?? '';
  const stufe: Stufe = !regeln ? 'leicht' : regeln.includes('Ziffern') ? 'mittel' : 'schwer';
  const woerter = material['wortliste.txt'].split('\n');
  const konten = new Map(material['konten.txt'].split('\n').map((z) => [z.split(':')[0], z.split(':').slice(1)]));

  const gefunden = ['meisterin', 'geselle'].map((name) => {
    const [salt, hash] = stufe === 'leicht' ? ['', konten.get(name)![0]] : konten.get(name)!;
    for (const wort of woerter) {
      const treffer = kandidaten(wort, stufe).find((k) => bytesZuHex(passwortHash(k, salt, stufe)) === hash);
      if (treffer) return treffer.toUpperCase();
    }
    return '';
  });
  return `KW{${gefunden.join('_')}}`;
};

export default loesung;
