/** Bietet Text als Datei an, ganz ohne Server. */
export function herunterladen(datei: string, inhalt: string, typ = 'text/plain'): void {
  const adresse = URL.createObjectURL(new Blob([inhalt], { type: `${typ};charset=utf-8` }));
  const link = document.createElement('a');
  link.href = adresse;
  link.download = datei;
  link.click();
  setTimeout(() => URL.revokeObjectURL(adresse), 10_000);
}
