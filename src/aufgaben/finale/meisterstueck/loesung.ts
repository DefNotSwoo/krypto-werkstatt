import { bloecke, paddingEntfernen, verbinden } from '../../../crypto/betriebsarten';
import { bytesZuHex, bytesZuText, hexZuBytes, textZuBytes } from '../../../crypto/bytes';
import { kanal, kleineTeiler, pohligHellman } from '../../../crypto/dh';
import { Lcg, lcgParameter } from '../../../crypto/lcg';
import { ggT, potenzModulo, wurzel } from '../../../crypto/modular';
import { fermatFaktoren } from '../../../crypto/primzahlen';
import { rsaEntschluesseln, rsaSchluessel, zahlZuText } from '../../../crypto/rsa';
import { sha256, sha256Fortsetzen, sha256Padding } from '../../../crypto/sha256';
import { klartextWert } from '../../../crypto/statistik';
import { vigenereEntschluesseln, vigenereKnacken } from '../../../crypto/vigenere';
import { wiederholtenXorKnacken } from '../../../crypto/wiederholterXor';
import { xor, xorEinByte, xorPaar } from '../../../crypto/xor';
import { zwischenwert } from '../../aes/padding-orakel/loesung';
import type { Loesung, MaterialMap, OrakelZugang } from '../../typen';

/** Zeile "name = wert" aus einer Antwort. */
const feld = (antwort: string, name: string) => antwort.match(new RegExp(`^${name} = (.+)$`, 'm'))?.[1] ?? '';
const zahl = (antwort: string, name: string) => BigInt(feld(antwort, name));

const losungAus = (klar: string) => klar.match(/Losungswort lautet (\w+)/)?.[1] ?? '';

async function leicht(material: MaterialMap, orakel: OrakelZugang): Promise<string> {
  const geheim = hexZuBytes(material['zettel.txt']);
  const versuche = Array.from({ length: 256 }, (_, k) => xorEinByte(geheim, k));
  const zettel = versuche.reduce((a, b) => (klartextWert(b) > klartextWert(a) ? b : a));
  const pforte = await orakel.pforte(losungAus(bytesZuText(zettel)));

  const ticket = hexZuBytes(feld(pforte, 'ticket'));
  textZuBytes('gast').forEach((b, i) => (ticket[6 + i] ^= b ^ 'chef'.charCodeAt(i)));
  const buero = await orakel.buero(bytesZuHex(ticket));

  return zahlZuText(wurzel(zahl(buero, 'c'), 3));
}

async function mittel(material: MaterialMap, orakel: OrakelZugang): Promise<string> {
  const zettel = material['zettel.txt'].replace(/[^A-Z]/g, '');
  const klar = vigenereEntschluesseln(zettel, vigenereKnacken(zettel));
  const pforte = await orakel.pforte(klar.split('LOSUNGSWORTLAUTET')[1]);

  const m = zahl(pforte, 'm');
  const lose = feld(pforte, 'lose').split(' ').map(BigInt);
  const { a, c } = lcgParameter(lose[0], lose[1], lose[2], m);
  const automat = new Lcg(a, c, m, lose[3]);
  const nachricht = bytesZuText(hexZuBytes(feld(pforte, 'nachricht')).map((b) => b ^ Number(automat.naechste() & 255n)));

  const [daten, anhang] = [feld(nachricht, 'daten'), ';artikel=tresorplan'].map(textZuBytes);
  const signatur = hexZuBytes(feld(nachricht, 'signatur'));
  for (let laenge = 8; laenge <= 24; laenge++) {
    const padding = sha256Padding(laenge + daten.length);
    const neu = sha256Fortsetzen(signatur, laenge + daten.length + padding.length, anhang);
    const plan = await orakel.lager(`${bytesZuHex(verbinden(daten, padding, anhang))} ${bytesZuHex(neu)}`);
    if (!feld(plan, 'n')) continue;
    const n = zahl(plan, 'n');
    const treffer = fermatFaktoren(n, 10_000)!;
    const p = treffer.a - treffer.b;
    return zahlZuText(rsaEntschluesseln(zahl(plan, 'c'), rsaSchluessel(p, n / p, zahl(plan, 'e'))));
  }
  return '';
}

async function schwer(material: MaterialMap, orakel: OrakelZugang): Promise<string> {
  const geheim = hexZuBytes(material['zettel.txt']);
  const pforte = await orakel.pforte(losungAus(bytesZuText(xor(geheim, wiederholtenXorKnacken(geheim)))));

  // Die häufigste Antwort auf beliebige Nachrichten heißt "falsches Padding".
  const frage = (davor: Uint8Array, block: Uint8Array) => orakel.waechter(bytesZuHex(verbinden(davor, block)));
  const proben = await Promise.all(Array.from({ length: 16 }, (_, i) => frage(new Uint8Array(16).fill(i), new Uint8Array(16))));
  const wieOft = (x: string) => proben.filter((y) => y === x).length;
  const falsch = proben.reduce((x, y) => (wieOft(y) > wieOft(x) ? y : x));
  const [iv, ...rest] = bloecke(hexZuBytes(feld(pforte, 'nachricht')));
  const klar: Uint8Array[] = [];
  let vorher = iv;
  for (const block of rest) {
    klar.push(xorPaar(await zwischenwert(block, async (d, b) => (await frage(d, b)) !== falsch), vorher));
    vorher = block;
  }
  const notiz = bytesZuText(paddingEntfernen(verbinden(...klar)) ?? new Uint8Array(0));

  const [, salt, hash] = notiz.match(/^Archiv: (\w+):([0-9a-f]+)$/) ?? [];
  const passwort = material['wortliste.txt']
    .split('\n')
    .flatMap((wort) => Array.from({ length: 90 }, (_, i) => `${wort}${i + 10}`))
    .find((v) => bytesZuHex(sha256(textZuBytes(salt + v))).startsWith(hash));
  const archiv = await orakel.archiv(passwort ?? '');

  const [p, g, A, B] = ['p', 'g', 'A', 'B'].map((name) => zahl(archiv, name));
  const a = pohligHellman(g, A, p, kleineTeiler(p - 1n, 10_000n).teiler)!;
  const brief = bytesZuText(kanal(potenzModulo(B, a, p), 1, hexZuBytes(feld(archiv, 'brief'))));
  const tresor = await orakel.tresor(brief.match(/Tresorwort lautet (\w+)/)?.[1] ?? '');

  const [n1, n2, e, c] = ['n1', 'n2', 'e', 'c'].map((name) => zahl(tresor, name));
  const gemeinsam = ggT(n1, n2);
  return zahlZuText(rsaEntschluesseln(c, rsaSchluessel(gemeinsam, n1 / gemeinsam, e)));
}

const loesung: Loesung = async (material, orakel) => {
  const weg = orakel.buero ? leicht : orakel.lager ? mittel : schwer;
  return (await weg(material, orakel)).match(/KW\{\w+\}/)?.[0] ?? '';
};

export default loesung;
