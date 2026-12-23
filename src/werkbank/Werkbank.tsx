import type { ReactNode } from 'react';
import { bytesZuHex } from '../crypto/bytes';
import { sha256 } from '../crypto/sha256';
import { xor } from '../crypto/xor';
import { KopierKnopf } from '../ui/KopierKnopf';
import { springeZu } from '../ui/springeZu';
import type { Ablage } from './ablage';
import { useAblage } from './ablage';
import { Blockansicht } from './Blockansicht';
import { FORMATE, FORMAT_NAME, istText, lies, schreibe } from './formate';
import type { Format } from './formate';
import { Haeufigkeit } from './Haeufigkeit';
import { Rechner } from './Rechner';
import { Skript } from './Skript';

export type Setze = ReturnType<typeof useAblage>[1];

const WERKZEUGE = [
  ['umwandeln', 'Umwandeln'],
  ['xor', 'XOR'],
  ['zaehlen', 'Häufigkeiten'],
  ['bloecke', 'Blockansicht'],
  ['rechnen', 'Modular rechnen'],
  ['skript', 'JavaScript-Editor'],
] as const;

export function Werkbank() {
  const [ablage, setze] = useAblage();
  return (
    <div className="werkbank">
      <header>
        <h1>Werkbank</h1>
        {ablage.herkunft ? (
          <p>
            Zuletzt hergelegt: Material aus <a href={ablage.herkunft.link}>{ablage.herkunft.titel}</a>.
          </p>
        ) : (
          <p>Alles hier rechnet nur in deinem Browser. Material kannst du direkt aus einer Aufgabe herlegen.</p>
        )}
        <div className="knopfreihe">
          {WERKZEUGE.map(([id, name]) => (
            <button key={id} type="button" className="knopf klein" onClick={() => springeZu(`${id}-titel`)}>
              {name}
            </button>
          ))}
        </div>
      </header>
      <Umwandeln stand={ablage.umwandeln} setze={setze} />
      <Xor stand={ablage.xor} setze={setze} />
      <Haeufigkeit stand={ablage.zaehlen} setze={setze} />
      <Blockansicht stand={ablage.bloecke} setze={setze} />
      <Rechner stand={ablage.rechnen} setze={setze} />
      <Skript stand={ablage.skript} setze={setze} />
    </div>
  );
}

function Umwandeln({ stand, setze }: { stand: Ablage['umwandeln']; setze: Setze }) {
  const { bytes, fehler } = lies(stand.format, stand.wert);
  return (
    <section aria-labelledby="umwandeln-titel">
      <h2 id="umwandeln-titel" tabIndex={-1}>Umwandeln</h2>
      <p>Schreib in ein beliebiges Feld, die anderen folgen.</p>
      <div className="felder">
        {FORMATE.map((f) => {
          const eigenes = f === stand.format;
          const wert = eigenes ? stand.wert : bytes ? schreibe(f, bytes) : '';
          return (
            <div key={f} className="feld">
              <label htmlFor={`um-${f}`}>{FORMAT_NAME[f]}</label>
              <textarea
                id={`um-${f}`}
                rows={4}
                spellCheck={false}
                value={wert}
                aria-invalid={eigenes && fehler !== null}
                aria-describedby={eigenes ? 'um-meldung' : undefined}
                onChange={(e) => setze('umwandeln', { format: f, wert: e.target.value })}
              />
              <KopierKnopf text={wert} was={FORMAT_NAME[f]} />
            </div>
          );
        })}
      </div>
      {bytes && (
        <p className="leise umbruch">
          SHA-256 dieser Bytes: <code>{bytesZuHex(sha256(bytes))}</code>
        </p>
      )}
      <p id="um-meldung" role="status" className={fehler ? 'meldung' : 'leise'}>
        {fehler ??
          `${bytes?.length} Bytes${bytes && !istText(bytes) ? '. Nicht alle davon sind lesbarer Text, im Textfeld steht dort �.' : ''}`}
      </p>
    </section>
  );
}

function FormatWahl({ id, wert, onWahl, children }: { id: string; wert: Format; onWahl: (f: Format) => void; children: ReactNode }) {
  return (
    <span className="format">
      <label htmlFor={id}>{children}</label>
      <select id={id} value={wert} onChange={(e) => onWahl(e.target.value as Format)}>
        {FORMATE.map((f) => (
          <option key={f} value={f}>
            {FORMAT_NAME[f]}
          </option>
        ))}
      </select>
    </span>
  );
}

function Xor({ stand, setze }: { stand: Ablage['xor']; setze: Setze }) {
  const daten = lies(stand.datenFormat, stand.daten);
  const schluessel = lies(stand.schluesselFormat, stand.schluessel);
  const fehler =
    (daten.fehler && `Daten: ${daten.fehler}`) || (schluessel.fehler && `Schlüssel: ${schluessel.fehler}`) || '';
  const ergebnis = daten.bytes && schluessel.bytes?.length ? xor(daten.bytes, schluessel.bytes) : null;
  const ausgabe = ergebnis ? schreibe(stand.ausgabe, ergebnis) : '';

  return (
    <section aria-labelledby="xor-titel">
      <h2 id="xor-titel" tabIndex={-1}>XOR</h2>
      <p>Ist der Schlüssel kürzer als die Daten, wiederholt er sich.</p>
      <div className="felder">
        <div className="feld">
          <FormatWahl id="xor-df" wert={stand.datenFormat} onWahl={(f) => setze('xor', { datenFormat: f })}>
            Daten als
          </FormatWahl>
          <textarea
            aria-label="Daten"
            rows={5}
            spellCheck={false}
            value={stand.daten}
            aria-invalid={daten.fehler !== null}
            aria-describedby="xor-meldung"
            onChange={(e) => setze('xor', { daten: e.target.value })}
          />
        </div>
        <div className="feld">
          <FormatWahl id="xor-sf" wert={stand.schluesselFormat} onWahl={(f) => setze('xor', { schluesselFormat: f })}>
            Schlüssel als
          </FormatWahl>
          <textarea
            aria-label="Schlüssel"
            rows={5}
            spellCheck={false}
            value={stand.schluessel}
            aria-invalid={schluessel.fehler !== null}
            aria-describedby="xor-meldung"
            onChange={(e) => setze('xor', { schluessel: e.target.value })}
          />
        </div>
        <div className="feld breit">
          <FormatWahl id="xor-af" wert={stand.ausgabe} onWahl={(f) => setze('xor', { ausgabe: f })}>
            Ergebnis als
          </FormatWahl>
          <textarea aria-label="Ergebnis" rows={5} readOnly value={ausgabe} placeholder="Daten und Schlüssel eintragen" />
          <KopierKnopf text={ausgabe} was="Ergebnis" />
        </div>
      </div>
      <p id="xor-meldung" role="status" className="meldung">
        {fehler}
      </p>
    </section>
  );
}
