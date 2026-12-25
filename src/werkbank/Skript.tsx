import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { findeAufgabe } from '../aufgaben/register';
import { Fehlerfang } from '../ui/Fehlerfang';
import { KopierKnopf } from '../ui/KopierKnopf';
import { Textkasten } from '../ui/Textkasten';
import type { Ablage } from './ablage';
import { ausfuehren } from './ausfuehren';
import type { Ende, Zeile } from './ausfuehren';
import { codeLaden, codeSichern, vorlage } from './codeSpeicher';
import type { EditorGriff } from './Editor';
import type { Setze } from './Werkbank';

// CodeMirror ist groß und wird erst geladen, wenn jemand die Werkbank öffnet.
const Editor = lazy(() => import('./Editor'));

const LIMITS = [5, 30, 120, 600];
const limitName = (s: number) => (s < 60 ? `${s} Sekunden` : `${s / 60} Minuten`);

function endeText(ende: Ende, ms: number, sekunden: number): string {
  switch (ende.art) {
    case 'fertig':
      return `Fertig nach ${ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1).replace('.', ',')} s`}${ende.anfragen > 0 ? `, ${ende.anfragen} ${ende.anfragen === 1 ? 'Anfrage' : 'Anfragen'} an das Orakel` : ''}.${ende.wert === null ? ' Mit return bekommst du hier ein Ergebnis.' : ''}`;
    case 'gescheitert':
      return `Fehler${ende.zeile ? ` in Zeile ${ende.zeile}` : ''}: ${ende.text}`;
    case 'zeitlimit':
      return `Zeitlimit erreicht: Der Code wurde nach ${limitName(sekunden)} gestoppt.`;
    case 'abgebrochen':
      return 'Abgebrochen.';
  }
}

export function Skript({ stand, setze }: { stand: Ablage['skript']; setze: Setze }) {
  const befehle = (stand.variante && findeAufgabe(stand.aufgabe)?.orakel?.(stand.variante.stufe)) || [];
  const neueVorlage = () => vorlage(stand.material, befehle);
  const start = useRef(codeLaden(stand.aufgabe) ?? neueVorlage());
  const code = useRef(start.current);
  const griff = useRef<EditorGriff>(null);
  const [zeilen, setZeilen] = useState<Zeile[]>([]);
  const [ende, setEnde] = useState<{ ende: Ende; text: string } | null>(null);
  const [abbrechen, setAbbrechen] = useState<(() => void) | null>(null);
  const dateien = Object.keys(stand.material);

  // Wer die Werkbank verlässt, lässt keinen Worker zurück.
  const laufend = useRef<(() => void) | null>(null);
  useEffect(() => () => laufend.current?.(), []);

  const starten = () => {
    if (laufend.current) return;
    setZeilen([]);
    setEnde(null);
    const beginn = performance.now();
    const { sekunden } = stand;
    // Ausgaben werden gesammelt, sonst zeichnet React für jede Zeile neu.
    let puffer: Zeile[] = [];
    let uhr: ReturnType<typeof setTimeout> | undefined;
    const leeren = () => {
      uhr = undefined;
      const neu = puffer;
      puffer = [];
      setZeilen((alt) => [...alt, ...neu]);
    };
    const beiZeile = (z: Zeile) => {
      puffer.push(z);
      uhr ??= setTimeout(leeren, 60);
    };
    const umgebung = {
      material: stand.material,
      orakel:
        stand.variante && befehle.length > 0
          ? { ort: { aufgabe: stand.aufgabe, ...stand.variante }, befehle: befehle.map((b) => b.name) }
          : null,
    };
    const stopp = ausfuehren(code.current, umgebung, sekunden, beiZeile, (e) => {
      clearTimeout(uhr);
      leeren();
      laufend.current = null;
      setAbbrechen(null);
      setEnde({ ende: e, text: endeText(e, performance.now() - beginn, sekunden) });
    });
    laufend.current = stopp;
    setAbbrechen(() => stopp);
  };

  const merken = (neu: string) => {
    code.current = neu;
    codeSichern(stand.aufgabe, neu === neueVorlage() ? null : neu);
  };

  const ergebnis = ende?.ende.art === 'fertig' ? ende.ende.wert : null;
  return (
    <section aria-labelledby="skript-titel">
      <h2 id="skript-titel" tabIndex={-1}>
        JavaScript-Editor
      </h2>
      <p>
        Dein Code läuft abgetrennt von der Seite und wird je Aufgabe in diesem Browser gespeichert. Start auch mit
        Strg+Enter, Tab verlässt den Editor.
      </p>
      <p>
        {dateien.length === 0 ? (
          'Noch liegt kein Material bereit. Öffne eine Aufgabe und wähle „Zur Werkbank“.'
        ) : (
          <>
            Material:{' '}
            {dateien.map((d) => (
              <code key={d} className="datei">{`material['${d}']`}</code>
            ))}
            {befehle.length > 0 && 'Orakel: '}
            {befehle.map((b) => (
              <code key={b.name} className="datei">{`await orakel.${b.name}(…)`}</code>
            ))}
          </>
        )}
      </p>
      <Fehlerfang was="Der Editor">
        <Suspense fallback={<div className="editor laedt">Editor wird geladen …</div>}>
          <Editor ref={griff} start={start.current} onAendern={merken} onStarten={starten} />
        </Suspense>
      </Fehlerfang>
      <div className="knopfreihe">
        {/* Ein Knopf für beides, damit der Tastaturfokus beim Start bleibt. */}
        <button type="button" className="knopf haupt" onClick={abbrechen ?? starten}>
          {abbrechen ? 'Abbrechen' : 'Starten'}
        </button>
        <button type="button" className="knopf" onClick={() => griff.current?.ersetze(neueVorlage())}>
          Vorlage einsetzen
        </button>
        <span className="format">
          <label htmlFor="skript-limit">Zeitlimit</label>
          <select
            id="skript-limit"
            value={stand.sekunden}
            onChange={(e) => setze('skript', { sekunden: Number(e.target.value) })}
          >
            {LIMITS.map((s) => (
              <option key={s} value={s}>
                {limitName(s)}
              </option>
            ))}
          </select>
        </span>
      </div>
      <p role="status" className={ende && ende.ende.art !== 'fertig' ? 'meldung' : 'leise'}>
        {abbrechen ? 'Läuft …' : (ende?.text ?? '')}
      </p>
      {ergebnis !== null && (
        <div className="ergebnis">
          <h3>Ergebnis</h3>
          <Textkasten name="Ergebnis des Codes">{ergebnis}</Textkasten>
          <KopierKnopf text={ergebnis} was="Ergebnis" />
        </div>
      )}
      {zeilen.length > 0 && (
        <div className="konsole">
          <h3>Ausgabe</h3>
          <Textkasten name="Ausgabe">
            {zeilen.map((z, i) => (
              <span key={i} className={z.art === 'fehler' ? 'warnung' : undefined}>
                {/* Mit Wort, denn die Farbe allein sieht nicht jeder. */}
                {`${z.art === 'fehler' ? 'Achtung: ' : ''}${z.text}\n`}
              </span>
            ))}
          </Textkasten>
        </div>
      )}
    </section>
  );
}
