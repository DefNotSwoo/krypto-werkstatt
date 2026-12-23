import { useEffect } from 'react';
import { standAendern } from '../fortschritt/speicher';

const PAUSE_NACH_MS = 60_000;
const SPEICHERN_ALLE = 10;
const EREIGNISSE = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'] as const;

/**
 * Zählt nur Sekunden, in denen der Tab sichtbar ist und in der letzten Minute
 * etwas passiert ist. Gespeichert wird gebündelt, nicht jede Sekunde.
 */
export function useAktiveZeit(schluessel: string, laeuft: boolean): void {
  useEffect(() => {
    if (!laeuft) return;
    let zuletzt = Date.now();
    let offen = 0;

    const aktiv = () => {
      zuletzt = Date.now();
    };
    const sichern = () => {
      if (offen === 0) return;
      const sekunden = offen;
      offen = 0;
      standAendern(schluessel, (s) => ({ ...s, aktiveSekunden: s.aktiveSekunden + sekunden }));
    };
    const takt = setInterval(() => {
      if (document.visibilityState !== 'visible' || Date.now() - zuletzt > PAUSE_NACH_MS) return;
      offen++;
      if (offen >= SPEICHERN_ALLE) sichern();
    }, 1000);

    EREIGNISSE.forEach((e) => window.addEventListener(e, aktiv, { passive: true }));
    window.addEventListener('pagehide', sichern);
    return () => {
      clearInterval(takt);
      EREIGNISSE.forEach((e) => window.removeEventListener(e, aktiv));
      window.removeEventListener('pagehide', sichern);
      sichern();
    };
  }, [schluessel, laeuft]);
}
