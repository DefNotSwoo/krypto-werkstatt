/** Einfache Schrift mit 5 x 5 Punkten. Je Zeichen fünf Zeilen, # ist ein Punkt. */
const ZEICHEN: Record<string, string> = {
  A: '.###. #...# ##### #...# #...#',
  B: '####. #...# ####. #...# ####.',
  C: '.#### #.... #.... #.... .####',
  D: '####. #...# #...# #...# ####.',
  E: '##### #.... ####. #.... #####',
  F: '##### #.... ####. #.... #....',
  G: '.#### #.... #..## #...# .####',
  H: '#...# #...# ##### #...# #...#',
  I: '##### ..#.. ..#.. ..#.. #####',
  J: '..### ...#. ...#. #..#. .##..',
  K: '#...# #..#. ###.. #..#. #...#',
  L: '#.... #.... #.... #.... #####',
  M: '#...# ##.## #.#.# #...# #...#',
  N: '#...# ##..# #.#.# #..## #...#',
  O: '.###. #...# #...# #...# .###.',
  P: '####. #...# ####. #.... #....',
  Q: '.###. #...# #.#.# #..#. .##.#',
  R: '####. #...# ####. #..#. #...#',
  S: '.#### #.... .###. ....# ####.',
  T: '##### ..#.. ..#.. ..#.. ..#..',
  U: '#...# #...# #...# #...# .###.',
  V: '#...# #...# #...# .#.#. ..#..',
  W: '#...# #...# #.#.# ##.## #...#',
  X: '#...# .#.#. ..#.. .#.#. #...#',
  Y: '#...# .#.#. ..#.. ..#.. ..#..',
  Z: '##### ...#. ..#.. .#... #####',
  0: '.###. #..## #.#.# ##..# .###.',
  1: '..#.. .##.. ..#.. ..#.. .###.',
  2: '####. ....# .###. #.... #####',
  3: '####. ....# .###. ....# ####.',
  4: '#..#. #..#. ##### ...#. ...#.',
  5: '##### #.... ####. ....# ####.',
  6: '.###. #.... ####. #...# .###.',
  7: '##### ....# ...#. ..#.. ..#..',
  8: '.###. #...# .###. #...# .###.',
  9: '.###. #...# .#### ....# .###.',
  _: '..... ..... ..... ..... #####',
  '{': '..##. ..#.. .#... ..#.. ..##.',
  '}': '.##.. ..#.. ...#. ..#.. .##..',
};

/** Muster ohne Leerzeichen zu Zeichen, zum Zurücklesen. */
export const MUSTER: Record<string, string> = Object.fromEntries(
  Object.entries(ZEICHEN).map(([z, m]) => [m.replaceAll(' ', ''), z]),
);

/** Malt Textzeilen mit einem Punkt Rand. true ist ein gesetzter Punkt. */
export function malen(zeilen: string[]): boolean[][] {
  const breite = Math.max(...zeilen.map((z) => z.length)) * 6 + 1;
  const bild = Array.from({ length: zeilen.length * 6 + 1 }, () => new Array<boolean>(breite).fill(false));
  zeilen.forEach((zeile, r) =>
    [...zeile].forEach((zeichen, s) =>
      ZEICHEN[zeichen].split(' ').forEach((reihe, y) =>
        [...reihe].forEach((punkt, x) => {
          bild[1 + 6 * r + y][1 + 6 * s + x] = punkt === '#';
        }),
      ),
    ),
  );
  return bild;
}

/** Gegenstück zu malen. Unbekannte Muster, auch leere, werden übersprungen. */
export function ablesen(bild: boolean[][]): string {
  let text = '';
  for (let r = 1; r + 5 <= bild.length; r += 6) {
    for (let s = 1; s + 5 <= bild[r].length; s += 6) {
      const muster = bild.slice(r, r + 5).map((z) => z.slice(s, s + 5).map((p) => (p ? '#' : '.')).join('')).join('');
      text += MUSTER[muster] ?? '';
    }
  }
  return text;
}
