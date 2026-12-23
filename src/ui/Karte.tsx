import { KATEGORIEN } from '../aufgaben/kategorien';
import { AUFGABEN } from '../aufgaben/register';
import { STUFEN } from '../aufgaben/typen';
import type { Aufgabe } from '../aufgaben/typen';
import { typErgebnis } from '../fortschritt/modell';
import type { Fortschritt } from '../fortschritt/modell';
import { ZufallsWahl } from './ZufallsWahl';

/** Welche Stufen eines Aufgabentyps sind schon gelöst? */
function geloesteStufen(fortschritt: Fortschritt, id: string): Set<string> {
  return new Set(
    Object.entries(fortschritt.varianten)
      .filter(([schluessel, stand]) => schluessel.startsWith(`${id}|`) && stand.geloest)
      .map(([schluessel]) => schluessel.split('|')[2]),
  );
}

function Werkzeug({ aufgabe, fortschritt, naechste }: { aufgabe: Aufgabe; fortschritt: Fortschritt; naechste: boolean }) {
  const { punkte, geloest } = typErgebnis(fortschritt, aufgabe.id);
  const stufen = geloesteStufen(fortschritt, aufgabe.id);
  return (
    <li>
      <a className={`werkzeug${geloest ? ' geloest' : ''}`} href={`#/aufgabe/${aufgabe.id}`}>
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d={aufgabe.symbol} fillRule="evenodd" />
        </svg>
        <span className="werkzeug-text">
          <strong>{aufgabe.titel}</strong>
          <span>{aufgabe.kurz}</span>
          <span className="stufen">
            {STUFEN.map((s) => (
              <span key={s} className={stufen.has(s) ? 'fertig' : undefined}>
                {stufen.has(s) ? '✓ ' : ''}
                {s}
                {stufen.has(s) && <span className="nur-vorlesen"> gelöst</span>}
              </span>
            ))}
          </span>
          <span className="werkzeug-fuss">
            {geloest ? `${punkte} Punkte geholt` : naechste ? 'Empfohlen als Nächstes' : `bis ${aufgabe.punkte.schwer} Punkte`}
          </span>
        </span>
      </a>
    </li>
  );
}

export function Karte({ fortschritt }: { fortschritt: Fortschritt }) {
  const offen = AUFGABEN.filter((a) => typErgebnis(fortschritt, a.id).geloest === 0);
  const naechste = offen[0];
  const fertig = AUFGABEN.length - offen.length;

  return (
    <>
      <div className="karte-kopf">
        <div>
          <h1>Werkzeugwand</h1>
          <p>
            Hier knackst du Verschlüsselung, die falsch gebaut oder falsch benutzt wurde. Jede gelöste Aufgabe hängt ein
            Werkzeug an seinen Platz. Alle Aufgaben sind offen, die Reihenfolge ist nur eine Empfehlung.
          </p>
        </div>
        <div className="karte-stand">
          <p>
            <strong>
              {fertig} von {AUFGABEN.length}
            </strong>{' '}
            Aufgabentypen gelöst
          </p>
          <progress value={fertig} max={AUFGABEN.length} aria-label="Gelöste Aufgabentypen" />
          {naechste && (
            <a className="knopf haupt" href={`#/aufgabe/${naechste.id}`}>
              Weiter mit „{naechste.titel}“
            </a>
          )}
        </div>
      </div>

      <ZufallsWahl />

      <div className="wand">
        {KATEGORIEN.map((k) => (
          <section key={k.id} aria-labelledby={`kat-${k.id}`}>
            <div className="schild">
              <h2 id={`kat-${k.id}`}>{k.titel}</h2>
              <p>{k.beschreibung}</p>
            </div>
            <ul className="haken">
              {AUFGABEN.filter((a) => a.kategorie === k.id).map((a) => (
                <Werkzeug key={a.id} aufgabe={a} fortschritt={fortschritt} naechste={a === naechste} />
              ))}
              {k.geplant.map((titel) => (
                <li key={titel} className="leer">
                  {titel}
                  <span>noch im Bau</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
