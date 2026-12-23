import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { AUFGABEN } from '../aufgaben/register';
import { fortschrittLesen, leererFortschritt, typErgebnis } from '../fortschritt/modell';
import type { Fortschritt } from '../fortschritt/modell';
import { aendern } from '../fortschritt/speicher';
import { Dialog } from './Dialog';
import { herunterladen } from './herunterladen';

function summe(f: Fortschritt) {
  return AUFGABEN.map((a) => typErgebnis(f, a.id)).reduce(
    (s, e) => ({ punkte: s.punkte + e.punkte, geloest: s.geloest + e.geloest }),
    { punkte: 0, geloest: 0 },
  );
}

const varianten = (n: number) => `${n} ${n === 1 ? 'gelöste Variante' : 'gelöste Varianten'}`;

export function FortschrittSeite({ fortschritt }: { fortschritt: Fortschritt }) {
  const datei = useRef<HTMLInputElement>(null);
  const [neu, setNeu] = useState<Fortschritt | null>(null);
  const [loeschen, setLoeschen] = useState(false);
  const [meldung, setMeldung] = useState('');
  const jetzt = summe(fortschritt);

  const einlesen = async (e: ChangeEvent<HTMLInputElement>) => {
    const feld = e.target;
    const gewaehlt = feld.files?.[0];
    if (!gewaehlt) return;
    const gelesen = fortschrittLesen(await gewaehlt.text());
    feld.value = ''; // sonst löst dieselbe Datei beim zweiten Mal nichts aus
    setMeldung(gelesen ? '' : 'Diese Datei ist kein gültiger Export der Krypto-Werkstatt. Nichts wurde geändert.');
    setNeu(gelesen);
  };

  return (
    <div className="schmal">
      <h1>Fortschritt</h1>
      <p>
        {jetzt.punkte} Punkte, {varianten(jetzt.geloest)}. Alles liegt nur in diesem Browser. Wenn du Browserdaten
        löschst, ist es weg. Sichere es deshalb ab und zu als Datei.
      </p>
      <div className="tabelle">
        <table>
          <thead>
            <tr>
              <th scope="col">Aufgabe</th>
              <th scope="col">Gelöste Varianten</th>
              <th scope="col">Punkte</th>
            </tr>
          </thead>
          <tbody>
            {AUFGABEN.map((a) => {
              const e = typErgebnis(fortschritt, a.id);
              return (
                <tr key={a.id}>
                  <td>
                    <a href={`#/aufgabe/${a.id}`}>{a.titel}</a>
                  </td>
                  <td>{e.geloest}</td>
                  <td>{e.punkte}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="knopfreihe">
        <button
          type="button"
          className="knopf haupt"
          onClick={() =>
            herunterladen(
              `krypto-werkstatt-${new Date().toISOString().slice(0, 10)}.json`,
              JSON.stringify(fortschritt, null, 2),
              'application/json',
            )
          }
        >
          Als Datei sichern
        </button>
        <button type="button" className="knopf" onClick={() => datei.current?.click()}>
          Aus Datei laden
        </button>
        <button type="button" className="knopf" onClick={() => setLoeschen(true)}>
          Zurücksetzen
        </button>
        <input ref={datei} type="file" accept="application/json,.json" hidden onChange={einlesen} />
      </div>
      <p className="meldung" role="status">
        {meldung}
      </p>

      {neu && (
        <Dialog
          titel="Fortschritt ersetzen?"
          ja="Ersetzen"
          onAbbruch={() => setNeu(null)}
          onJa={() => {
            aendern(() => neu);
            setNeu(null);
            setMeldung('Fortschritt geladen.');
          }}
        >
          <p>
            In der Datei: {summe(neu).punkte} Punkte, {varianten(summe(neu).geloest)}.
          </p>
          <p>
            In diesem Browser: {jetzt.punkte} Punkte, {varianten(jetzt.geloest)}. Dieser Stand geht dabei verloren.
          </p>
        </Dialog>
      )}
      {loeschen && (
        <Dialog
          titel="Alles zurücksetzen?"
          ja="Zurücksetzen"
          onAbbruch={() => setLoeschen(false)}
          onJa={() => {
            aendern(leererFortschritt);
            setLoeschen(false);
            setMeldung('Fortschritt zurückgesetzt.');
          }}
        >
          <p>
            {jetzt.punkte} Punkte, {varianten(jetzt.geloest)} und alle geöffneten Hinweise werden gelöscht. Das lässt sich
            nur mit einer gesicherten Datei rückgängig machen.
          </p>
        </Dialog>
      )}
    </div>
  );
}
