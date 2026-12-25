import { useDeferredValue, useMemo } from 'react';
import { KopierKnopf } from '../ui/KopierKnopf';
import { Textkasten } from '../ui/Textkasten';
import type { Ablage } from './ablage';
import { rechnen, RECHNUNGEN } from './rechnen';
import type { RechnungId } from './rechnen';
import type { Setze } from './Werkbank';

const FELDER = ['a', 'b', 'm'] as const;

export function Rechner({ stand, setze }: { stand: Ablage['rechnen']; setze: Setze }) {
  // Bei sehr großen Zahlen bleibt das Tippen flüssig, das Ergebnis kommt nach.
  const eingabe = useDeferredValue(stand);
  const e = useMemo(() => rechnen(eingabe.art, eingabe), [eingabe]);
  const { felder }: { felder: Partial<Record<'a' | 'b' | 'm', string>> } = RECHNUNGEN[stand.art];
  const uebernehmen = (feld: 'a' | 'b') => {
    if (!e.fehler && 'ergebnis' in e && e.ergebnis !== null) setze('rechnen', { [feld]: String(e.ergebnis) });
  };

  return (
    <section aria-labelledby="rechnen-titel">
      <h2 id="rechnen-titel" tabIndex={-1}>Modular rechnen</h2>
      <p>
        Ganze Zahlen mit bis zu 2500 Stellen, dezimal oder in Hex mit <code>0x</code>. Text in Anführungszeichen wird zur Zahl.
      </p>
      <span className="format">
        <label htmlFor="rechnen-art">Rechnung</label>
        <select id="rechnen-art" value={stand.art} onChange={(x) => setze('rechnen', { art: x.target.value as RechnungId })}>
          {Object.entries(RECHNUNGEN).map(([id, r]) => (
            <option key={id} value={id}>
              {r.titel}
            </option>
          ))}
        </select>
      </span>
      <div className="felder">
        {FELDER.filter((f) => felder[f]).map((f) => (
          <div key={f} className="feld">
            <label htmlFor={`rechnen-${f}`}>{felder[f]}</label>
            <textarea
              id={`rechnen-${f}`}
              rows={3}
              spellCheck={false}
              value={stand[f]}
              aria-describedby="rechnen-meldung"
              onChange={(x) => setze('rechnen', { [f]: x.target.value })}
            />
          </div>
        ))}
      </div>
      <p id="rechnen-meldung" role="status" className={e.fehler ? 'leise' : 'satz'}>
        {e.fehler ?? e.satz}
      </p>
      {e.fehler === null && e.ergebnis !== null && (
        <div className="ergebnis">
          <h3>Ergebnis</h3>
          <Textkasten name="Ergebnis der Rechnung">{String(e.ergebnis)}</Textkasten>
          <p className="leise umbruch">
            Hex: {e.ergebnis < 0n ? '−' : ''}0x{(e.ergebnis < 0n ? -e.ergebnis : e.ergebnis).toString(16)}
          </p>
          {e.text && (
            <p>
              Als Text: <code>{e.text}</code>
            </p>
          )}
          <div className="knopfreihe">
            <KopierKnopf text={String(e.ergebnis)} was="Ergebnis" />
            <button type="button" className="knopf klein" onClick={() => uebernehmen('a')}>
              Als a übernehmen
            </button>
            <button type="button" className="knopf klein" onClick={() => uebernehmen('b')}>
              Als b übernehmen
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
