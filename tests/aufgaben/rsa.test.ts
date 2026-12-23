import { pruefeKategorie } from './pruefung';

// Große Primzahlen kosten Zeit, deshalb hat jede RSA-Aufgabe eine eigene Datei
// und Vitest prüft sie gleichzeitig. Was hier nicht steht, läuft in dieser Datei.
const EIGENE_DATEI = ['fermat', 'kleiner-exponent', 'gemeinsamer-modulus'];
pruefeKategorie('rsa', (id) => !EIGENE_DATEI.includes(id));
