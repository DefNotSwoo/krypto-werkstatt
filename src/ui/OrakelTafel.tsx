import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { OrakelBefehl } from '../aufgaben/typen';
import { OrakelGespraech } from '../orakel/verbindung';
import type { OrakelOrt } from '../orakel/verbindung';
import { KopierKnopf } from './KopierKnopf';
import { Textkasten } from './Textkasten';

interface Eintrag {
  nr: number;
  frage: string;
  text: string;
  fehler: boolean;
}

const kurz = (t: string) => (t.length > 80 ? `${t.slice(0, 77)}…` : t);

const javaBeispiel = (ort: OrakelOrt, b: OrakelBefehl<unknown>) => `import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class Loesung {
    static final HttpClient CLIENT = HttpClient.newHttpClient();
    static final String ORAKEL = "http://127.0.0.1:4100/${ort.aufgabe}/${ort.stufe}/${ort.seed}/";

    static String frage(String befehl, String eingabe) throws Exception {
        HttpRequest anfrage = HttpRequest.newBuilder(URI.create(ORAKEL + befehl))
                .POST(HttpRequest.BodyPublishers.ofString(eingabe))
                .build();
        return CLIENT.send(anfrage, HttpResponse.BodyHandlers.ofString()).body();
    }

    public static void main(String[] args) throws Exception {
        System.out.println(frage("${b.name}", "${b.beispiel}"));
    }
}`;

interface Props {
  ort: OrakelOrt;
  befehle: OrakelBefehl<unknown>[];
  onEditor: () => void;
}

/** Der angreifbare Server einer Aufgabe zum Ausprobieren von Hand. */
export function OrakelTafel({ ort, befehle, onEditor }: Props) {
  const gespraech = useRef<OrakelGespraech>(null);
  useEffect(() => () => gespraech.current?.beenden(), []);

  const fragen = async (befehl: string, eingabe: string) => {
    gespraech.current ??= new OrakelGespraech(ort);
    return gespraech.current.frage(befehl, eingabe);
  };

  return (
    <section aria-labelledby="orakel-titel">
      <h2 id="orakel-titel">Orakel</h2>
      <p>
        Dieses Gegenüber darfst du angreifen. Es wird nur in deinem Browser simuliert. Von Hand reicht das zum
        Ausprobieren, für den Angriff nimmst du am besten ein Programm.
      </p>
      {befehle.map((b) => (
        <Befehl key={b.name} befehl={b} fragen={fragen} />
      ))}
      <div className="knopfreihe">
        <button type="button" className="knopf" onClick={onEditor}>
          Im Editor abfragen
        </button>
      </div>
      <details className="java">
        <summary>Mit Java abfragen</summary>
        <p>
          Dafür brauchst du den Quellcode dieser Seite auf deinem Rechner. <code>npm run orakel</code> startet dort denselben
          Server, erreichbar nur für deinen eigenen Rechner.
        </p>
        <div className="code">
          <KopierKnopf text={javaBeispiel(ort, befehle[0])} was="Java-Code" />
          <Textkasten name="Java-Beispiel">{javaBeispiel(ort, befehle[0])}</Textkasten>
        </div>
      </details>
    </section>
  );
}

interface BefehlProps {
  befehl: OrakelBefehl<unknown>;
  fragen: (befehl: string, eingabe: string) => ReturnType<OrakelGespraech['frage']>;
}

function Befehl({ befehl, fragen }: BefehlProps) {
  const [eingabe, setEingabe] = useState(befehl.beispiel);
  const [verlauf, setVerlauf] = useState<Eintrag[]>([]);
  const id = `orakel-${befehl.name}`;

  const absenden = async (e: FormEvent) => {
    e.preventDefault();
    const a = await fragen(befehl.name, eingabe);
    const eintrag = { nr: a.nr, frage: eingabe, text: 'fehler' in a ? a.fehler : a.antwort, fehler: 'fehler' in a };
    setVerlauf((alt) => [eintrag, ...alt].slice(0, 8));
  };

  const [neueste, ...aeltere] = verlauf;
  return (
    <form className="orakel" onSubmit={absenden} aria-labelledby={`${id}-name`}>
      <h3 id={`${id}-name`}>{befehl.name}</h3>
      <p>{befehl.beschreibung}</p>
      <label htmlFor={id}>{befehl.eingabe}</label>
      <textarea id={id} rows={2} spellCheck={false} value={eingabe} onChange={(e) => setEingabe(e.target.value)} />
      <button type="submit" className="knopf haupt">
        Fragen
      </button>
      <div role="status">
        {neueste && (
          <>
            <pre className={neueste.fehler ? 'antwort fehler' : 'antwort'}>{neueste.text}</pre>
            {!neueste.fehler && <KopierKnopf text={neueste.text} was="Antwort" />}
          </>
        )}
      </div>
      {aeltere.length > 0 && (
        <details>
          <summary>Frühere Antworten</summary>
          <dl>
            {aeltere.map((x) => (
              <div key={x.nr}>
                <dt>{kurz(x.frage)}</dt>
                <dd>{kurz(x.text)}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </form>
  );
}
