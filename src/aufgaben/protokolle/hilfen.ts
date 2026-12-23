/** SHA-256 zum Mitnehmen für die Lösungscodes, auch ab einem fremden Zustand. */
export const JS_SHA = `
// SHA-256. Die Konstanten sind Nachkommastellen von Wurzeln der ersten Primzahlen.
const prim = [];
for (let n = 2; prim.length < 64; n++) if (prim.every((p) => n % p)) prim.push(n);
const bruch = (x) => ((x % 1) * 2 ** 32) | 0;
const K = prim.map((p) => bruch(Math.cbrt(p)));
const START = prim.slice(0, 8).map((p) => bruch(Math.sqrt(p)));

// Was SHA-256 an eine Nachricht dieser Länge anhängt: 80, Nullen, Länge in Bit.
function padding(laenge) {
  const f = Array(Math.ceil((laenge + 9) / 64) * 64 - laenge).fill(0);
  f[0] = 0x80;
  for (let i = 0, bits = laenge * 8; i < 4; i++, bits >>>= 8) f[f.length - 1 - i] = bits & 255;
  return f;
}

// Mit zustand und bisher lässt sich an einem fertigen Hash weiterrechnen.
function sha256(bytes, zustand = START, bisher = 0) {
  const m = [...bytes, ...padding(bisher + bytes.length)];
  let h = [...zustand];
  const rot = (x, n) => (x >>> n) | (x << (32 - n));
  for (let ab = 0; ab < m.length; ab += 64) {
    const w = [];
    let [a, b, c, d, e, f, g, k] = h;
    for (let i = 0; i < 64; i++) {
      if (i < 16) w[i] = (m[ab + 4 * i] << 24) | (m[ab + 4 * i + 1] << 16) | (m[ab + 4 * i + 2] << 8) | m[ab + 4 * i + 3];
      else {
        const [x, y] = [w[i - 15], w[i - 2]];
        w[i] = (w[i - 16] + (rot(x, 7) ^ rot(x, 18) ^ (x >>> 3)) + w[i - 7] + (rot(y, 17) ^ rot(y, 19) ^ (y >>> 10))) | 0;
      }
      const t = (k + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const u = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      k = g; g = f; f = e; e = (d + t) | 0;
      d = c; c = b; b = a; a = (t + u) | 0;
    }
    h = [a, b, c, d, e, f, g, k].map((x, i) => (x + h[i]) | 0);
  }
  return h; // acht Zahlen mit je 32 Bit
}
const alsHex = (h) => h.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
const ausText = (t) => [...t].map((z) => z.charCodeAt(0));
`;

/** Derselbe Schlüsselstrom wie kanal() in src/crypto/dh.ts. Braucht JS_SHA. */
export const JS_KANAL = `
// Ver- und Entschlüsseln: XOR mit SHA-256 von "s:nr:0", "s:nr:1" ...
function kanal(s, nr, bytes) {
  let strom = '';
  for (let i = 0; 32 * i < bytes.length; i++) strom += alsHex(sha256(ausText(s + ':' + nr + ':' + i)));
  return bytes.map((b, i) => b ^ parseInt(strom.slice(2 * i, 2 * i + 2), 16));
}
const zuBytes = (hex) => hex.match(/../g).map((h) => parseInt(h, 16));
const zuHex = (bytes) => bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
const alsText = (bytes) => bytes.map((b) => String.fromCharCode(b)).join('');
`;

/** Das Verfahren aus kanal() als Java-Quelltext für das Material. */
export const KANAL_JAVA = `import java.io.ByteArrayOutputStream;
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/** Verschlüsselt mit einem gemeinsamen Geheimnis s aus Diffie-Hellman. */
public class Kanal {
    // Ver- und Entschlüsseln sind dieselbe Rechnung. nr zählt die Nachrichten ab 1.
    static byte[] kanal(BigInteger s, int nr, byte[] daten) throws Exception {
        MessageDigest sha = MessageDigest.getInstance("SHA-256");
        ByteArrayOutputStream strom = new ByteArrayOutputStream();
        for (int i = 0; strom.size() < daten.length; i++) {
            // s wird dezimal geschrieben, zum Beispiel "12345:1:0".
            strom.write(sha.digest((s + ":" + nr + ":" + i).getBytes(StandardCharsets.UTF_8)));
        }
        byte[] schluessel = strom.toByteArray();
        byte[] ergebnis = new byte[daten.length];
        for (int i = 0; i < daten.length; i++) {
            ergebnis[i] = (byte) (daten[i] ^ schluessel[i]);
        }
        return ergebnis;
    }
}`;
