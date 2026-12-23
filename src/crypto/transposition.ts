/**
 * Spaltentransposition: zeilenweise in eine Tabelle schreiben, spaltenweise
 * auslesen. `reihenfolge[i]` sagt, welche Spalte (ab 0) als i-te gelesen wird.
 */
export function transponiere(text: string, reihenfolge: readonly number[]): string {
  const breite = reihenfolge.length;
  return reihenfolge
    .map((spalte) => {
      let inhalt = '';
      for (let i = spalte; i < text.length; i += breite) inhalt += text[i];
      return inhalt;
    })
    .join('');
}

/**
 * Umkehrung. Geht die Länge nicht auf, ist die letzte Zeile unvollständig:
 * Die ersten (Länge mod Breite) Spalten sind dann um ein Zeichen länger.
 */
export function transponiereZurueck(geheim: string, reihenfolge: readonly number[]): string {
  const breite = reihenfolge.length;
  const klar = new Array<string>(geheim.length);
  let gelesen = 0;
  for (const spalte of reihenfolge) {
    for (let i = spalte; i < geheim.length; i += breite) klar[i] = geheim[gelesen++];
  }
  return klar.join('');
}
