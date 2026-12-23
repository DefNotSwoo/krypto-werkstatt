import { pruefeKategorie } from './pruefung';

// Die Aufgaben zu Diffie-Hellman haben eigene Dateien und laufen gleichzeitig.
const EIGENE_DATEI = ['kleine-gruppe', 'mitm'];
pruefeKategorie('protokolle', (id) => !EIGENE_DATEI.includes(id));
