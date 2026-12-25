import type { Anfrage, Antwort, OrakelOrt } from './orakel.worker';

export type { OrakelOrt } from './orakel.worker';

export const NICHT_ERREICHBAR =
  'Das Orakel ließ sich nicht starten. Lade die Seite neu, dein Fortschritt und dein Code bleiben erhalten.';

/** Startet den Orakel-Worker. Wer den Kanal bekommt, kann Fragen stellen. */
export function orakelStarten(ort: OrakelOrt, beiFehler: () => void): { kanal: MessagePort; beenden: () => void } {
  const worker = new Worker(new URL('./orakel.worker.ts', import.meta.url), { type: 'module' });
  const { port1, port2 } = new MessageChannel();
  worker.onerror = (e) => {
    e.preventDefault();
    beiFehler();
  };
  worker.postMessage(ort, [port2]);
  return { kanal: port1, beenden: () => worker.terminate() };
}

/** Einzelne Fragen aus der Oberfläche. Der Worker startet erst bei der ersten. */
export class OrakelGespraech {
  private verbindung: ReturnType<typeof orakelStarten> | null = null;
  private offen = new Map<number, (a: Antwort) => void>();
  private nr = 0;

  constructor(private readonly ort: OrakelOrt) {}

  frage(befehl: string, eingabe: string): Promise<Antwort> {
    if (!this.verbindung) {
      this.verbindung = orakelStarten(this.ort, () => {
        for (const [nr, melden] of this.offen) melden({ nr, fehler: NICHT_ERREICHBAR });
        this.beenden();
      });
      this.verbindung.kanal.onmessage = ({ data }: MessageEvent<Antwort>) => {
        this.offen.get(data.nr)?.(data);
        this.offen.delete(data.nr);
      };
    }
    const anfrage: Anfrage = { nr: ++this.nr, befehl, eingabe };
    return new Promise((fertig) => {
      this.offen.set(anfrage.nr, fertig);
      this.verbindung?.kanal.postMessage(anfrage);
    });
  }

  beenden(): void {
    this.verbindung?.beenden();
    this.verbindung = null;
    this.offen.clear();
  }
}
