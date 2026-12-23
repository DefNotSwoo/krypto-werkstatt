import { useEffect, useRef, useState } from 'react';
import { AUFGABEN, findeAufgabe } from '../aufgaben/register';
import { typErgebnis } from '../fortschritt/modell';
import { useFortschritt } from '../fortschritt/speicher';
import { AufgabenSeite } from './AufgabenSeite';
import { FortschrittSeite } from './FortschrittSeite';
import { Karte } from './Karte';
import { routeLesen } from './route';

function useRoute() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const neu = () => setHash(location.hash);
    window.addEventListener('hashchange', neu);
    return () => window.removeEventListener('hashchange', neu);
  }, []);
  return routeLesen(hash);
}

export function App() {
  const route = useRoute();
  const fortschritt = useFortschritt();
  const punkte = AUFGABEN.reduce((s, a) => s + typErgebnis(fortschritt, a.id).punkte, 0);
  const aufgabe = route.seite === 'aufgabe' ? findeAufgabe(route.id) : undefined;

  // Nach einem Seitenwechsel beginnt die Tastatur wieder oben im Inhalt.
  const inhalt = useRef<HTMLElement>(null);
  const ort = route.seite === 'aufgabe' ? route.id : route.seite;
  const letzterOrt = useRef(ort);
  useEffect(() => {
    if (letzterOrt.current === ort) return;
    letzterOrt.current = ort;
    window.scrollTo(0, 0);
    inhalt.current?.focus({ preventScroll: true });
  }, [ort]);

  const titel = aufgabe?.titel ?? (route.seite === 'fortschritt' ? 'Fortschritt' : null);
  useEffect(() => {
    document.title = titel ? `${titel} · Krypto-Werkstatt` : 'Krypto-Werkstatt';
  }, [titel]);

  return (
    <>
      <a
        className="sprungmarke"
        href="#inhalt"
        onClick={(e) => {
          e.preventDefault();
          inhalt.current?.focus();
        }}
      >
        Zum Inhalt
      </a>
      <header className="kopf">
        <a className="marke" href="#/">
          <img src="./werkstatt.svg" alt="" width="34" height="34" />
          Krypto-Werkstatt
        </a>
        <nav aria-label="Hauptmenü">
          <a href="#/" aria-current={route.seite === 'karte' ? 'page' : undefined}>
            Aufgaben
          </a>
          <a href="#/fortschritt" aria-current={route.seite === 'fortschritt' ? 'page' : undefined}>
            Fortschritt
          </a>
        </nav>
        <p className="kopf-punkte">
          <strong>{punkte}</strong> Punkte
        </p>
      </header>
      <main ref={inhalt} tabIndex={-1}>
        {route.seite === 'karte' && <Karte fortschritt={fortschritt} />}
        {route.seite === 'fortschritt' && <FortschrittSeite fortschritt={fortschritt} />}
        {route.seite === 'aufgabe' && aufgabe && <AufgabenSeite key={aufgabe.id} aufgabe={aufgabe} route={route} />}
        {(route.seite === 'unbekannt' || (route.seite === 'aufgabe' && !aufgabe)) && (
          <div className="schmal">
            <h1>Diese Seite gibt es nicht</h1>
            <p>Vielleicht ist der Link unvollständig.</p>
            <a className="knopf" href="#/">
              Zu den Aufgaben
            </a>
          </div>
        )}
      </main>
    </>
  );
}
