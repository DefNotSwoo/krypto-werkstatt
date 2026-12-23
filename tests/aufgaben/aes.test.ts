import { pruefeKategorie } from './pruefung';

// Das Padding-Orakel braucht viele Anfragen und läuft in aes-padding.test.ts.
pruefeKategorie('aes', (id) => id !== 'padding-orakel');
