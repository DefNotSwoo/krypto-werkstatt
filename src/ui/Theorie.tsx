import { use, Suspense, useMemo } from 'react';
import type { ReactNode } from 'react';
import { KATEGORIEN } from '../aufgaben/kategorien';
import { findeAufgabe } from '../aufgaben/register';
import type { KategorieId } from '../aufgaben/typen';
import { typErgebnis } from '../fortschritt/modell';
import type { Fortschritt } from '../fortschritt/modell';
import { themaLaden } from '../theorie/laden';
import { findeThema, KATEGORIE_THEMEN, VORSCHAU, WOCHEN } from '../theorie/plan';
import type { ThemaKopf } from '../theorie/plan';
import type { FormelEintrag, Thema } from '../theorie/typen';
import { Bloecke, inline } from './Bloecke';
import { Fehlerfang } from './Fehlerfang';
import { Formel } from './Formel';
import { Schiebbar } from './Schiebbar';
import type { Ort } from './route';

/** Eine Woche oder eine Kategorie: Themen in fester Reihenfolge und Aufgaben dazu. */
export interface Sammlung {
  titel: string;
  kurz: string;
  /** Adresse der Übersicht, Themen hängen daran: `#/studium/1/caesar`. */
  link: string;
  oben: { titel: string; link: string };
  themen: ThemaKopf[];
  aufgaben: string[];
  /** Steht über jeder Seite der Sammlung. */
  hinweis?: string;
}

const koepfe = (ids: string[]) => ids.flatMap((id) => findeThema(id) ?? []);

export function sammlungFinden(ort: Ort): Sammlung | undefined {
  const studium = { titel: 'Mein Studiengang', link: '#/studium' };
  if ('woche' in ort) {
    if (ort.woche === 'vorschau') {
      return { ...VORSCHAU, link: '#/studium/vorschau', oben: studium, themen: koepfe(VORSCHAU.themen) };
    }
    const w = WOCHEN.find((x) => x.nr === ort.woche);
    return (
      w && {
        titel: `Woche ${w.nr}: ${w.titel}`,
        kurz: w.kurz,
        link: `#/studium/${w.nr}`,
        oben: studium,
        themen: koepfe(w.themen),
        aufgaben: w.aufgaben,
      }
    );
  }
  const k = KATEGORIEN.find((x) => x.id === ort.kategorie);
  if (!k) return undefined;
  const themen = koepfe(KATEGORIE_THEMEN[k.id as KategorieId]);
  return {
    titel: `Formeln und Erklärungen: ${k.titel}`,
    kurz: k.beschreibung,
    link: `#/theorie/${k.id}`,
    oben: { titel: 'Aufgaben', link: '#/' },
    themen,
    aufgaben: [...new Set(themen.flatMap((t) => t.aufgaben))],
  };
}

const geloest = (fortschritt: Fortschritt, id: string) => typErgebnis(fortschritt, id).geloest > 0;

/** „2 von 3 Aufgaben gelöst“ oder ein ehrlicher Hinweis, dass es keine gibt. */
export function aufgabenStand(fortschritt: Fortschritt, ids: string[]): string {
  if (ids.length === 0) return 'Keine passende Aufgabe';
  const fertig = ids.filter((id) => geloest(fortschritt, id)).length;
  return `${fertig} von ${ids.length} ${ids.length === 1 ? 'Aufgabe' : 'Aufgaben'} gelöst`;
}

function AufgabenLinks({ ids, fortschritt }: { ids: string[]; fortschritt: Fortschritt }) {
  return (
    <ul className="aufgaben-links">
      {ids.map((id) => {
        const a = findeAufgabe(id);
        return (
          a && (
            <li key={id}>
              <a href={`#/aufgabe/${id}`}>{a.titel}</a>
              <span className="leise">{geloest(fortschritt, id) ? '✓ gelöst' : 'noch offen'}</span>
            </li>
          )
        );
      })}
    </ul>
  );
}

/** Übersicht über alle Wochen. */
export function StudiumSeite({ fortschritt }: { fortschritt: Fortschritt }) {
  return (
    <div className="studium">
      <header>
        <h1>Mein Studiengang: IT-Sicherheit</h1>
        <p>
          Der Stoff der Einführungsvorlesung, Woche für Woche. Jede Woche erklärt Begriffe und Formeln, rechnet ein
          Beispiel vor und verlinkt die Aufgaben, in denen du das Gelernte anwendest.
        </p>
      </header>
      <ol className="wochen">
        {WOCHEN.map((w) => (
          <li key={w.nr} className={w.themen.length === 0 ? 'im-bau' : undefined}>
            <span className="wochen-nr">Woche {w.nr}</span>
            <div>
              <h2>{w.themen.length > 0 ? <a href={`#/studium/${w.nr}`}>{w.titel}</a> : w.titel}</h2>
              <p>{w.kurz}</p>
            </div>
            <p className="leise">
              {w.themen.length === 0 ? 'Noch im Bau' : `${w.themen.length} Themen`}
              <br />
              {aufgabenStand(fortschritt, w.aufgaben)}
            </p>
          </li>
        ))}
        <li>
          <span className="wochen-nr">{VORSCHAU.titel}</span>
          <div>
            <h2>
              <a href="#/studium/vorschau">Was noch kommen könnte</a>
            </h2>
            <p>
              {VORSCHAU.kurz} {VORSCHAU.hinweis}
            </p>
          </div>
          <p className="leise">
            {VORSCHAU.themen.length} Themen
            <br />
            {aufgabenStand(fortschritt, VORSCHAU.aufgaben)}
          </p>
        </li>
      </ol>
    </div>
  );
}

/** Übersicht einer Woche oder Kategorie. */
export function SammlungSeite({ sammlung, fortschritt }: { sammlung: Sammlung; fortschritt: Fortschritt }) {
  const { themen, aufgaben } = sammlung;
  return (
    <div className="studium">
      <header>
        <p className="pfad">
          <a href={sammlung.oben.link}>{sammlung.oben.titel}</a>
        </p>
        <h1>{sammlung.titel}</h1>
        <p>{sammlung.kurz}</p>
      </header>
      {sammlung.hinweis && <p className="notiz">{sammlung.hinweis}</p>}
      {themen.length === 0 ? (
        <p className="notiz">Die Erklärungen zu diesem Teil sind noch im Bau.</p>
      ) : (
        <ol className="themen-liste">
          {themen.map((t) => (
            <li key={t.id}>
              <a href={`${sammlung.link}/${t.id}`}>{t.titel}</a>
              <span>{t.kurz}</span>
            </li>
          ))}
        </ol>
      )}
      <section aria-labelledby="sammlung-aufgaben">
        <h2 id="sammlung-aufgaben">Passende Aufgaben</h2>
        {aufgaben.length > 0 ? (
          <AufgabenLinks ids={aufgaben} fortschritt={fortschritt} />
        ) : (
          <p>Zu diesem Teil gibt es noch keine Aufgabe.</p>
        )}
      </section>
    </div>
  );
}

interface ThemaProps {
  sammlung: Sammlung;
  kopf: ThemaKopf;
  fortschritt: Fortschritt;
}

/** Ein Thema mit Inhaltsliste daneben und Weiter-Knöpfen darunter. */
export function ThemaSeite({ sammlung, kopf, fortschritt }: ThemaProps) {
  const { themen, link } = sammlung;
  const stelle = themen.findIndex((t) => t.id === kopf.id);
  const [vorher, nachher] = [themen[stelle - 1], themen[stelle + 1]];
  return (
    <div className="thema">
      <nav className="thema-nav" aria-label={sammlung.titel}>
        <p>
          <a href={link}>{sammlung.titel}</a>
        </p>
        <ol>
          {themen.map((t) => (
            <li key={t.id}>
              <a href={`${link}/${t.id}`} aria-current={t.id === kopf.id ? 'page' : undefined}>
                {t.titel}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <article className="thema-text">
        <h1>{kopf.titel}</h1>
        {sammlung.hinweis && <p className="notiz">{sammlung.hinweis}</p>}
        <Fehlerfang
          key={kopf.id}
          meldung="Dieser Text ließ sich nicht laden. Prüfe deine Verbindung und lade die Seite neu."
        >
          <Suspense fallback={<p className="leise">Text wird geladen …</p>}>
            <ThemaInhalt id={kopf.id} />
          </Suspense>
        </Fehlerfang>
        <Abschnitt titel="Passende Aufgaben">
          {kopf.aufgaben.length > 0 ? (
            <AufgabenLinks ids={kopf.aufgaben} fortschritt={fortschritt} />
          ) : (
            <p>Zu diesem Thema gibt es noch keine Aufgabe.</p>
          )}
        </Abschnitt>
        <nav className="blaettern" aria-label="Weiterblättern">
          {vorher && (
            <a className="knopf" href={`${link}/${vorher.id}`}>
              Zurück: {vorher.titel}
            </a>
          )}
          {nachher ? (
            <a className="knopf haupt" href={`${link}/${nachher.id}`}>
              Weiter: {nachher.titel}
            </a>
          ) : (
            <a className="knopf" href={link}>
              Zur Übersicht
            </a>
          )}
        </nav>
      </article>
    </div>
  );
}

function Abschnitt({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <section>
      <h2>{titel}</h2>
      {children}
    </section>
  );
}

function ThemaInhalt({ id }: { id: string }) {
  const versprechen = useMemo(() => themaLaden(id), [id]);
  const thema: Thema = use(versprechen);
  return (
    <>
      <Abschnitt titel="Worum geht es?">
        <Bloecke bloecke={thema.worum} />
      </Abschnitt>
      <Abschnitt titel="Begriffe">
        <dl className="begriffe">
          {thema.begriffe.map((b) => (
            <div key={b.wort}>
              <dt>
                {b.wort}
                {b.englisch && (
                  <span lang="en" className="leise">
                    {b.englisch}
                  </span>
                )}
              </dt>
              <dd>{inline(b.text)}</dd>
            </div>
          ))}
        </dl>
      </Abschnitt>
      {thema.formeln.length > 0 && (
        <Abschnitt titel="Formeln">
          {thema.formeln.map((f) => (
            <FormelKarte key={f.name} eintrag={f} />
          ))}
        </Abschnitt>
      )}
      <Abschnitt titel={`Beispiel: ${thema.beispiel.titel}`}>
        <Bloecke bloecke={thema.beispiel.bloecke} />
      </Abschnitt>
      {thema.mehr?.map((m) => (
        <Abschnitt key={m.titel} titel={m.titel}>
          <Bloecke bloecke={m.bloecke} />
        </Abschnitt>
      ))}
      <Abschnitt titel="Typische Fehler">
        <ul>
          {thema.fehler.map((f) => (
            <li key={f}>{inline(f)}</li>
          ))}
        </ul>
      </Abschnitt>
      <Abschnitt titel="Kurz prüfen">
        {thema.fragen.map((f) => (
          <details key={f.frage} className="frage">
            <summary>{inline(f.frage)}</summary>
            <p>{inline(f.antwort)}</p>
          </details>
        ))}
      </Abschnitt>
    </>
  );
}

function FormelKarte({ eintrag }: { eintrag: FormelEintrag }) {
  const zeilen = [eintrag.formel].flat();
  return (
    <div className="formel-karte">
      <h3>{eintrag.name}</h3>
      <Schiebbar className="gesetzt" name={`Formel: ${eintrag.name}`}>
        {zeilen.map((z) => (
          <Formel key={z} formel={z} block />
        ))}
      </Schiebbar>
      <dl>
        {eintrag.zeichen.map(([zeichen, bedeutung]) => (
          <div key={zeichen}>
            <dt>
              <Formel formel={zeichen} />
            </dt>
            <dd>{inline(bedeutung)}</dd>
          </div>
        ))}
      </dl>
      {eintrag.gilt && <p className="gilt">{inline(eintrag.gilt)}</p>}
    </div>
  );
}
