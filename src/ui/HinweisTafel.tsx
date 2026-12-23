import { useEffect, useRef, useState } from 'react';
import type { Hinweise } from '../aufgaben/typen';
import { HINWEIS_NAMEN, hinweisOeffnen, kostenNaechsterHinweis, punkteNachHinweisen } from '../fortschritt/modell';
import type { Stand } from '../fortschritt/modell';
import { standAendern } from '../fortschritt/speicher';
import { Bloecke } from './Bloecke';

interface Props {
  schluessel: string;
  hinweise: Hinweise;
  stand: Stand;
  basis: number;
}

export function HinweisTafel({ schluessel, hinweise, stand, basis }: Props) {
  const [rueckfrage, setRueckfrage] = useState(false);
  const liste = useRef<HTMLOListElement>(null);
  const fokusZiel = useRef<'summary' | '.hinweis-knopf' | null>(null);

  // Der angeklickte Knopf verschwindet, deshalb wandert der Fokus nach dem
  // Zeichnen weiter: zum neuen Hinweis oder zurück zum Knopf.
  useEffect(() => {
    if (!fokusZiel.current) return;
    const treffer = liste.current?.querySelectorAll<HTMLElement>(fokusZiel.current);
    fokusZiel.current = null;
    treffer?.[treffer.length - 1]?.focus();
  }, [stand.hinweise, rueckfrage]);

  const oeffnen = () => {
    fokusZiel.current = 'summary';
    setRueckfrage(false);
    standAendern(schluessel, hinweisOeffnen);
  };
  const abbrechen = () => {
    fokusZiel.current = '.hinweis-knopf';
    setRueckfrage(false);
  };

  return (
    <section className="tafel" aria-labelledby="hinweise-titel" id="hinweise">
      <h2 id="hinweise-titel" tabIndex={-1}>
        Hinweise
      </h2>
      <ol className="hinweise" ref={liste}>
        {HINWEIS_NAMEN.map((name, i) => {
          const kosten = stand.geloest ? 'kostenlos' : `−${kostenNaechsterHinweis(basis, i)} Punkte`;
          if (i < stand.hinweise) {
            return (
              <li key={name} className="offen">
                <details open>
                  <summary>{name}</summary>
                  <Bloecke bloecke={hinweise[i]} />
                </details>
              </li>
            );
          }
          if (i > stand.hinweise) {
            return (
              <li key={name} className="zu">
                <span>{name}</span>
                <span>{kosten}</span>
              </li>
            );
          }
          // Die Lösung verrät die Flag, deshalb fragt nur sie noch einmal nach.
          if (i === 3 && rueckfrage) {
            return (
              <li key={name} className="rueckfrage">
                <p>
                  Das zeigt auch die Flag. Es bleiben {punkteNachHinweisen(basis, 4)} von {basis} Punkten.
                </p>
                <div className="knopfreihe">
                  <button type="button" className="knopf klein" autoFocus onClick={abbrechen}>
                    Abbrechen
                  </button>
                  <button type="button" className="knopf klein haupt" onClick={oeffnen}>
                    Lösung zeigen
                  </button>
                </div>
              </li>
            );
          }
          return (
            <li key={name}>
              <button
                type="button"
                className="hinweis-knopf"
                onClick={i === 3 && !stand.geloest ? () => setRueckfrage(true) : oeffnen}
              >
                <span>{name} zeigen</span>
                <span>{kosten}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
