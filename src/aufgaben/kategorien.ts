import type { KategorieId } from './typen';

export interface Kategorie {
  id: KategorieId;
  titel: string;
  beschreibung: string;
  /** Noch nicht gebaute Aufgaben, auf der Karte als leere Haken zu sehen. */
  geplant: string[];
}

export const KATEGORIEN: Kategorie[] = [
  {
    id: 'klassisch',
    titel: 'Klassisch',
    beschreibung: 'Verfahren von Hand, geknackt mit Zählen und Probieren.',
    geplant: ['Substitution', 'Vigenère', 'Spaltentransposition'],
  },
  {
    id: 'xor',
    titel: 'XOR und Zufall',
    beschreibung: 'Schlüssel, die zu kurz, doppelt benutzt oder vorhersagbar sind.',
    geplant: ['Wiederholter Schlüssel', 'Zweimal benutztes One-Time-Pad', 'Vorhersagbarer Zufall'],
  },
  {
    id: 'aes',
    titel: 'AES falsch benutzt',
    beschreibung: 'Die Chiffre hält. Der Betrieb drumherum nicht.',
    geplant: ['ECB erkennen', 'ECB auslesen', 'CBC-Bitflipping', 'Padding-Orakel'],
  },
  {
    id: 'rsa',
    titel: 'RSA falsch benutzt',
    beschreibung: 'Schlechte Primzahlen und fehlendes Padding.',
    geplant: ['Kleines n', 'Zu nahe Primzahlen', 'e = 3 ohne Padding', 'Gemeinsamer Modulus'],
  },
  {
    id: 'protokolle',
    titel: 'Hashes und Protokolle',
    beschreibung: 'Gute Bausteine, falsch zusammengesetzt.',
    geplant: ['Wortliste und Salt', 'Length Extension', 'Diffie-Hellman, kleine Gruppe', 'Man-in-the-Middle'],
  },
  {
    id: 'finale',
    titel: 'Finale',
    beschreibung: 'Mehrere Schwachstellen nacheinander.',
    geplant: ['Das Meisterstück'],
  },
];
