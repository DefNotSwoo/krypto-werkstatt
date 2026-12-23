import type { Zufall } from './zufall';

const ZEIT = [
  'Am Morgen', 'Kurz vor Feierabend', 'Nach der Pause', 'Jeden Dienstag', 'Seit gestern',
  'Heute', 'Bei Regen', 'Zum ersten Mal', 'Ohne Eile', 'Nach langem Suchen', 'Um halb neun',
  'Zwischen zwei Terminen',
];
const VERB = [
  'prüft', 'reinigt', 'repariert', 'zerlegt', 'untersucht', 'verpackt', 'beschriftet', 'vermisst',
  'zeichnet', 'poliert', 'bewundert', 'versteckt',
];
const PERSON = [
  'die Meisterin', 'der Geselle', 'die Uhrmacherin', 'der Lehrling', 'die Buchhalterin',
  'der Nachtwächter', 'die Schlosserin', 'der alte Tischler', 'die neue Kollegin', 'der Hausmeister',
];
const DING = [
  'den rostigen Schraubstock', 'die verstaubte Drehbank', 'das schwere Zahnrad',
  'den kleinen Lötkolben', 'die hölzerne Kiste', 'das alte Messgerät', 'den verbogenen Schlüssel',
  'die silberne Taschenuhr', 'das leere Regal', 'den Bauplan der Maschine',
  'die Kasse mit dem Wechselgeld', 'das Schloss der Hintertür',
];
const ORT = [
  'neben der Werkbank', 'im hinteren Lager', 'unter der Treppe', 'am offenen Fenster',
  'auf dem Dachboden', 'vor der großen Säge', 'im Schein der Lampe', 'zwischen den Regalen',
  'in der stillen Halle', 'hinter dem Vorhang',
];

/** Wörter für Flags und Schlüssel. Änderungen verändern alle alten Aufgaben. */
export const WORT = [
  'AMBOSS', 'BOHRER', 'DRAHT', 'EISEN', 'FEDER', 'FUNKE', 'GEWINDE', 'HAMMER', 'HEBEL', 'HOBEL',
  'KESSEL', 'KETTE', 'KOLBEN', 'KUPFER', 'LAMPE', 'LEITER', 'MAGNET', 'MEISSEL', 'MESSING', 'MUTTER',
  'NAGEL', 'NIETE', 'PINSEL', 'RADNABE', 'RIEGEL', 'SCHRAUBE', 'SPINDEL', 'STEMPEL', 'VENTIL',
  'WAAGE', 'ZANGE', 'ZIRKEL',
];

const gross = (text: string) => text[0].toUpperCase() + text.slice(1);

/** Mehrere deutsche Sätze aus Bausteinen, ohne direkte Wiederholung der Dinge. */
export function saetze(zufall: Zufall, anzahl: number): string {
  const dinge = zufall.mische(DING);
  return Array.from({ length: anzahl }, (_, i) => {
    const ding = dinge[i % dinge.length];
    const [zeit, verb, person, ort] = [ZEIT, VERB, PERSON, ORT].map((l) => zufall.wahl(l));
    return zufall.ganzzahl(0, 1) === 0
      ? `${zeit} ${verb} ${person} ${ding} ${ort}.`
      : `${gross(person)} ${verb} ${ding} ${ort}.`;
  }).join(' ');
}

/** Zwei verschiedene Wörter aus der Werkstatt, nur A bis Z. */
export function wortpaar(zufall: Zufall): [string, string] {
  const [a, b] = zufall.mische(WORT);
  return [a, b];
}

/** Flag wie KW{HAMMER_FUNKE_47}. */
export function neueFlag(zufall: Zufall): string {
  const [a, b] = wortpaar(zufall);
  return `KW{${a}_${b}_${zufall.ganzzahl(10, 99)}}`;
}

const UMLAUT: Record<string, string> = {
  ä: 'ae', ö: 'oe', ü: 'ue', Ä: 'Ae', Ö: 'Oe', Ü: 'Ue', ß: 'ss',
};

export function ohneUmlaute(text: string): string {
  return text.replace(/[äöüÄÖÜß]/g, (z) => UMLAUT[z]);
}

/** Nur Großbuchstaben A bis Z, wie in alten Funksprüchen. */
export function nurBuchstaben(text: string): string {
  return ohneUmlaute(text).toUpperCase().replace(/[^A-Z]/g, '');
}

/** Teilt Text in Gruppen, z. B. "ABCDE FGHIJ". */
export function inGruppen(text: string, laenge = 5): string {
  return (text.match(new RegExp(`.{1,${laenge}}`, 'g')) ?? []).join(' ');
}

/** Ein Wort aus der Werkstatt mit einer Länge von min bis max. */
export function werkstattwort(zufall: Zufall, min: number, max: number): string {
  return zufall.wahl(WORT.filter((w) => w.length >= min && w.length <= max));
}

/** Teilt lange Texte in Fünfergruppen mit acht Gruppen je Zeile. */
export function alsFunkspruch(text: string): string {
  return (text.match(/.{1,40}/g) ?? []).map((zeile) => inGruppen(zeile)).join('\n');
}

/**
 * Codewort, dessen Buchstaben alle auch im übrigen Text vorkommen. Sonst wäre
 * bei einer Substitution ein Buchstabe des Codeworts nur geraten.
 */
export function codewortZu(zufall: Zufall, text: string, mindestens: number): string {
  const oft = (z: string) => text.split(z).length - 1;
  let codewort = wortpaar(zufall).join('');
  for (let i = 0; i < 500 && [...codewort].some((z) => oft(z) < mindestens); i++) {
    codewort = wortpaar(zufall).join('');
  }
  return codewort;
}
