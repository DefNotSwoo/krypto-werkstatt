/** Umwandlungen zwischen Text, Hex, Base64, Binär und Bytes. */

const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function textZuBytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

/** Ungültige UTF-8-Folgen werden zu Ersatzzeichen, es gibt keinen Fehler. */
export function bytesZuText(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes);
}

export function bytesZuHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function hexZuBytes(hex: string): Uint8Array {
  const sauber = hex.replace(/\s+/g, '');
  if (sauber.length % 2 !== 0) throw new Error('Hex braucht eine gerade Anzahl an Zeichen.');
  if (!/^[0-9a-f]*$/i.test(sauber)) throw new Error('Hex erlaubt nur 0-9 und a-f.');
  const bytes = new Uint8Array(sauber.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(sauber.slice(2 * i, 2 * i + 2), 16);
  }
  return bytes;
}

export function bytesZuBinaer(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(2).padStart(8, '0')).join(' ');
}

export function binaerZuBytes(binaer: string): Uint8Array {
  const sauber = binaer.replace(/\s+/g, '');
  if (sauber.length % 8 !== 0) throw new Error('Binär braucht ein Vielfaches von 8 Stellen.');
  if (!/^[01]*$/.test(sauber)) throw new Error('Binär erlaubt nur 0 und 1.');
  const bytes = new Uint8Array(sauber.length / 8);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(sauber.slice(8 * i, 8 * i + 8), 2);
  }
  return bytes;
}

/** Je 3 Bytes (24 Bit) werden zu 4 Zeichen mit je 6 Bit. */
export function bytesZuBase64(bytes: Uint8Array): string {
  let ergebnis = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const vorhanden = Math.min(3, bytes.length - i);
    const block =
      (bytes[i] << 16) |
      ((vorhanden > 1 ? bytes[i + 1] : 0) << 8) |
      (vorhanden > 2 ? bytes[i + 2] : 0);
    ergebnis += BASE64[(block >> 18) & 63] + BASE64[(block >> 12) & 63];
    ergebnis += vorhanden > 1 ? BASE64[(block >> 6) & 63] : '=';
    ergebnis += vorhanden > 2 ? BASE64[block & 63] : '=';
  }
  return ergebnis;
}

export function base64ZuBytes(base64: string): Uint8Array {
  const sauber = base64.replace(/\s+/g, '');
  if (sauber.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(sauber)) {
    throw new Error('Das ist kein gültiges Base64.');
  }
  const zeichen = sauber.replace(/=+$/, '');
  const bytes = new Uint8Array(Math.floor((zeichen.length * 6) / 8));
  let puffer = 0;
  let bits = 0;
  let ziel = 0;
  for (const z of zeichen) {
    puffer = ((puffer << 6) | BASE64.indexOf(z)) & 0xffff;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes[ziel++] = (puffer >> bits) & 0xff;
    }
  }
  return bytes;
}

/** Bytes als eine große Zahl, das erste Byte zählt am meisten (wie `new BigInteger(1, bytes)`). */
export function bytesZuZahl(bytes: Uint8Array): bigint {
  return BigInt(`0x${bytesZuHex(bytes) || '0'}`);
}

/** Umkehrung ohne führende Nullbytes. */
export function zahlZuBytes(zahl: bigint): Uint8Array {
  const hex = zahl.toString(16);
  return zahl === 0n ? new Uint8Array(0) : hexZuBytes(hex.length % 2 ? `0${hex}` : hex);
}
