import { useEffect, useRef, useState } from 'react';
import { AUFGABEN, findeAufgabe } from '../aufgaben/register';
import { typErgebnis } from '../fortschritt/modell';
import { useFortschritt } from '../fortschritt/speicher';
import { Werkbank } from '../werkbank/Werkbank';
import { AufgabenSeite } from './AufgabenSeite';
import { FortschrittSeite } from './FortschrittSeite';
import { Karte } from './Karte';
import { routeLesen } from './route';
import { sammlungFinden, SammlungSeite, StudiumSeite, ThemaSeite } from './Theorie';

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
  const sammlung = route.seite === 'theorie' ? sammlungFinden(route.ort) : undefined;
  const themaId = route.seite === 'theorie' ? route.thema : null;
  const thema = sammlung?.themen.find((t) => t.id === themaId);
  const gefunden =
    route.seite === 'aufgabe' ? !!aufgabe : route.seite === 'theorie' ? !!sammlung && (!!thema || !themaId) : route.seite !== 'unbekannt';

  // Nach einem Seitenwechsel beginnt die Tastatur wieder oben im Inhalt.
  const inhalt = useRef<HTMLElement>(null);
  const ort = route.seite === 'aufgabe' ? route.id : route.seite === 'theorie' ? `${sammlung?.link}/${themaId}` : route.seite;
  const letzterOrt = useRef(ort);
  useEffect(() => {
    if (letzterOrt.current === ort) return;
    letzterOrt.current = ort;
    window.scrollTo(0, 0);
    inhalt.current?.focus({ preventScroll: true });
  }, [ort]);

  const seitentitel: Partial<Record<typeof route.seite, string>> = {
    fortschritt: 'Fortschritt',
    werkbank: 'Werkbank',
    studium: 'Mein Studiengang',
  };
  const titel = aufgabe?.titel ?? thema?.titel ?? (gefunden ? sammlung?.titel : 'Seite nicht gefunden') ?? seitentitel[route.seite] ?? null;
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
          <a
            href="#/studium"
            aria-current={
              route.seite === 'studium' ? 'page' : route.seite === 'theorie' && 'woche' in route.ort ? 'true' : undefined
            }
          >
            Mein Studiengang
          </a>
          <a href="#/werkbank" aria-current={route.seite === 'werkbank' ? 'page' : undefined}>
            Werkbank
          </a>
          <a href="#/fortschritt" aria-current={route.seite === 'fortschritt' ? 'page' : undefined}>
            Fortschritt
          </a>
        </nav>
        <p className="kopf-punkte">
          <strong>{punkte}</strong> Punkte
        </p>
      </header>
      {/* Der Name wird vorgelesen, sobald der Fokus nach einem Seitenwechsel hier landet. */}
      <main id="inhalt" ref={inhalt} tabIndex={-1} aria-label={titel ?? 'Aufgaben'}>
        {route.seite === 'karte' && <Karte fortschritt={fortschritt} />}
        {route.seite === 'werkbank' && <Werkbank />}
        {route.seite === 'fortschritt' && <FortschrittSeite fortschritt={fortschritt} />}
        {route.seite === 'aufgabe' && aufgabe && <AufgabenSeite key={aufgabe.id} aufgabe={aufgabe} route={route} />}
        {route.seite === 'studium' && <StudiumSeite fortschritt={fortschritt} />}
        {gefunden && sammlung && !thema && <SammlungSeite sammlung={sammlung} fortschritt={fortschritt} />}
        {sammlung && thema && <ThemaSeite sammlung={sammlung} kopf={thema} fortschritt={fortschritt} />}
        {!gefunden && (
          <div className="schmal">
            <h1>Diese Seite gibt es nicht</h1>
            <p>Vielleicht ist der Link unvollständig.</p>
            <a className="knopf" href="#/">
              Zu den Aufgaben
            </a>
          </div>
        )}
      </main>
      {/* Die Datei entsteht erst beim Bauen, siehe werkzeuge/lizenzen.ts. */}
      {import.meta.env.PROD && (
        <footer className="fuss">
          <a href="./lizenzen.txt">Lizenzen</a>
        </footer>
      )}
    </>
  );
}
