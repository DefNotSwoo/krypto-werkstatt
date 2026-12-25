import { bloeckeZaehlen, blockStellen, blockZeilen } from './analyse';
import type { Ablage } from './ablage';
import type { Setze } from './Werkbank';

/** Farben für mehrfach vorkommende Blöcke, nach Häufigkeit vergeben. */
const FARBEN = ['#123f49', '#f0a24b', '#1f6b43', '#b9410a', '#7a3b8f', '#00a0b0'];
const MAX = 6000;
const MAX_STELLEN = 12;

/** Dasselbe wie die Farben, nur in Worten. */
function stellenText(stellen: string[]): string {
  const rest = stellen.length - MAX_STELLEN;
  return stellen.slice(0, MAX_STELLEN).join(', ') + (rest > 0 ? ` und ${rest} weitere` : '');
}

/** Gleiche Blöcke in gleicher Farbe. Bei ECB werden so Muster sichtbar. */
export function Blockansicht({ stand, setze }: { stand: Ablage['bloecke']; setze: Setze }) {
  const { zeilen, fehler } = blockZeilen(stand.text, stand.breite);
  const mehrzeilig = stand.text.trim().includes('\n');
  const anzahl = zeilen.reduce((n, z) => n + z.length, 0);
  const haeufige = bloeckeZaehlen(zeilen.flat()).filter(([, n]) => n > 1);
  const farbe = new Map(haeufige.slice(0, FARBEN.length).map(([b], i) => [b, FARBEN[i]]));
  const andere = new Set(haeufige.slice(FARBEN.length).map(([b]) => b));
  const klein = zeilen.some((z) => z.length > 16);

  return (
    <section aria-labelledby="bloecke-titel">
      <h2 id="bloecke-titel" tabIndex={-1}>Blockansicht</h2>
      <p>Zerlegt Hex in Blöcke zu 16 Bytes. Blöcke, die mehrfach vorkommen, bekommen eine Farbe.</p>
      <textarea
        aria-label="Daten in Hex"
        rows={4}
        spellCheck={false}
        value={stand.text}
        aria-invalid={fehler !== ''}
        aria-describedby="bloecke-meldung"
        onChange={(e) => setze('bloecke', { text: e.target.value })}
      />
      {!mehrzeilig && (
        <div className="regler">
          <span className="format">
            <label htmlFor="bloecke-breite">Blöcke je Zeile</label>
            <input
              id="bloecke-breite"
              type="number"
              min={1}
              max={200}
              value={stand.breite}
              onChange={(e) => setze('bloecke', { breite: Math.min(200, Math.max(1, Math.trunc(Number(e.target.value)) || 1)) })}
            />
          </span>
        </div>
      )}
      <p id="bloecke-meldung" role="status" className={fehler ? 'meldung' : 'leise'}>
        {fehler ||
          (anzahl === 0
            ? 'Noch keine Blöcke.'
            : anzahl > MAX
              ? `${anzahl} Blöcke. Gezeichnet werden höchstens ${MAX}.`
              : `${anzahl} Blöcke, davon ${haeufige.length === 0 ? 'keiner mehrfach' : `${haeufige.length} verschiedene mehrfach`}.`)}
      </p>
      {anzahl > 0 && anzahl <= MAX && (
        <div className={klein ? 'blockbild klein' : 'blockbild'} role="img" aria-label="Bild der Blöcke, gleiche Farbe bedeutet gleicher Block. Mehrfache Blöcke stehen darunter als Tabelle." tabIndex={0}>
          {zeilen.map((z, i) => (
            <div key={i}>
              {z.map((b, j) => (
                <i key={j} title={b} className={andere.has(b) ? 'andere' : undefined} style={{ background: farbe.get(b) }} />
              ))}
            </div>
          ))}
        </div>
      )}
      {haeufige.length > 0 && (
        <div className="tabelle">
          <table>
            <thead>
              <tr>
                <th scope="col">Mehrfacher Block</th>
                <th scope="col">Anzahl</th>
                <th scope="col">{mehrzeilig ? 'Stellen (Zeile.Block)' : 'Stellen'}</th>
              </tr>
            </thead>
            <tbody>
              {haeufige.slice(0, FARBEN.length).map(([b, n], i) => (
                <tr key={b}>
                  <td>
                    <i className="farbprobe" style={{ background: FARBEN[i] }} /> <code>{b}</code>
                  </td>
                  <td>{n}</td>
                  <td>{stellenText(blockStellen(zeilen, b, mehrzeilig))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
