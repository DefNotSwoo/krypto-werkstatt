import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { KATEGORIEN } from '../aufgaben/kategorien';
import { STUFEN } from '../aufgaben/typen';
import type { Aufgabe, Material, Stufe } from '../aufgaben/typen';
import { baueVariante, pruefeFlag } from '../aufgaben/variante';
import type { Variante } from '../aufgaben/variante';
import {
  alsGeloest, HINWEIS_NAMEN, hilfeAblehnen, hilfeAnbieten, kostenNaechsterHinweis, LEERER_STAND, punkteNachHinweisen,
} from '../fortschritt/modell';
import type { Stand } from '../fortschritt/modell';
import { aendern, jetzigerFortschritt, standAendern, useFortschritt } from '../fortschritt/speicher';
import { aufDieWerkbank, inDenEditor } from '../werkbank/ablage';
import { theorieZu } from '../theorie/plan';
import { neuerSeed } from '../zufall/seed';
import { Bloecke } from './Bloecke';
import { herunterladen } from './herunterladen';
import { HinweisTafel } from './HinweisTafel';
import { KopierKnopf } from './KopierKnopf';
import { OrakelTafel } from './OrakelTafel';
import { aufgabenLink } from './route';
import type { Route } from './route';
import { springeZu } from './springeZu';
import { Textkasten } from './Textkasten';
import { useAktiveZeit } from './useAktiveZeit';

type AufgabenRoute = Extract<Route, { seite: 'aufgabe' }>;

/** Link zur zuletzt bearbeiteten Variante, sonst zu einer neuen. */
function linkZurStufe(aufgabe: Aufgabe, stufe: Stufe | null): string {
  const zuletzt = jetzigerFortschritt().aktuell[aufgabe.id];
  const ziel = stufe ?? zuletzt?.stufe ?? 'leicht';
  return aufgabenLink(aufgabe.id, ziel, zuletzt?.seeds[ziel] ?? neuerSeed(), aufgabe.version);
}

export function AufgabenSeite({ aufgabe, route }: { aufgabe: Aufgabe; route: AufgabenRoute }) {
  const { stufe, seed } = route;

  // Ein Link ohne Stufe oder Seed wird zu einer vollständigen Adresse ergänzt.
  useEffect(() => {
    if (!stufe || !seed) {
      location.replace(linkZurStufe(aufgabe, stufe));
      return;
    }
    const alt = jetzigerFortschritt().aktuell[aufgabe.id];
    if (alt?.stufe === stufe && alt.seeds[stufe] === seed) return;
    aendern((f) => ({
      ...f,
      aktuell: { ...f.aktuell, [aufgabe.id]: { stufe, seeds: { ...f.aktuell[aufgabe.id]?.seeds, [stufe]: seed } } },
    }));
  }, [aufgabe, stufe, seed]);

  const variante = useMemo(
    () => (stufe && seed ? baueVariante(aufgabe, stufe, seed) : null),
    [aufgabe, stufe, seed],
  );
  if (!variante) return null;
  const veraltet = route.version !== null && route.version !== aufgabe.version;
  return <VariantenAnsicht aufgabe={aufgabe} variante={variante} veraltet={veraltet} />;
}

function VariantenAnsicht({ aufgabe, variante, veraltet }: { aufgabe: Aufgabe; variante: Variante; veraltet: boolean }) {
  const stand = useFortschritt().varianten[variante.schluessel] ?? LEERER_STAND;
  const basis = aufgabe.punkte[variante.stufe];
  const kategorie = KATEGORIEN.find((k) => k.id === aufgabe.kategorie);
  const befehle = aufgabe.orakel?.(variante.stufe) ?? [];
  const theorie = theorieZu(aufgabe);
  useAktiveZeit(variante.schluessel, !stand.geloest);

  const neueVariante = () => {
    location.hash = aufgabenLink(aufgabe.id, variante.stufe, neuerSeed(), aufgabe.version);
  };

  return (
    <div className="aufgabe">
      <header className="aufgabe-kopf">
        <p className="pfad">
          <a href="#/">Aufgaben</a> / {kategorie?.titel}
        </p>
        <h1>{aufgabe.titel}</h1>
        <div className="aufgabe-daten">
          <fieldset className="stufenwahl">
            <legend className="nur-vorlesen">Schwierigkeit</legend>
            {STUFEN.map((s) => (
              <label key={s}>
                <input
                  type="radio"
                  name="stufe"
                  checked={s === variante.stufe}
                  onChange={() => {
                    location.hash = linkZurStufe(aufgabe, s);
                  }}
                />
                <span>{s}</span>
              </label>
            ))}
          </fieldset>
          <p>
            <strong>{basis}</strong> Punkte
          </p>
          <p>Vorwissen: {aufgabe.vorwissen.join(', ')}</p>
          {theorie && (
            <p>
              Theorie: <a href={theorie.link}>{theorie.titel}</a>
            </p>
          )}
        </div>
      </header>

      {veraltet && (
        <p className="notiz" role="note">
          Dieser Link stammt aus einer älteren Version der Aufgabe. Der Inhalt kann von dem abweichen, was andere gesehen
          haben.
        </p>
      )}

      <div className="aufgabe-raster">
        <div className="aufgabe-text">
          <section aria-label="Geschichte und Ziel">
            <Bloecke bloecke={variante.geschichte} />
            <h2>Ziel</h2>
            <Bloecke bloecke={variante.ziel} />
          </section>
          <section aria-labelledby="material-titel">
            <h2 id="material-titel">Material</h2>
            {variante.material.map((m) => (
              <MaterialAnsicht
                key={m.datei}
                material={m}
                aufgabe={aufgabe}
                variante={variante}
              />
            ))}
          </section>
          {befehle.length > 0 && (
            <OrakelTafel
              key={variante.schluessel}
              ort={{ aufgabe: aufgabe.id, stufe: variante.stufe, seed: variante.seed }}
              befehle={befehle}
              onEditor={() => {
                inDenEditor(lieferung(aufgabe, variante));
                location.hash = '#/werkbank';
                // Die Werkbank erscheint erst nach dem Wechsel der Adresse.
                setTimeout(() => springeZu('skript-titel'), 100);
              }}
            />
          )}
        </div>

        <aside className="aufgabe-seite" aria-label="Lösen">
          <FlagTafel key={variante.schluessel} variante={variante} stand={stand} basis={basis} onNeu={neueVariante} />
          <HinweisTafel
            key={`h-${variante.schluessel}`}
            schluessel={variante.schluessel}
            hinweise={variante.hinweise}
            stand={stand}
            basis={basis}
          />
          <section className="tafel variante" aria-labelledby="variante-titel">
            <h2 id="variante-titel">Variante</h2>
            <p>
              Seed <code aria-live="polite">{variante.seed}</code>
            </p>
            <p className="leise">Mit dem Link lösen andere genau dieselbe Aufgabe.</p>
            <div className="knopfreihe">
              <KopierKnopf text={location.href} was="Link" />
              <button type="button" className="knopf klein" onClick={neueVariante}>
                Neue Variante
              </button>
            </div>
          </section>
        </aside>

        {stand.geloest && <ErklaerungAnsicht variante={variante} />}
      </div>
    </div>
  );
}

/** Was Editor und Orakel über die offene Aufgabe wissen müssen. */
function lieferung(aufgabe: Aufgabe, { material, stufe, seed }: Variante) {
  return {
    alles: material,
    aufgabe: aufgabe.id,
    variante: { stufe, seed },
    herkunft: { titel: aufgabe.titel, link: location.hash },
  };
}

interface MaterialProps {
  material: Material;
  aufgabe: Aufgabe;
  variante: Variante;
}

function MaterialAnsicht({ material, aufgabe, variante }: MaterialProps) {
  const praefix = `${aufgabe.id}-${variante.stufe}-${variante.seed}`;
  return (
    <figure className="material">
      <figcaption>
        <span>
          <strong>{material.datei}</strong>
          <span>{material.beschreibung}</span>
        </span>
        <span className="knopfreihe">
          <KopierKnopf text={material.inhalt} was="Inhalt" />
          <button
            type="button"
            className="knopf klein"
            onClick={() => herunterladen(`${praefix}-${material.datei}`, material.inhalt)}
          >
            Herunterladen
          </button>
          <button
            type="button"
            className="knopf klein"
            onClick={() => {
              aufDieWerkbank({ ...lieferung(aufgabe, variante), inhalt: material.inhalt });
              location.hash = '#/werkbank';
            }}
          >
            Zur Werkbank
          </button>
        </span>
      </figcaption>
      {/* Bei mehreren Zeilen zählt die Einteilung, deshalb dann kein Umbruch. */}
      <Textkasten name={`Inhalt von ${material.datei}`} className={material.inhalt.includes('\n') ? 'zeilen' : undefined}>
        {material.inhalt}
      </Textkasten>
    </figure>
  );
}

interface FlagProps {
  variante: Variante;
  stand: Stand;
  basis: number;
  onNeu: () => void;
}

function FlagTafel({ variante, stand, basis, onNeu }: FlagProps) {
  const [eingabe, setEingabe] = useState('');
  const [meldung, setMeldung] = useState('');
  const [letzteFalsche, setLetzteFalsche] = useState('');

  // Das Formular verschwindet beim Lösen, der Fokus geht zur Überschrift.
  const geradeGeloest = useRef(false);
  const ueberschrift = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (geradeGeloest.current && stand.geloest) {
      geradeGeloest.current = false;
      ueberschrift.current?.focus();
    }
  }, [stand.geloest]);

  const pruefen = (e: FormEvent) => {
    e.preventDefault();
    const versuch = eingabe.trim().toUpperCase();
    const ergebnis = pruefeFlag(eingabe, variante.flag);
    if (ergebnis === 'format') {
      setMeldung('Eine Flag sieht so aus: KW{...}, ohne Leerzeichen. Das zählt nicht als Fehlversuch.');
    } else if (ergebnis === 'richtig') {
      geradeGeloest.current = true;
      standAendern(variante.schluessel, (s) => alsGeloest(s, basis, new Date().toISOString()));
    } else if (versuch === letzteFalsche) {
      setMeldung('Diese Flag hast du gerade schon probiert.');
    } else {
      setLetzteFalsche(versuch);
      setMeldung('Das ist nicht die richtige Flag.');
      standAendern(variante.schluessel, (s) => ({ ...s, fehlversuche: s.fehlversuche + 1 }));
    }
  };

  if (stand.geloest) {
    return (
      <section className="tafel geschafft" aria-labelledby="flag-titel">
        <h2 id="flag-titel" ref={ueberschrift} tabIndex={-1}>
          Gelöst
        </h2>
        <p>
          <code>{variante.flag}</code>
        </p>
        <p>
          {stand.geloest.punkte} von {basis} Punkten für diese Variante. Deine beste Variante zählt voll, bis zu fünf
          weitere zählen zu 20 %.
        </p>
        <div className="knopfreihe">
          <button type="button" className="knopf haupt" onClick={() => springeZu('erklaerung-titel')}>
            Erklärung lesen
          </button>
          <button type="button" className="knopf" onClick={onNeu}>
            Neue Variante
          </button>
        </div>
      </section>
    );
  }

  const naechster = stand.hinweise;
  return (
    <section className="tafel" aria-labelledby="flag-titel">
      <h2 id="flag-titel">Flag einreichen</h2>
      <form onSubmit={pruefen}>
        <label htmlFor="flag">Deine Flag</label>
        <div className="flag-zeile">
          <input
            id="flag"
            value={eingabe}
            onChange={(e) => {
              setEingabe(e.target.value);
              setMeldung('');
            }}
            placeholder="KW{...}"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-describedby="flag-meldung"
          />
          <button type="submit" className="knopf haupt">
            Prüfen
          </button>
        </div>
        <p id="flag-meldung" className="meldung" role="status">
          {meldung}
        </p>
      </form>
      <p className="leise">
        Jetzt möglich: {punkteNachHinweisen(basis, stand.hinweise)} Punkte
        {stand.fehlversuche > 0 && `, ${stand.fehlversuche} ${stand.fehlversuche === 1 ? 'Fehlversuch' : 'Fehlversuche'}`}
      </p>
      <div role="status">
        {hilfeAnbieten(stand) && (
          <div className="hilfe">
            <p>
              Hängst du fest? „{HINWEIS_NAMEN[naechster]}“ kostet {kostenNaechsterHinweis(basis, naechster)} Punkte.
            </p>
            <div className="knopfreihe">
              <button type="button" className="knopf klein" onClick={() => springeZu('hinweise-titel')}>
                Zu den Hinweisen
              </button>
              <button
                type="button"
                className="knopf klein"
                onClick={() => standAendern(variante.schluessel, hilfeAblehnen)}
              >
                Später
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function ErklaerungAnsicht({ variante }: { variante: Variante }) {
  const { schwachstelle, mathematik, angriff, absicherung } = variante.erklaerung;
  return (
    <section className="erklaerung" aria-labelledby="erklaerung-titel">
      <h2 id="erklaerung-titel" tabIndex={-1}>
        So funktioniert es
      </h2>
      <h3>Schwachstelle</h3>
      <Bloecke bloecke={schwachstelle} />
      <h3>Mathematik</h3>
      <Bloecke bloecke={mathematik} />
      <h3>Angriff</h3>
      <Bloecke bloecke={angriff} />
      <h3>Richtige Absicherung</h3>
      <Bloecke bloecke={absicherung} />
    </section>
  );
}
