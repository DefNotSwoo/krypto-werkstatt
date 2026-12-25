import type { KategorieId } from '../aufgaben/typen';

/** Eckdaten eines Themas. Der lange Text liegt in themen/<id>.ts und lädt erst beim Öffnen. */
export interface ThemaKopf {
  id: string;
  titel: string;
  kurz: string;
  /** Aufgaben, in denen man das Thema anwendet. */
  aufgaben: string[];
}

export const THEMEN: ThemaKopf[] = [
  {
    id: 'sicherheitsziele',
    titel: 'Sicherheitsziele',
    kurz: 'Was genau soll geschützt werden, und wovor?',
    aufgaben: [],
  },
  {
    id: 'angreifer',
    titel: 'Angreifer und Kerckhoffs',
    kurz: 'Was die Gegenseite weiß und kann, und warum nur der Schlüssel geheim sein darf.',
    aufgaben: [],
  },
  {
    id: 'verschluesselung',
    titel: 'Symmetrisch, asymmetrisch, hybrid',
    kurz: 'Ein gemeinsamer Schlüssel, ein Schlüsselpaar und die Mischung aus beidem.',
    aufgaben: [],
  },
  {
    id: 'caesar',
    titel: 'Caesar',
    kurz: 'Buchstaben als Zahlen und Rechnen mit Rest.',
    aufgaben: ['caesar'],
  },
  {
    id: 'substitution',
    titel: 'Substitution und Häufigkeiten',
    kurz: 'Warum 26! Schlüssel nicht vor Statistik schützen.',
    aufgaben: ['substitution'],
  },
  {
    id: 'vigenere',
    titel: 'Vigenère und One-Time-Pad',
    kurz: 'Viele Verschiebungen reihum, und wann daraus perfekte Sicherheit wird.',
    aufgaben: ['vigenere'],
  },
  {
    id: 'transposition',
    titel: 'Transposition',
    kurz: 'Die Buchstaben bleiben gleich, nur ihre Plätze nicht.',
    aufgaben: ['transposition'],
  },
  {
    id: 'xor',
    titel: 'XOR und Schlüsselstrom',
    kurz: 'Eine Rechnung, die sich selbst rückgängig macht.',
    aufgaben: ['ein-byte-xor'],
  },
  {
    id: 'wiederholter-schluessel',
    titel: 'Wiederholter Schlüssel',
    kurz: 'Was ein kurzer Schlüssel verrät, und wie man Ähnlichkeit misst.',
    aufgaben: ['wiederholter-xor'],
  },
  {
    id: 'one-time-pad',
    titel: 'One-Time-Pad',
    kurz: 'Beweisbar sicher, solange alle Bedingungen stimmen.',
    aufgaben: ['doppelter-block'],
  },
  {
    id: 'zufall',
    titel: 'Zufall aus dem Rechner',
    kurz: 'Warum gut aussehende Zufallszahlen nicht reichen.',
    aufgaben: ['losautomat'],
  },
  {
    id: 'aes',
    titel: 'AES als Baustein',
    kurz: 'Was in einem Block passiert, und was AES allein nicht kann.',
    aufgaben: [],
  },
  {
    id: 'ecb',
    titel: 'ECB',
    kurz: 'Jeder Block für sich, mit sichtbaren Folgen.',
    aufgaben: ['ecb-erkennen', 'ecb-auslesen'],
  },
  {
    id: 'cbc',
    titel: 'CBC, IV und Padding',
    kurz: 'Verkettete Blöcke mit zufälligem Anfang.',
    aufgaben: ['cbc-bitflipping', 'padding-orakel'],
  },
  {
    id: 'ctr-gcm',
    titel: 'CTR, GCM und Echtheit',
    kurz: 'AES als Schlüsselstrom, dazu ein Siegel gegen Veränderung.',
    aufgaben: [],
  },
  {
    id: 'modulo',
    titel: 'Rechnen modulo n',
    kurz: 'Reste, ggT, Inverses und schnelles Potenzieren.',
    aufgaben: [],
  },
  {
    id: 'rsa',
    titel: 'RSA',
    kurz: 'Zwei Primzahlen, ein öffentlicher und ein privater Schlüssel.',
    aufgaben: ['kleines-n'],
  },
  {
    id: 'primzahlen',
    titel: 'Primzahlen wählen',
    kurz: 'Groß, unabhängig und wirklich zufällig, sonst zerfällt der Schlüssel.',
    aufgaben: ['kleines-n', 'fermat'],
  },
  {
    id: 'rsa-padding',
    titel: 'Padding und Restsatz',
    kurz: 'Warum man Nachrichten nie nackt in RSA steckt.',
    aufgaben: ['kleiner-exponent', 'gemeinsamer-modulus'],
  },
  {
    id: 'hashfunktionen',
    titel: 'Hashfunktionen',
    kurz: 'Fingerabdrücke für Daten, und wie schwer Treffer zu finden sind.',
    aufgaben: [],
  },
  {
    id: 'passwoerter',
    titel: 'Passwörter speichern',
    kurz: 'Warum ein Hash allein nicht reicht.',
    aufgaben: ['wortliste'],
  },
  {
    id: 'mac',
    titel: 'MAC und HMAC',
    kurz: 'Ein Fingerabdruck, den nur Eingeweihte berechnen können.',
    aufgaben: ['length-extension'],
  },
  {
    id: 'gruppen',
    titel: 'Gruppen und Generatoren',
    kurz: 'Die Rechenwelt hinter Diffie-Hellman und RSA.',
    aufgaben: [],
  },
  {
    id: 'diffie-hellman',
    titel: 'Diffie-Hellman',
    kurz: 'Ein gemeinsames Geheimnis über eine abgehörte Leitung.',
    aufgaben: ['kleine-gruppe'],
  },
  {
    id: 'echtheit',
    titel: 'Echtheit und Wiederholung',
    kurz: 'Mit wem spreche ich, und ist die Nachricht frisch?',
    aufgaben: ['mitm'],
  },
  {
    id: 'checkliste',
    titel: 'Was prüfe ich zuerst?',
    kurz: 'Eine Checkliste quer durch alle Kategorien.',
    aufgaben: ['meisterstueck'],
  },
  {
    id: 'gemeinsam-rechnen',
    titel: 'Gemeinsam rechnen',
    kurz: 'Ein Ergebnis erfahren, ohne die eigene Eingabe zu nennen.',
    aufgaben: [],
  },
  {
    id: 'geheimnisteilung',
    titel: 'Geheimnisse aufteilen',
    kurz: 'Zwei Anteile, die einzeln nichts verraten, und was man damit rechnen kann.',
    aufgaben: [],
  },
  {
    id: 'gmw',
    titel: 'Oblivious Transfer und GMW',
    kurz: 'Der Trick für das UND, und damit für jede Rechnung.',
    aufgaben: [],
  },
  {
    id: 'k-anonymitaet',
    titel: 'k-Anonymität',
    kurz: 'In der Gruppe verschwinden, und wann das nicht reicht.',
    aufgaben: [],
  },
  {
    id: 'verrauschte-antworten',
    titel: 'Verrauschte Antworten',
    kurz: 'Statistik herausgeben, ohne Einzelne zu verraten.',
    aufgaben: [],
  },
  {
    id: 'anonyme-kommunikation',
    titel: 'Metadaten und Tor',
    kurz: 'Verstecken, wer mit wem spricht.',
    aufgaben: [],
  },
  {
    id: 'zaehlen',
    titel: 'Zählen und Wahrscheinlichkeit',
    kurz: 'Wie viele Möglichkeiten gibt es, und was ist im Durchschnitt zu erwarten?',
    aufgaben: [],
  },
  {
    id: 'entropie',
    titel: 'Information und Entropie',
    kurz: 'Ungewissheit messen, in Bit.',
    aufgaben: ['losautomat'],
  },
  {
    id: 'raten',
    titel: 'Wie lange dauert Raten?',
    kurz: 'Schlimmster Fall, Durchschnitt und die beliebtesten Schlüssel zuerst.',
    aufgaben: ['ein-byte-xor', 'losautomat'],
  },
  {
    id: 'transinformation',
    titel: 'Was ein Hinweis verrät',
    kurz: 'Bedingte Entropie, Transinformation und Seitenkanäle.',
    aufgaben: [],
  },
  {
    id: 'komplexitaet',
    titel: 'Leichte und schwere Probleme',
    kurz: 'Warum „viel zu langsam“ als Schutz genügt.',
    aufgaben: [],
  },
  {
    id: 'perfect-code',
    titel: 'Public Key mit einem Stadtplan',
    kurz: 'Eine Falltür zum Anfassen, und warum sie nicht hält.',
    aufgaben: [],
  },
  {
    id: 'uhr-gruppe',
    titel: 'Die Uhr als Gruppe',
    kurz: 'Zeiten addieren, ohne Winkel auszurechnen.',
    aufgaben: [],
  },
  {
    id: 'elliptische-kurven',
    titel: 'Elliptische Kurven',
    kurz: 'Eine verbogene Uhr, auf der kleine Zahlen genügen.',
    aufgaben: [],
  },
  {
    id: 'ecdsa',
    titel: 'Signieren mit ECDSA',
    kurz: 'Eine Unterschrift, die an einer einzigen Zufallszahl hängt.',
    aufgaben: ['losautomat'],
  },
  {
    id: 'ed25519',
    titel: 'Ed25519',
    kurz: 'Signaturen, bei denen man weniger falsch machen kann.',
    aufgaben: [],
  },
  {
    id: 'korrektheit',
    titel: 'Was heißt korrekt?',
    kurz: 'Spezifikation, Verifikation und Validierung.',
    aufgaben: [],
  },
  {
    id: 'testen',
    titel: 'Testen',
    kurz: 'Wenige Eingaben, die viel verraten.',
    aufgaben: [],
  },
  {
    id: 'temporallogik',
    titel: 'Temporallogik LTL',
    kurz: 'Immer, irgendwann, bis: Aussagen über Abläufe.',
    aufgaben: [],
  },
  {
    id: 'model-checking',
    titel: 'Model Checking',
    kurz: 'Alle Abläufe auf einmal prüfen, und was das beweist.',
    aufgaben: [],
  },
  {
    id: 'diagnose',
    titel: 'Zusatz: Monitore und Diagnose',
    kurz: 'Im Betrieb merken, dass etwas schiefläuft, und das schuldige Teil finden.',
    aufgaben: [],
  },
  {
    id: 'fehlerarten',
    titel: 'Vom Defekt zum Ausfall',
    kurz: 'Drei Begriffe für „Fehler“ und die Badewannenkurve.',
    aufgaben: [],
  },
  {
    id: 'ausfallrate',
    titel: 'Mit Ausfällen rechnen',
    kurz: 'Überleben, mittlere Lebensdauer und Verfügbarkeit.',
    aufgaben: [],
  },
  {
    id: 'redundanz',
    titel: 'Abstimmen mit TMR',
    kurz: 'Drei Module, eine Mehrheit und ein überraschender Haken.',
    aufgaben: [],
  },
  {
    id: 'redundanz-zusatz',
    titel: 'Zusatz: Standby und Duplex',
    kurz: 'Weitere Arten von Reserve aus Übungen und alten Klausuren.',
    aufgaben: [],
  },
  {
    id: 'gefahrenanalyse',
    titel: 'Gefahren einschätzen',
    kurz: 'Fehlerbaum, Ereignisbaum und Sicherheitsstufen.',
    aufgaben: [],
  },
  {
    id: 'zugriffskontrolle',
    titel: 'Wer darf was?',
    kurz: 'Anmelden, Berechtigen und die Zugriffskontrollmatrix.',
    aufgaben: [],
  },
  {
    id: 'unix-rechte',
    titel: 'Rechte unter Unix',
    kurz: 'rwx, Oktalzahlen und warum eine Maske keine Subtraktion ist.',
    aufgaben: [],
  },
  {
    id: 'passwort-regeln',
    titel: 'Passwortregeln heute',
    kurz: 'Länge schlägt Sonderzeichen, und warum ständiges Ändern schadet.',
    aufgaben: ['wortliste'],
  },
  {
    id: 'tls',
    titel: 'Netze und TLS',
    kurz: 'Was beim Schloss-Symbol im Browser passiert.',
    aufgaben: ['ecb-erkennen', 'ecb-auslesen', 'cbc-bitflipping', 'padding-orakel', 'mitm'],
  },
  {
    id: 'schwachstellen',
    titel: 'Schwachstellen und Seitenkanäle',
    kurz: 'Wenn Daten zu Befehlen werden, und Geräte sich verplappern.',
    aufgaben: ['padding-orakel'],
  },
  {
    id: 'vorfaelle',
    titel: 'Vorfälle und Forensik',
    kurz: 'Was tun, wenn es passiert ist?',
    aufgaben: [],
  },
  {
    id: 'usable-security',
    titel: 'Usable Security',
    kurz: 'Sicherheit, die Menschen wirklich benutzen können.',
    aufgaben: [],
  },
];

/** Themen je Kategorie. Eine leere Liste heißt: noch im Bau. */
export const KATEGORIE_THEMEN: Record<KategorieId, string[]> = {
  klassisch: ['caesar', 'substitution', 'vigenere', 'transposition'],
  xor: ['xor', 'wiederholter-schluessel', 'one-time-pad', 'zufall'],
  aes: ['aes', 'ecb', 'cbc', 'ctr-gcm'],
  rsa: ['modulo', 'rsa', 'primzahlen', 'rsa-padding'],
  protokolle: ['hashfunktionen', 'passwoerter', 'mac', 'gruppen', 'diffie-hellman', 'echtheit'],
  finale: ['checkliste'],
};

export interface Woche {
  nr: number;
  titel: string;
  kurz: string;
  /** Eine leere Liste heißt: noch im Bau. */
  themen: string[];
  aufgaben: string[];
}

export const WOCHEN: Woche[] = [
  {
    nr: 1,
    titel: 'Grundlagen und klassische Chiffren',
    kurz: 'Sicherheitsziele, Angreifer, Verschlüsselung und die ersten Verfahren, die man brechen kann.',
    themen: ['sicherheitsziele', 'angreifer', 'verschluesselung', 'caesar', 'substitution', 'vigenere'],
    aufgaben: ['caesar', 'substitution', 'vigenere'],
  },
  {
    nr: 2,
    titel: 'Multiparty Computation',
    kurz: 'Gemeinsam rechnen, ohne die eigenen Eingaben zu verraten.',
    themen: ['gemeinsam-rechnen', 'geheimnisteilung', 'gmw'],
    aufgaben: [],
  },
  {
    nr: 3,
    titel: 'Anonymität und Privatsphäre',
    kurz: 'Warum Namen streichen nicht reicht, und was Metadaten verraten.',
    themen: ['k-anonymitaet', 'verrauschte-antworten', 'anonyme-kommunikation'],
    aufgaben: [],
  },
  {
    nr: 4,
    titel: 'Information und Entropie',
    kurz: 'Ungewissheit in Bit messen.',
    themen: ['zaehlen', 'entropie', 'raten', 'transinformation'],
    aufgaben: ['ein-byte-xor', 'losautomat'],
  },
  {
    nr: 5,
    titel: 'Komplexität und Public Key',
    kurz: 'Vom One-Time-Pad zu schweren Problemen, auf denen Verschlüsselung aufbaut.',
    themen: ['one-time-pad', 'komplexitaet', 'perfect-code'],
    aufgaben: ['doppelter-block', 'wiederholter-xor'],
  },
  {
    nr: 6,
    titel: 'Diffie-Hellman und RSA',
    kurz: 'Gruppen, diskreter Logarithmus und Primzahlen in der Praxis.',
    themen: ['modulo', 'gruppen', 'diffie-hellman', 'rsa', 'primzahlen', 'rsa-padding', 'echtheit'],
    aufgaben: ['kleine-gruppe', 'mitm', 'kleines-n', 'fermat', 'kleiner-exponent', 'gemeinsamer-modulus'],
  },
  {
    nr: 7,
    titel: 'Korrektheit von Software',
    kurz: 'Testen, Verifikation und Temporallogik.',
    themen: ['korrektheit', 'testen', 'temporallogik', 'model-checking', 'diagnose'],
    aufgaben: [],
  },
  {
    nr: 8,
    titel: 'Elliptische Kurven und Signaturen',
    kurz: 'Kleinere Schlüssel, und wie man Nachrichten unterschreibt.',
    themen: ['uhr-gruppe', 'elliptische-kurven', 'ecdsa', 'ed25519'],
    aufgaben: ['losautomat'],
  },
  {
    nr: 9,
    titel: 'Funktionale Sicherheit und Zuverlässigkeit',
    kurz: 'Ausfallraten, Redundanz und Systeme, die trotz Fehlern weiterlaufen.',
    themen: ['fehlerarten', 'ausfallrate', 'redundanz', 'redundanz-zusatz', 'gefahrenanalyse'],
    aufgaben: [],
  },
  {
    nr: 10,
    titel: 'Systemsicherheit und Passwörter',
    kurz: 'Zugriffsrechte, Hashfunktionen und gespeicherte Passwörter.',
    themen: ['zugriffskontrolle', 'unix-rechte', 'hashfunktionen', 'passwoerter', 'passwort-regeln'],
    aufgaben: ['wortliste', 'length-extension'],
  },
];

/**
 * Eigener Stoff zu Themen, die in der Vorlesung wahrscheinlich noch kommen. Sobald
 * eins dran war, wandert seine Kennung von hier in eine neue Woche oben.
 */
export const VORSCHAU = {
  titel: 'Vorschau',
  kurz: 'Themen, die wahrscheinlich noch kommen: Netze, Schwachstellen, Vorfälle und Bedienbarkeit.',
  hinweis: 'Eigene Ergänzung, noch nicht aus der Vorlesung.',
  themen: ['tls', 'schwachstellen', 'vorfaelle', 'usable-security'],
  aufgaben: ['ecb-erkennen', 'ecb-auslesen', 'cbc-bitflipping', 'padding-orakel', 'mitm'],
};

export const findeThema = (id: string): ThemaKopf | undefined => THEMEN.find((t) => t.id === id);

/** Passende Theorie zu einer Aufgabe: das genaue Thema, sonst die Seite der Kategorie. */
export function theorieZu(aufgabe: { id: string; kategorie: KategorieId }): { titel: string; link: string } | null {
  const themen = KATEGORIE_THEMEN[aufgabe.kategorie];
  if (themen.length === 0) return null;
  const thema = themen.map(findeThema).find((t) => t?.aufgaben.includes(aufgabe.id));
  return {
    titel: thema?.titel ?? 'Formeln und Erklärungen',
    link: `#/theorie/${aufgabe.kategorie}${thema ? `/${thema.id}` : ''}`,
  };
}
