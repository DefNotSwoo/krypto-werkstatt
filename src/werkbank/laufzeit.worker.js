// Läuft im Web Worker vor dem Code aus dem Editor. ausfuehren.ts lädt diese
// Datei als Text und hängt den Nutzercode an. Hier gibt es deshalb kein import.
self.werkstatt = (() => {
  const senden = self.postMessage.bind(self);
  const MAX_ZEILEN = 1000;
  const MAX_ZEICHEN = 20000;
  let zeilen = 0;

  function alsText(wert) {
    if (typeof wert === 'string') return wert;
    if (typeof wert === 'bigint') return `${wert}n`;
    if (wert instanceof Error) return `${wert.name}: ${wert.message}`;
    if (typeof wert !== 'object' || wert === null) return String(wert);
    if (ArrayBuffer.isView(wert) || wert instanceof Set) return `${wert.constructor.name} ${alsText([...wert])}`;
    if (wert instanceof Map) return `Map ${alsText([...wert])}`;
    try {
      return JSON.stringify(wert, (_, v) => (typeof v === 'bigint' ? `${v}n` : v)) ?? String(wert);
    } catch {
      return String(wert); // zum Beispiel ein Objekt, das sich selbst enthält
    }
  }

  const kuerzen = (text) => (text.length > MAX_ZEICHEN ? `${text.slice(0, MAX_ZEICHEN)} … (gekürzt)` : text);

  // Ohne Obergrenze würde eine Endlosschleife mit console.log die Seite fluten.
  const schreiber = (art) => (...werte) => {
    zeilen++;
    if (zeilen <= MAX_ZEILEN) senden({ art, text: kuerzen(werte.map(alsText).join(' ')) });
    else if (zeilen === MAX_ZEILEN + 1) senden({ art: 'fehler', text: `Mehr als ${MAX_ZEILEN} Zeilen. Weitere Ausgaben werden nicht gezeigt.` });
  };
  console.log = console.info = console.debug = schreiber('ausgabe');
  console.warn = console.error = schreiber('fehler');

  const scheitern = (e) => {
    // Im Stapel steht pro Aufruf "Datei:Zeile:Spalte", die erste Stelle ist die innerste.
    const stellen = [...String(e?.stack ?? '').matchAll(/:(\d+):\d+\)?$/gm)].map((t) => Number(t[1]));
    senden({ art: 'gescheitert', text: kuerzen(alsText(e)), stellen });
  };
  self.addEventListener('unhandledrejection', (e) => scheitern(e.reason));

  return {
    async starten(material, programm) {
      self.material = material;
      try {
        const wert = await programm();
        senden({ art: 'fertig', wert: wert === undefined ? null : kuerzen(alsText(wert)) });
      } catch (e) {
        scheitern(e);
      }
    },
  };
})();
