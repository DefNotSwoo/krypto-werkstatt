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
];

/** Themen je Kategorie. Eine leere Liste heißt: noch im Bau. */
export const KATEGORIE_THEMEN: Record<KategorieId, string[]> = {
  klassisch: ['caesar', 'substitution', 'vigenere', 'transposition'],
  xor: [],
  aes: [],
  rsa: [],
  protokolle: [],
  finale: [],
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
    themen: [],
    aufgaben: [],
  },
  {
    nr: 3,
    titel: 'Anonymität und Privatsphäre',
    kurz: 'Warum Namen streichen nicht reicht, und was Metadaten verraten.',
    themen: [],
    aufgaben: [],
  },
  {
    nr: 4,
    titel: 'Information und Entropie',
    kurz: 'Ungewissheit in Bit messen.',
    themen: [],
    aufgaben: ['ein-byte-xor', 'losautomat'],
  },
  {
    nr: 5,
    titel: 'Komplexität und Public Key',
    kurz: 'Vom One-Time-Pad zu schweren Problemen, auf denen Verschlüsselung aufbaut.',
    themen: [],
    aufgaben: ['doppelter-block', 'wiederholter-xor'],
  },
  {
    nr: 6,
    titel: 'Diffie-Hellman und RSA',
    kurz: 'Gruppen, diskreter Logarithmus und Primzahlen in der Praxis.',
    themen: [],
    aufgaben: ['kleine-gruppe', 'mitm', 'kleines-n', 'fermat', 'kleiner-exponent', 'gemeinsamer-modulus'],
  },
  {
    nr: 7,
    titel: 'Korrektheit von Software',
    kurz: 'Testen, Verifikation und Temporallogik.',
    themen: [],
    aufgaben: [],
  },
  {
    nr: 8,
    titel: 'Elliptische Kurven und Signaturen',
    kurz: 'Kleinere Schlüssel, und wie man Nachrichten unterschreibt.',
    themen: [],
    aufgaben: ['losautomat'],
  },
  {
    nr: 9,
    titel: 'Funktionale Sicherheit und Zuverlässigkeit',
    kurz: 'Ausfallraten, Redundanz und Systeme, die trotz Fehlern weiterlaufen.',
    themen: [],
    aufgaben: [],
  },
  {
    nr: 10,
    titel: 'Systemsicherheit und Passwörter',
    kurz: 'Zugriffsrechte, Hashfunktionen und gespeicherte Passwörter.',
    themen: [],
    aufgaben: ['wortliste', 'length-extension'],
  },
];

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
