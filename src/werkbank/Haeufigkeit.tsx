import { useState } from 'react';
import { jederNte, koinzidenzindex } from '../crypto/statistik';
import type { Ablage } from './ablage';
import { buchstabenAnalyse, haeufigsteBytes, haeufigsteGruppen } from './analyse';
import type { Buchstabe } from './analyse';
import { lies } from './formate';
import type { Setze } from './Werkbank';

const zahl = (x: number, stellen: number) => x.toFixed(stellen).replace('.', ',');

export function Haeufigkeit({ stand, setze }: { stand: Ablage['zaehlen']; setze: Setze }) {
  return (
    <section aria-labelledby="zaehlen-titel">
      <h2 id="zaehlen-titel" tabIndex={-1}>Häufigkeiten</h2>
      <div className="felder">
        <div className="feld breit">
          <label htmlFor="zaehl-text">Text</label>
          <textarea
            id="zaehl-text"
            rows={5}
            spellCheck={false}
            value={stand.text}
            onChange={(e) => setze('zaehlen', { text: e.target.value })}
          />
        </div>
      </div>
      <div className="regler">
        <span className="format">
          <label htmlFor="zaehl-art">Zählen</label>
          <select
            id="zaehl-art"
            value={stand.art}
            onChange={(e) => setze('zaehlen', { art: e.target.value as Ablage['zaehlen']['art'] })}
          >
            <option value="buchstaben">Buchstaben A bis Z</option>
            <option value="bytes">Bytes aus Hex</option>
          </select>
        </span>
        {stand.art === 'buchstaben' && (
          <>
            <span className="format">
              <label htmlFor="zaehl-n">nur jeden n-ten, n =</label>
              <input
                id="zaehl-n"
                type="number"
                min={1}
                max={40}
                value={stand.schritt}
                onChange={(e) => {
                  const schritt = Math.min(40, Math.max(1, Math.trunc(e.target.valueAsNumber) || 1));
                  setze('zaehlen', { schritt, start: Math.min(stand.start, schritt) });
                }}
              />
            </span>
            <span className="format">
              <label htmlFor="zaehl-start">ab Stelle</label>
              <input
                id="zaehl-start"
                type="number"
                min={1}
                max={stand.schritt}
                value={stand.start}
                onChange={(e) =>
                  setze('zaehlen', {
                    start: Math.min(stand.schritt, Math.max(1, Math.trunc(e.target.valueAsNumber) || 1)),
                  })
                }
              />
            </span>
          </>
        )}
      </div>
      {stand.art === 'buchstaben' ? (
        <Buchstaben text={jederNte(stand.text, stand.schritt, stand.start - 1)} />
      ) : (
        <Bytes hex={stand.text} />
      )}
    </section>
  );
}

function Buchstaben({ text }: { text: string }) {
  if (text.length === 0) return <p className="leise">Noch keine Buchstaben zum Zählen.</p>;
  const werte = buchstabenAnalyse(text);
  const paare = haeufigsteGruppen(text, 2, 8);
  const dreier = haeufigsteGruppen(text, 3, 8);
  return (
    <>
      <p>
        {text.length} Buchstaben, Koinzidenzindex <strong>{zahl(koinzidenzindex(text), 3)}</strong>. Deutsch liegt bei
        etwa 0,076, gleichmäßiger Zufall bei 0,038.
      </p>
      <Diagramm werte={werte} />
      <GruppenZeile name="Häufige Paare" gruppen={paare} />
      <GruppenZeile name="Häufige Dreiergruppen" gruppen={dreier} />
      <details>
        <summary>Werte als Tabelle</summary>
        <div className="tabelle">
          <table>
            <thead>
              <tr>
                <th scope="col">Buchstabe</th>
                <th scope="col">Anzahl</th>
                <th scope="col">Dein Text</th>
                <th scope="col">Deutsch</th>
              </tr>
            </thead>
            <tbody>
              {werte.map((w) => (
                <tr key={w.zeichen}>
                  <td>{w.zeichen}</td>
                  <td>{w.anzahl}</td>
                  <td>{zahl(w.prozent, 1)} %</td>
                  <td>{zahl(w.deutsch, 1)} %</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}

function GruppenZeile({ name, gruppen }: { name: string; gruppen: [string, number][] }) {
  if (gruppen.length === 0) return null;
  return (
    <p>
      {name}:{' '}
      {gruppen.map(([g, n]) => (
        <span key={g} className="gruppe">
          <code>{g}</code> {n}
        </span>
      ))}
    </p>
  );
}

/** Balken: dein Text. Strich: üblicher Anteil im Deutschen. */
function Diagramm({ werte }: { werte: Buchstabe[] }) {
  const [aktiv, setAktiv] = useState<number | null>(null);
  const hoechster = Math.max(20, ...werte.map((w) => w.prozent));
  const schritt = hoechster > 50 ? 25 : hoechster > 25 ? 10 : 5;
  const oben = Math.ceil(hoechster / schritt) * schritt;
  const linien = Array.from({ length: oben / schritt + 1 }, (_, i) => i * schritt);
  const hoehe = (prozent: number) => `${(100 * prozent) / oben}%`;
  const w = aktiv === null ? null : werte[aktiv];

  return (
    <figure className="diagramm" onPointerLeave={() => setAktiv(null)}>
      <figcaption>
        <span className="legende-balken">Dein Text</span>
        <span className="legende-strich">Deutsch üblich</span>
        <output>
          {w
            ? `${w.zeichen}: ${zahl(w.prozent, 1)} % (${w.anzahl}-mal), üblich ${zahl(w.deutsch, 1)} %`
            : 'Zeig auf einen Balken für genaue Werte.'}
        </output>
      </figcaption>
      <div className="flaeche" aria-hidden="true">
        {linien.map((l) => (
          <span key={l} className="linie" style={{ bottom: hoehe(l) }}>
            <span>{l} %</span>
          </span>
        ))}
        <div className="balken">
          {werte.map((b, i) => (
            <div
              key={b.zeichen}
              className={aktiv === i ? 'aktiv' : undefined}
              onPointerEnter={() => setAktiv(i)}
              onPointerDown={() => setAktiv(i)}
            >
              <i style={{ height: hoehe(b.prozent) }} />
              <b style={{ bottom: hoehe(b.deutsch) }} />
            </div>
          ))}
        </div>
      </div>
      <div className="achse" aria-hidden="true">
        {werte.map((b) => (
          <span key={b.zeichen}>{b.zeichen}</span>
        ))}
      </div>
    </figure>
  );
}

function Bytes({ hex }: { hex: string }) {
  const { bytes, fehler } = lies('hex', hex);
  if (fehler !== null) return <p className="meldung">{fehler}</p>;
  if (bytes.length === 0) return <p className="leise">Noch keine Bytes zum Zählen.</p>;
  return (
    <>
      <p>
        {bytes.length} Bytes, davon {new Set(bytes).size} verschiedene Werte. Die häufigsten:
      </p>
      <div className="tabelle">
        <table>
          <thead>
            <tr>
              <th scope="col">Byte</th>
              <th scope="col">Binär</th>
              <th scope="col">Anzahl</th>
              <th scope="col">Anteil</th>
            </tr>
          </thead>
          <tbody>
            {haeufigsteBytes(bytes, 10).map(([b, n]) => (
              <tr key={b}>
                <td>
                  <code>{b.toString(16).padStart(2, '0')}</code>
                </td>
                <td>
                  <code>{b.toString(2).padStart(8, '0')}</code>
                </td>
                <td>{n}</td>
                <td>{zahl((100 * n) / bytes.length, 1)} %</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
