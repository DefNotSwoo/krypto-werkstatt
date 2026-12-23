import { useSyncExternalStore } from 'react';
import { fortschrittLesen, leererFortschritt, LEERER_STAND } from './modell';
import type { Fortschritt, Stand } from './modell';

const NAME = 'krypto-werkstatt';

let stand: Fortschritt = leererFortschritt();
const beobachter = new Set<() => void>();

function laden(): Fortschritt {
  try {
    const json = localStorage.getItem(NAME);
    if (json === null) return leererFortschritt();
    const gelesen = fortschrittLesen(json);
    if (gelesen) return gelesen;
    // Unlesbares nicht einfach überschreiben, sondern daneben aufheben.
    localStorage.setItem(`${NAME}-defekt`, json);
  } catch {
    // Speicher gesperrt, zum Beispiel im privaten Modus: nur im Arbeitsspeicher.
    return stand;
  }
  return leererFortschritt();
}

stand = laden();

function melden() {
  beobachter.forEach((f) => f());
}

/** Liest vor jeder Änderung neu, damit sich zwei offene Tabs nicht überschreiben. */
export function aendern(f: (alt: Fortschritt) => Fortschritt): void {
  stand = f(laden());
  try {
    localStorage.setItem(NAME, JSON.stringify(stand));
  } catch {
    // Dann gilt der Fortschritt nur bis zum Schließen des Tabs.
  }
  melden();
}

export function standAendern(schluessel: string, f: (alt: Stand) => Stand): void {
  aendern((alt) => ({
    ...alt,
    varianten: { ...alt.varianten, [schluessel]: f(alt.varianten[schluessel] ?? LEERER_STAND) },
  }));
}

export const jetzigerFortschritt = () => stand;

window.addEventListener('storage', (e) => {
  if (e.key === NAME || e.key === null) {
    stand = laden();
    melden();
  }
});

export function useFortschritt(): Fortschritt {
  return useSyncExternalStore((f) => {
    beobachter.add(f);
    return () => beobachter.delete(f);
  }, jetzigerFortschritt);
}
